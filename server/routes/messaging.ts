import { Request, Response, Router } from "express";
import { db } from "../../db";
import { 
  chatChannels,
  chatChannelMembers,
  chatMessages,
  chatChannelInsertSchema,
  chatMessageInsertSchema,
  users
} from "@shared/schema";
import { and, eq, desc, or, sql, like, asc, ilike, isNotNull } from "drizzle-orm";
import { isAuthenticated } from "../middleware/auth";
import { wsService } from "../services/websocket";

const router = Router();

// Get user's chat channels
router.get("/messaging/channels", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get channels the user is a member of
    const userChannels = await db.query.chatChannelMembers.findMany({
      where: and(
        eq(chatChannelMembers.userId, userId),
        eq(chatChannelMembers.isActive, true)
      ),
      with: {
        channel: {
          with: {
            members: {
              where: eq(chatChannelMembers.isActive, true),
              with: {
                user: true
              }
            },
            messages: {
              limit: 1,
              orderBy: [desc(chatMessages.sentAt)]
            }
          }
        }
      },
      orderBy: [desc(sql`(SELECT MAX(sent_at) FROM chat_messages WHERE channel_id = ${chatChannelMembers.channelId})`)]
    });

    // Format the response
    const formattedChannels = userChannels.map(membership => {
      const channel = membership.channel;
      
      // Get other members (excluding current user) for direct chats
      const otherMembers = channel.members
        .filter(m => m.userId !== userId)
        .map(m => {
          const { password, ...userWithoutPassword } = m.user;
          return {
            id: m.userId,
            ...userWithoutPassword
          };
        });
      
      // Get most recent message
      const lastMessage = channel.messages.length > 0 ? channel.messages[0] : null;
      
      return {
        id: channel.id,
        name: channel.name,
        type: channel.type,
        lastMessageAt: channel.lastMessageAt,
        otherMembers,
        lastMessage: lastMessage ? {
          id: lastMessage.id,
          senderId: lastMessage.senderId,
          content: lastMessage.content,
          sentAt: lastMessage.sentAt,
          isDeleted: lastMessage.isDeleted
        } : null,
        unreadCount: 0, // To be implemented
        metadata: channel.metadata
      };
    });

    return res.json(formattedChannels);
  } catch (error: any) {
    console.error("Error fetching user channels:", error);
    return res.status(500).json({ 
      message: "Error fetching chat channels", 
      error: error.message 
    });
  }
});

// Get messages for a channel
router.get("/messaging/channels/:channelId/messages", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const channelId = parseInt(req.params.channelId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify user is a member of the channel
    const membership = await db.query.chatChannelMembers.findFirst({
      where: and(
        eq(chatChannelMembers.channelId, channelId),
        eq(chatChannelMembers.userId, userId),
        eq(chatChannelMembers.isActive, true)
      )
    });

    if (!membership) {
      return res.status(403).json({ message: "You are not a member of this channel" });
    }

    // Get messages
    const messages = await db.query.chatMessages.findMany({
      where: eq(chatMessages.channelId, channelId),
      orderBy: [asc(chatMessages.sentAt)],
      with: {
        sender: true
      }
    });

    // Format messages
    const formattedMessages = messages.map(message => {
      const { password, ...senderWithoutPassword } = message.sender;
      return {
        ...message,
        sender: senderWithoutPassword
      };
    });

    // Update last read timestamp
    await db.update(chatChannelMembers)
      .set({ lastReadAt: new Date() })
      .where(and(
        eq(chatChannelMembers.channelId, channelId),
        eq(chatChannelMembers.userId, userId)
      ));

    return res.json(formattedMessages);
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    return res.status(500).json({ 
      message: "Error fetching messages", 
      error: error.message 
    });
  }
});

// Create a new channel 
router.post("/messaging/channels", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { type, name, members, metadata } = req.body;
    
    // Validate that at least one other member is provided
    if (!members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: "At least one member is required" });
    }

    // Create the channel
    const [newChannel] = await db.insert(chatChannels)
      .values({
        type,
        name: name || null,
        metadata: metadata || null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();

    // Add the creator (current user) as a member with admin role
    await db.insert(chatChannelMembers)
      .values({
        channelId: newChannel.id,
        userId: userId,
        role: 'admin',
        joinedAt: new Date()
      });

    // Add other members
    const otherMembers = members.filter(id => id !== userId);
    
    if (otherMembers.length > 0) {
      await db.insert(chatChannelMembers)
        .values(otherMembers.map(memberId => ({
          channelId: newChannel.id,
          userId: memberId,
          role: 'member',
          joinedAt: new Date()
        })));
    }

    // Get channel with members
    const channel = await db.query.chatChannels.findFirst({
      where: eq(chatChannels.id, newChannel.id),
      with: {
        members: {
          with: {
            user: true
          }
        }
      }
    });

    // Format the response
    if (channel) {
      const formattedMembers = channel.members.map(membership => {
        const { password, ...userWithoutPassword } = membership.user;
        return {
          id: membership.userId,
          role: membership.role,
          ...userWithoutPassword
        };
      });

      return res.status(201).json({
        ...channel,
        members: formattedMembers
      });
    }

    return res.status(201).json(newChannel);
  } catch (error: any) {
    console.error("Error creating chat channel:", error);
    return res.status(500).json({ 
      message: "Error creating chat channel", 
      error: error.message 
    });
  }
});

// Send a message
router.post("/messaging/channels/:channelId/messages", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const channelId = parseInt(req.params.channelId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify the channel exists
    const channel = await db.query.chatChannels.findFirst({
      where: eq(chatChannels.id, channelId)
    });

    if (!channel) {
      return res.status(404).json({ message: "Channel not found" });
    }

    // Verify user is a member of the channel
    const membership = await db.query.chatChannelMembers.findFirst({
      where: and(
        eq(chatChannelMembers.channelId, channelId),
        eq(chatChannelMembers.userId, userId),
        eq(chatChannelMembers.isActive, true)
      )
    });

    if (!membership) {
      return res.status(403).json({ message: "You are not a member of this channel" });
    }

    // Create the message
    const { content, attachmentUrl, attachmentType, metadata } = req.body;
    
    // Validate message content
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: "Message content is required" });
    }

    const [newMessage] = await db.insert(chatMessages)
      .values({
        channelId,
        senderId: userId,
        content,
        sentAt: new Date(),
        attachmentUrl: attachmentUrl || null,
        attachmentType: attachmentType || null,
        metadata: metadata || null
      })
      .returning();

    // Update the channel's last message timestamp
    await db.update(chatChannels)
      .set({ 
        lastMessageAt: newMessage.sentAt,
        updatedAt: new Date()
      })
      .where(eq(chatChannels.id, channelId));

    // Get the complete message with sender info
    const messageWithSender = await db.query.chatMessages.findFirst({
      where: eq(chatMessages.id, newMessage.id),
      with: {
        sender: true
      }
    });

    if (messageWithSender) {
      const { password, ...senderWithoutPassword } = messageWithSender.sender;
      
      const formattedMessage = {
        ...messageWithSender,
        sender: senderWithoutPassword
      };

      // Broadcast the message to channel members
      wsService.broadcastToChannel(`chat.channel.${channelId}`, {
        type: 'new_message',
        message: formattedMessage
      });

      return res.status(201).json(formattedMessage);
    }

    return res.status(201).json(newMessage);
  } catch (error: any) {
    console.error("Error sending message:", error);
    return res.status(500).json({ 
      message: "Error sending message", 
      error: error.message 
    });
  }
});

// Delete a message (soft delete)
router.delete("/messaging/messages/:messageId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const messageId = parseInt(req.params.messageId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify the message exists and belongs to the user
    const message = await db.query.chatMessages.findFirst({
      where: eq(chatMessages.id, messageId)
    });

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Only the sender can delete their message
    if (message.senderId !== userId) {
      return res.status(403).json({ message: "You can only delete your own messages" });
    }

    // Soft delete the message
    await db.update(chatMessages)
      .set({ 
        isDeleted: true,
        content: '[Message deleted]'
      })
      .where(eq(chatMessages.id, messageId));

    // Broadcast the deletion to channel members
    wsService.broadcastToChannel(`chat.channel.${message.channelId}`, {
      type: 'message_deleted',
      messageId,
      channelId: message.channelId
    });

    return res.json({ message: "Message deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting message:", error);
    return res.status(500).json({ 
      message: "Error deleting message", 
      error: error.message 
    });
  }
});

// Search for users to chat with
router.get("/messaging/users/search", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const searchTerm = req.query.query as string;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!searchTerm || searchTerm.trim() === '') {
      return res.status(400).json({ message: "Search term is required" });
    }

    // Search for users by username or full name
    const searchResults = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      fullName: users.fullName,
      role: users.role
    })
    .from(users)
    .where(and(
      or(
        ilike(users.username, `%${searchTerm}%`),
        ilike(users.fullName, `%${searchTerm}%`)
      ),
      eq(users.isDeleted, false),
      sql`${users.id} != ${userId}` // Exclude the current user
    ))
    .limit(10);

    return res.json(searchResults);
  } catch (error: any) {
    console.error("Error searching users:", error);
    return res.status(500).json({ 
      message: "Error searching users", 
      error: error.message 
    });
  }
});

// Create or get a direct message channel between two users
router.post("/messaging/direct/:targetUserId", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const currentUserId = req.user?.id;
    const targetUserId = parseInt(req.params.targetUserId);
    
    if (!currentUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify target user exists
    const targetUser = await db.query.users.findFirst({
      where: and(
        eq(users.id, targetUserId),
        eq(users.isDeleted, false)
      )
    });

    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if a direct channel already exists between the users
    const existingChannelMembership = await db.query.chatChannelMembers.findFirst({
      where: and(
        eq(chatChannelMembers.userId, currentUserId),
        eq(chatChannelMembers.isActive, true)
      ),
      with: {
        channel: {
          where: eq(chatChannels.type, 'direct'),
          with: {
            members: {
              where: and(
                eq(chatChannelMembers.userId, targetUserId),
                eq(chatChannelMembers.isActive, true)
              )
            }
          }
        }
      }
    });

    // If channel exists with both users, return it
    if (existingChannelMembership && 
        existingChannelMembership.channel.type === 'direct' && 
        existingChannelMembership.channel.members.length > 0) {
      
      // Get full channel details
      const channel = await db.query.chatChannels.findFirst({
        where: eq(chatChannels.id, existingChannelMembership.channelId),
        with: {
          members: {
            with: {
              user: true
            }
          },
          messages: {
            limit: 20,
            orderBy: [asc(chatMessages.sentAt)]
          }
        }
      });

      if (channel) {
        const formattedMembers = channel.members.map(membership => {
          const { password, ...userWithoutPassword } = membership.user;
          return {
            id: membership.userId,
            role: membership.role,
            ...userWithoutPassword
          };
        });

        const formattedMessages = channel.messages.map(message => {
          // Find sender info from members
          const sender = channel.members.find(m => m.userId === message.senderId);
          
          return {
            ...message,
            sender: sender ? {
              id: sender.userId,
              username: sender.user.username,
              fullName: sender.user.fullName
            } : {
              id: message.senderId,
              username: 'Unknown',
              fullName: 'Unknown User'
            }
          };
        });

        return res.json({
          ...channel,
          members: formattedMembers,
          messages: formattedMessages
        });
      }
    }

    // Create a new direct channel
    const channelName = `${req.user?.username}-${targetUser.username}`;
    
    const [newChannel] = await db.insert(chatChannels)
      .values({
        type: 'direct',
        name: channelName,
        metadata: {
          initiatedBy: currentUserId
        },
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();

    // Add both users as members
    await db.insert(chatChannelMembers)
      .values([
        {
          channelId: newChannel.id,
          userId: currentUserId,
          role: 'member',
          joinedAt: new Date()
        },
        {
          channelId: newChannel.id,
          userId: targetUserId,
          role: 'member',
          joinedAt: new Date()
        }
      ]);

    // Get complete channel info
    const createdChannel = await db.query.chatChannels.findFirst({
      where: eq(chatChannels.id, newChannel.id),
      with: {
        members: {
          with: {
            user: true
          }
        }
      }
    });

    if (createdChannel) {
      const formattedMembers = createdChannel.members.map(membership => {
        const { password, ...userWithoutPassword } = membership.user;
        return {
          id: membership.userId,
          role: membership.role,
          ...userWithoutPassword
        };
      });

      return res.status(201).json({
        ...createdChannel,
        members: formattedMembers,
        messages: []
      });
    }

    return res.status(201).json(newChannel);
  } catch (error: any) {
    console.error("Error creating direct message channel:", error);
    return res.status(500).json({ 
      message: "Error creating direct message channel", 
      error: error.message 
    });
  }
});

export const registerMessagingRoutes = (app: any) => {
  app.use('/api', router);
  console.log("[messaging] Chat messaging routes registered");
};