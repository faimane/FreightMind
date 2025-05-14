import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./use-auth";
import { useWebSocket } from "./use-websocket";
import { useToast } from "./use-toast";

// Define TypeScript interfaces for messaging-related data
interface ChatMessage {
  id: number;
  channelId: number;
  senderId: number;
  content: string;
  sentAt: string | Date;
  isDeleted: boolean;
  sender?: {
    id: number;
    username: string;
    fullName: string;
    email?: string;
    profileImageUrl?: string;
  }
}

interface ChatMember {
  id: number;
  userId: number;
  role: string;
  username?: string;
  fullName?: string;
  email?: string;
  profileImageUrl?: string;
}

interface ChatChannel {
  id: number;
  name: string | null;
  type: 'direct' | 'group';
  lastMessageAt?: string | Date;
  otherMembers: ChatMember[];
  lastMessage: ChatMessage | null;
  unreadCount: number;
  metadata?: Record<string, any>;
}

interface DirectChannelResponse {
  id: number;
  name: string | null;
  type: 'direct';
  members: ChatMember[];
  messages: ChatMessage[];
}

export const useMessaging = () => {
  const { user } = useAuth();
  const { isConnected, subscribe, unsubscribe, sendMessage: sendWSMessage, addMessageHandler } = useWebSocket();
  const { toast } = useToast();
  
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeChannel, setActiveChannel] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Fetch user's channels
  const fetchChannels = useCallback(async () => {
    if (!user) return;
    
    try {
      setIsLoadingChannels(true);
      const response = await fetch('/api/messaging/channels');
      
      if (!response.ok) {
        throw new Error('Failed to fetch channels');
      }
      
      const data = await response.json();
      setChannels(data);
    } catch (error) {
      console.error('Error fetching channels:', error);
      toast({
        title: "Error",
        description: "Failed to load chat channels",
        variant: "destructive"
      });
    } finally {
      setIsLoadingChannels(false);
    }
  }, [user, toast]);

  // Fetch messages for a channel
  const fetchMessages = useCallback(async (channelId: number) => {
    if (!user) return;
    
    try {
      setIsLoadingMessages(true);
      const response = await fetch(`/api/messaging/channels/${channelId}/messages`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      
      const data = await response.json();
      setMessages(data);
      setActiveChannel(channelId);
      
      // Subscribe to the channel's WebSocket updates
      subscribe(`chat.channel.${channelId}`);
      
      return data;
    } catch (error) {
      console.error(`Error fetching messages for channel ${channelId}:`, error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive"
      });
      return [];
    } finally {
      setIsLoadingMessages(false);
    }
  }, [user, subscribe, toast]);

  // Send a message to a channel
  const sendMessage = useCallback(async (channelId: number, content: string) => {
    if (!user || !content.trim()) return null;
    
    try {
      const response = await fetch(`/api/messaging/channels/${channelId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      const newMessage = await response.json();
      return newMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive"
      });
      return null;
    }
  }, [user, toast]);

  // Delete a message
  const deleteMessage = useCallback(async (messageId: number) => {
    if (!user) return false;
    
    try {
      const response = await fetch(`/api/messaging/messages/${messageId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete message');
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting message:', error);
      toast({
        title: "Error",
        description: "Failed to delete message",
        variant: "destructive"
      });
      return false;
    }
  }, [user, toast]);

  // Search for users to chat with
  const searchUsers = useCallback(async (query: string) => {
    if (!user || !query.trim()) return [];
    
    try {
      const response = await fetch(`/api/messaging/users/search?query=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Failed to search users');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error searching users:', error);
      toast({
        title: "Error",
        description: "Failed to search users",
        variant: "destructive"
      });
      return [];
    }
  }, [user, toast]);

  // Create a new group channel
  const createGroupChannel = useCallback(async (name: string, memberIds: number[]) => {
    if (!user) return null;
    
    try {
      const response = await fetch('/api/messaging/channels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'group',
          name,
          members: memberIds,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create group channel');
      }
      
      const newChannel = await response.json();
      
      // Refresh channels list
      fetchChannels();
      
      return newChannel;
    } catch (error) {
      console.error('Error creating group channel:', error);
      toast({
        title: "Error",
        description: "Failed to create group chat",
        variant: "destructive"
      });
      return null;
    }
  }, [user, fetchChannels, toast]);

  // Start or get direct message channel with another user
  const startDirectMessage = useCallback(async (targetUserId: number) => {
    if (!user) return null;
    
    try {
      const response = await fetch(`/api/messaging/direct/${targetUserId}`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error('Failed to start direct message');
      }
      
      const channelData: DirectChannelResponse = await response.json();
      
      // Refresh channels list
      fetchChannels();
      
      // Set the messages from the response
      if (channelData.messages) {
        setMessages(channelData.messages);
      } else {
        setMessages([]);
      }
      
      // Set this as the active channel
      setActiveChannel(channelData.id);
      
      // Subscribe to WebSocket updates for this channel
      subscribe(`chat.channel.${channelData.id}`);
      
      return channelData;
    } catch (error) {
      console.error('Error starting direct message:', error);
      toast({
        title: "Error",
        description: "Failed to start conversation",
        variant: "destructive"
      });
      return null;
    }
  }, [user, fetchChannels, subscribe, toast]);

  // WebSocket message handler
  const handleWebSocketMessage = useCallback((event: { 
    type: string; 
    message?: ChatMessage; 
    messageId?: number;
    channelId?: number;
  }) => {
    // Handle new message
    if (event.type === 'new_message' && event.message) {
      const newMessage = event.message;
      
      // If this is for the active channel, add it to the messages
      if (newMessage.channelId === activeChannel) {
        setMessages(prevMessages => [...prevMessages, newMessage]);
      }
      
      // Update the channels list to show the latest message
      setChannels(prevChannels => {
        return prevChannels.map(channel => {
          if (channel.id === newMessage.channelId) {
            return {
              ...channel,
              lastMessage: newMessage,
              lastMessageAt: newMessage.sentAt,
              unreadCount: activeChannel === channel.id ? 0 : channel.unreadCount + 1
            };
          }
          return channel;
        }).sort((a, b) => {
          const dateA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
          const dateB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
          return dateB - dateA; // Sort by most recent message
        });
      });
    }
    
    // Handle message deletion
    if (event.type === 'message_deleted' && event.channelId === activeChannel && event.messageId) {
      setMessages(prevMessages => {
        return prevMessages.map(msg => {
          if (msg.id === event.messageId) {
            return { ...msg, isDeleted: true, content: '[Message deleted]' };
          }
          return msg;
        });
      });
    }
  }, [activeChannel]);

  // Initial data loading
  useEffect(() => {
    if (user && isConnected) {
      fetchChannels();
    }
  }, [user, isConnected, fetchChannels]);

  // Set up WebSocket event listeners
  useEffect(() => {
    if (isConnected) {
      // Use the addMessageHandler function from useWebSocket
      const removeHandler = addMessageHandler('message', (data) => {
        handleWebSocketMessage(data);
      });
      
      return () => {
        // Clean up the message handler
        removeHandler();
      };
    }
    
    return () => {
      // Unsubscribe from active channel when component unmounts
      if (activeChannel) {
        unsubscribe(`chat.channel.${activeChannel}`);
      }
    };
  }, [isConnected, activeChannel, handleWebSocketMessage, unsubscribe, addMessageHandler]);

  return {
    channels,
    messages,
    activeChannel,
    isLoadingChannels,
    isLoadingMessages,
    fetchChannels,
    fetchMessages,
    sendMessage,
    deleteMessage,
    searchUsers,
    createGroupChannel,
    startDirectMessage,
    setActiveChannel
  };
};

export type { ChatMessage, ChatChannel, ChatMember };