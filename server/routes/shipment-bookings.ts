import { Request, Response, Router } from "express";
import { db } from "../../db";
import { 
  shipmentBookings, 
  insertShipmentBookingSchema, 
  shipmentProposals,
  insertShipmentProposalSchema,
  shipments,
  activities,
  bookingLikes,
  insertBookingLikeSchema,
  bookingComments,
  insertBookingCommentSchema,
  users
} from "@shared/schema";
import { eq, desc, and, isNull, count } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';
import { checkTrialExpired, checkShipmentLimit, incrementShipmentUsage } from "../middleware/subscription-limits";
import { sendBookingConfirmationEmail } from "../services/postmark-email";
import { requireAuth } from "../middleware/auth";
// import { sendProposalAcceptedEmail, sendShipmentCreatedEmail } from "../services/mailer.js"; // Disabled temporarily

// Authentication middleware that checks session (Fixed to match actual session structure)
const tempAuth = (req: any, res: any, next: any) => {
  if (req.session && req.session.user && req.session.user.id) {
    req.isAuthenticated = () => true;
    req.user = { id: req.session.user.id, role: req.session.user.role };
    next();
  } else {
    req.isAuthenticated = () => false;
    req.user = null;
    res.status(401).json({ message: "Not authenticated" });
  }
};

const router = Router();

// Create a new shipment booking request (user)
router.post("/shipment-bookings", tempAuth, checkTrialExpired, checkShipmentLimit, async (req: any, res: Response) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "User ID not found" });
    }

    // Validate booking data
    const bookingData = insertShipmentBookingSchema.parse({
      ...req.body,
      userId
    });

    // Create the booking
    const [newBooking] = await db.insert(shipmentBookings)
      .values(bookingData)
      .returning();

    // Log the activity
    await db.insert(activities).values({
      type: "booking_created",
      description: `New shipment booking created from ${newBooking.origin} to ${newBooking.destination}`,
      entityId: newBooking.id,
      entityType: "shipment_booking",
      userId: userId
    });

    // Increment shipment usage for subscription tracking
    await incrementShipmentUsage(userId);

    // Send booking confirmation email
    try {
      const userEmail = bookingData.contactEmail || 'test@freightmind.co';
      console.log(`[DEBUG] Sending booking confirmation email to: ${userEmail}`);
      
      await sendBookingConfirmationEmail(userEmail, {
        id: newBooking.id,
        origin: newBooking.origin,
        destination: newBooking.destination,
        contactName: newBooking.contactName,
        weight: newBooking.weight,
        dimensions: newBooking.dimensions,
        specialRequirements: newBooking.specialRequirements,
        estimatedValue: newBooking.estimatedValue,
        createdAt: newBooking.createdAt
      });
      console.log(`[DEBUG] Booking confirmation email sent successfully to: ${userEmail}`);
      
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
      // Don't fail the booking creation if email fails
    }

    res.status(201).json(newBooking);
  } catch (error: any) {
    console.error("Error creating shipment booking:", error);
    res.status(500).json({ 
      message: "Error creating shipment booking", 
      error: error.message 
    });
  }
});

// Get bookings (marketplace or user-specific based on view parameter)
router.get("/shipment-bookings", async (req: any, res: Response) => {
  try {
    const viewType = req.query.view || 'marketplace';
    
    // Input guards for stable pagination
    const page = Math.max(1, Math.min(Number(req.query.page || "1"), 1000));
    const defaultLimit = viewType === 'marketplace' ? "50" : "20";
    const limit = Math.max(1, Math.min(Number(req.query.limit || defaultLimit), 100));
    const offset = (page - 1) * limit;
    
    console.log(`[BOOKINGS] viewType: ${viewType}, query: ${JSON.stringify(req.query)}`);
    
    let bookings;
    let countQuery;
    let userId = null;
    
    if (viewType === 'marketplace') {
      // Marketplace view - show ALL users' bookings (public)
      console.log(`[MARKETPLACE] Public marketplace access - showing all bookings`);
      
      bookings = await db.select()
        .from(shipmentBookings)
        .orderBy(desc(shipmentBookings.createdAt), desc(shipmentBookings.id))
        .limit(limit)
        .offset(offset);
      
      countQuery = db.select({ total: count() })
        .from(shipmentBookings);
        
    } else {
      // Personal views require authentication
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ message: "Authentication required for personal bookings" });
      }
      
      userId = req.session.user.id;
      console.log(`[BOOKINGS] Fetching personal bookings for authenticated user: ${userId}`);
      
      bookings = await db.select()
        .from(shipmentBookings)
        .where(eq(shipmentBookings.userId, userId))
        .orderBy(desc(shipmentBookings.createdAt), desc(shipmentBookings.id))
        .limit(limit)
        .offset(offset);
      
      countQuery = db.select({ total: count() })
        .from(shipmentBookings)
        .where(eq(shipmentBookings.userId, userId));
    }
      
    // Count total bookings for pagination
    const [{ total }] = await countQuery;
    console.log(`[BOOKINGS] Found ${total} bookings for ${viewType} view ${userId ? `(user ${userId})` : '(public)'}`);

    // For each booking, fetch associated proposals, likes, comments, and user info
    const bookingsWithProposals = await Promise.all(bookings.map(async (booking) => {
      const proposals = await db.select()
        .from(shipmentProposals)
        .where(eq(shipmentProposals.bookingId, booking.id))
        .orderBy(desc(shipmentProposals.createdAt));

      // Count likes
      const [{ total: likesCount }] = await db.select({
        total: count()
      })
      .from(bookingLikes)
      .where(eq(bookingLikes.bookingId, booking.id));

      // Get actual comments with user info (not just count)
      const comments = await db.select({
        id: bookingComments.id,
        content: bookingComments.content,
        createdAt: bookingComments.createdAt,
        userId: bookingComments.userId,
        userName: users.fullName,
        username: users.username
      })
      .from(bookingComments)
      .innerJoin(users, eq(bookingComments.userId, users.id))
      .where(eq(bookingComments.bookingId, booking.id))
      .orderBy(desc(bookingComments.createdAt));
      
      const commentsCount = comments.length;
      
      // Get user info for marketplace view
      let userInfo = null;
      if (viewType === 'marketplace') {
        const [user] = await db.select({
          id: users.id,
          username: users.username,
          fullName: users.fullName,
          companyName: users.companyName
        })
        .from(users)
        .where(eq(users.id, booking.userId));
        userInfo = user;
      }
        
      return {
        ...booking,
        proposals,
        likesCount: Number(likesCount),
        commentsCount: Number(commentsCount),
        comments: comments,
        user: userInfo
      };
    }));

    res.status(200).json({
      data: bookingsWithProposals,
      pagination: {
        total: Number(total),
        page,
        limit,
        pages: Math.ceil(Number(total) / limit)
      },
      viewType,
      debug: {
        queryView: req.query.view,
        actualViewType: viewType,
        userId: userId || 'PUBLIC_ACCESS',
        resultCount: bookingsWithProposals.length
      }
    });
  } catch (error: any) {
    console.error("Error fetching shipment bookings:", error);
    res.status(500).json({ 
      message: "Error fetching shipment bookings", 
      error: error.message 
    });
  }
});

// Get a specific booking by ID
router.get("/shipment-bookings/:id", tempAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get the booking
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(
        and(
          eq(shipmentBookings.id, bookingId),
          eq(shipmentBookings.userId, userId)
        )
      );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Get associated proposals
    const proposals = await db.select()
      .from(shipmentProposals)
      .where(eq(shipmentProposals.bookingId, bookingId))
      .orderBy(desc(shipmentProposals.createdAt));

    res.status(200).json({
      ...booking,
      proposals
    });
  } catch (error: any) {
    console.error("Error fetching shipment booking:", error);
    res.status(500).json({ 
      message: "Error fetching shipment booking", 
      error: error.message 
    });
  }
});

// Update booking status (user cancelling their request)
router.patch("/shipment-bookings/:id", tempAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    const { status } = req.body;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Check booking exists and belongs to user
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(
        and(
          eq(shipmentBookings.id, bookingId),
          eq(shipmentBookings.userId, userId)
        )
      );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Status can only be updated to 'cancelled' by the user
    if (status !== 'cancelled') {
      return res.status(400).json({ message: "Invalid status change" });
    }

    // Update the booking
    const [updatedBooking] = await db.update(shipmentBookings)
      .set({ status })
      .where(eq(shipmentBookings.id, bookingId))
      .returning();

    // Log the activity
    await db.insert(activities).values({
      type: "booking_cancelled",
      description: `Shipment booking cancelled for route from ${booking.origin} to ${booking.destination}`,
      entityId: bookingId,
      entityType: "shipment_booking",
      userId: userId
    });

    res.status(200).json(updatedBooking);
  } catch (error: any) {
    console.error("Error updating shipment booking:", error);
    res.status(500).json({ 
      message: "Error updating shipment booking", 
      error: error.message 
    });
  }
});

// --- Admin/warehouse staff routes ---

// Get all bookings (admin/warehouse staff)
router.get("/admin/shipment-bookings", tempAuth, async (req: any, res: Response) => {
  console.log("GET /admin/shipment-bookings - Auth check:", req.isAuthenticated());
  console.log("User data:", req.user ? { 
    id: (req.user as any).id,
    username: (req.user as any).username,
    role: (req.user as any).role
  } : "No user data");
  
  try {
    const page = Number(req.query.page || "1");
    const limit = Number(req.query.limit || "10");
    const offset = (page - 1) * limit;
    const status = req.query.status as string;
    
    console.log("Query parameters:", { page, limit, offset, status });

    // Query with optional status filter
    let query;
    
    if (status && status !== 'all') {
      query = db.select()
        .from(shipmentBookings)
        .where(eq(shipmentBookings.status, status))
        .orderBy(desc(shipmentBookings.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      query = db.select()
        .from(shipmentBookings)
        .orderBy(desc(shipmentBookings.createdAt))
        .limit(limit)
        .offset(offset);
    }

    const bookings = await query;

    // Count total bookings for pagination
    let countResult;
    
    if (status && status !== 'all') {
      countResult = await db.select({
        total: count()
      })
      .from(shipmentBookings)
      .where(eq(shipmentBookings.status, status));
    } else {
      countResult = await db.select({
        total: count()
      })
      .from(shipmentBookings);
    }

    const [{ total }] = countResult;

    res.status(200).json({
      data: bookings,
      pagination: {
        total: Number(total),
        page,
        limit,
        pages: Math.ceil(Number(total) / limit)
      }
    });
  } catch (error: any) {
    console.error("Error fetching admin shipment bookings:", error);
    res.status(500).json({ 
      message: "Error fetching shipment bookings", 
      error: error.message 
    });
  }
});

// Submit a proposal for a booking (admin/warehouse staff)
router.post("/admin/shipment-proposals", tempAuth, async (req: any, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Validate proposal data
    const proposalData = insertShipmentProposalSchema.parse({
      ...req.body,
      createdByUserId: userId
    });

    // Verify booking exists
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(eq(shipmentBookings.id, proposalData.bookingId));

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Create an expiration date (default to 48 hours if not provided)
    if (!proposalData.expiresAt) {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 2); // 48 hours
      proposalData.expiresAt = expiresAt;
    }

    // Ensure dates are in correct format for database
    if (proposalData.estimatedDeliveryDate instanceof Date) {
      (proposalData as any).estimatedDeliveryDate = proposalData.estimatedDeliveryDate.toISOString().split('T')[0];
    } else if (typeof proposalData.estimatedDeliveryDate === 'string') {
      // Ensure it's a valid date string format
      const date = new Date(proposalData.estimatedDeliveryDate);
      (proposalData as any).estimatedDeliveryDate = date.toISOString().split('T')[0];
    }
    
    if (proposalData.estimatedPickupDate instanceof Date) {
      (proposalData as any).estimatedPickupDate = proposalData.estimatedPickupDate.toISOString().split('T')[0];
    } else if (typeof proposalData.estimatedPickupDate === 'string') {
      // Ensure it's a valid date string format
      const date = new Date(proposalData.estimatedPickupDate);
      (proposalData as any).estimatedPickupDate = date.toISOString().split('T')[0];
    }

    // Create the proposal
    const [newProposal] = await db.insert(shipmentProposals)
      .values([proposalData as any])
      .returning();

    // Update booking status to "offered" if it's pending
    if (booking.status === 'pending') {
      await db.update(shipmentBookings)
        .set({ status: 'offered' })
        .where(eq(shipmentBookings.id, proposalData.bookingId));
    }

    // Log the activity
    await db.insert(activities).values({
      type: "proposal_created",
      description: `New shipment proposal created for booking #${booking.id}`,
      entityId: newProposal.id,
      entityType: "shipment_proposal",
      userId: userId
    });

    res.status(201).json(newProposal);
  } catch (error: any) {
    console.error("Error creating shipment proposal:", error);
    res.status(500).json({ 
      message: "Error creating shipment proposal", 
      error: error.message 
    });
  }
});

// User accepting a proposal
router.post("/shipment-bookings/accept-proposal/:proposalId", tempAuth, async (req: any, res: Response) => {
  try {
    const proposalId = Number(req.params.proposalId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get the proposal with its booking
    const [proposal] = await db.select()
      .from(shipmentProposals)
      .where(eq(shipmentProposals.id, proposalId));

    if (!proposal) {
      return res.status(404).json({ message: "Proposal not found" });
    }

    // Get the booking to verify ownership
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(
        and(
          eq(shipmentBookings.id, proposal.bookingId),
          eq(shipmentBookings.userId, userId)
        )
      );

    if (!booking) {
      return res.status(403).json({ message: "You don't have permission to accept this proposal" });
    }

    if (proposal.status !== 'pending') {
      return res.status(400).json({ message: "This proposal is no longer available" });
    }

    // Update proposal status
    await db.update(shipmentProposals)
      .set({ 
        status: 'accepted',
        acceptedAt: new Date()
      })
      .where(eq(shipmentProposals.id, proposalId));

    // Update all other proposals to rejected
    await db.update(shipmentProposals)
      .set({ 
        status: 'rejected',
        rejectedAt: new Date()
      })
      .where(
        and(
          eq(shipmentProposals.bookingId, proposal.bookingId),
          eq(shipmentProposals.status, 'pending')
        )
      );

    // Update booking status
    await db.update(shipmentBookings)
      .set({ status: 'approved' })
      .where(eq(shipmentBookings.id, proposal.bookingId));

    // Create an actual shipment from the booking and proposal
    const trackingNumber = `FM-${Date.now().toString().substr(-8)}-${uuidv4().substr(0, 4)}`.toUpperCase();
    
    // Process date fields to ensure they're properly formatted
    let estimatedDelivery = null;
    if (proposal.estimatedDeliveryDate) {
      estimatedDelivery = new Date(proposal.estimatedDeliveryDate);
    }
    
    let scheduledDate = null;
    if (proposal.estimatedPickupDate) {
      scheduledDate = new Date(proposal.estimatedPickupDate);
    }
    
    const [newShipment] = await db.insert(shipments)
      .values({
        trackingNumber,
        origin: booking.origin,
        destination: booking.destination,
        originLocationId: booking.originLocationId,
        destinationLocationId: booking.destinationLocationId,
        status: 'pending',
        estimatedDelivery: estimatedDelivery ? estimatedDelivery.toISOString().split('T')[0] : null,
        shipmentType: proposal.proposedShipmentType,
        weight: booking.weight,
        dimensions: booking.dimensions,
        notes: booking.specialRequirements,
        userId: booking.userId,
        vehicleType: proposal.vehicleType,
        estimatedValue: booking.estimatedValue,
        customerName: booking.contactName,
        customerEmail: booking.contactEmail,
        customerPhone: booking.contactPhone,
        scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      })
      .returning();

    // Log the activity
    await db.insert(activities).values({
      type: "proposal_accepted",
      description: `Proposal #${proposalId} accepted and converted to shipment #${newShipment.id}`,
      entityId: newShipment.id,
      entityType: "shipment",
      userId: userId
    });

    // Email notifications temporarily disabled - service needs updating
    try {
      console.log(`[EMAIL] Proposal ${proposalId} accepted and shipment ${newShipment.id} created`);
      console.log(`[EMAIL] Customer: ${booking.contactEmail}, Tracking: ${newShipment.trackingNumber}`);
    } catch (emailError) {
      console.error('[EMAIL] Email notification error:', emailError);
    }

    res.status(200).json({
      message: "Proposal accepted successfully",
      shipment: newShipment
    });
  } catch (error: any) {
    console.error("Error accepting proposal:", error);
    res.status(500).json({ 
      message: "Error accepting proposal", 
      error: error.message 
    });
  }
});

// User rejecting a proposal
router.post("/shipment-bookings/reject-proposal/:proposalId", tempAuth, async (req: any, res: Response) => {
  try {
    const proposalId = Number(req.params.proposalId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get the proposal
    const [proposal] = await db.select()
      .from(shipmentProposals)
      .where(eq(shipmentProposals.id, proposalId));

    if (!proposal) {
      return res.status(404).json({ message: "Proposal not found" });
    }

    // Get the booking to verify ownership
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(
        and(
          eq(shipmentBookings.id, proposal.bookingId),
          eq(shipmentBookings.userId, userId)
        )
      );

    if (!booking) {
      return res.status(403).json({ message: "You don't have permission to reject this proposal" });
    }

    if (proposal.status !== 'pending') {
      return res.status(400).json({ message: "This proposal is no longer available" });
    }

    // Update proposal status
    await db.update(shipmentProposals)
      .set({ 
        status: 'rejected',
        rejectedAt: new Date()
      })
      .where(eq(shipmentProposals.id, proposalId));

    // Check if there are any remaining pending proposals
    const [{ total }] = await db.select({
      total: count()
    })
    .from(shipmentProposals)
    .where(
      and(
        eq(shipmentProposals.bookingId, proposal.bookingId),
        eq(shipmentProposals.status, 'pending')
      )
    );

    // If no pending proposals left, update booking status back to pending
    if (Number(total) === 0) {
      await db.update(shipmentBookings)
        .set({ status: 'pending' })
        .where(eq(shipmentBookings.id, proposal.bookingId));
    }

    // Log the activity
    await db.insert(activities).values({
      type: "proposal_rejected",
      description: `Proposal #${proposalId} rejected for booking #${booking.id}`,
      entityId: proposal.id,
      entityType: "shipment_proposal",
      userId: userId
    });

    res.status(200).json({
      message: "Proposal rejected successfully"
    });
  } catch (error: any) {
    console.error("Error rejecting proposal:", error);
    res.status(500).json({ 
      message: "Error rejecting proposal", 
      error: error.message 
    });
  }
});

// Like/Unlike a booking
router.post("/shipment-bookings/:id/like", tempAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Check if booking exists
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(eq(shipmentBookings.id, bookingId));

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user already liked this booking
    const [existingLike] = await db.select()
      .from(bookingLikes)
      .where(and(eq(bookingLikes.bookingId, bookingId), eq(bookingLikes.userId, userId)));

    if (existingLike) {
      // Unlike - remove the like
      await db.delete(bookingLikes)
        .where(and(eq(bookingLikes.bookingId, bookingId), eq(bookingLikes.userId, userId)));
      
      res.status(200).json({ message: "Like removed successfully", liked: false });
    } else {
      // Like - add the like
      await db.insert(bookingLikes).values({
        bookingId,
        userId
      });
      
      res.status(200).json({ message: "Like added successfully", liked: true });
    }
  } catch (error: any) {
    console.error("Error toggling like:", error);
    res.status(500).json({ 
      message: "Error toggling like", 
      error: error.message 
    });
  }
});

// Add comment to booking
router.post("/shipment-bookings/:id/comments", tempAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    const { content } = req.body;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    // Check if booking exists
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(eq(shipmentBookings.id, bookingId));

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Create the comment
    const [newComment] = await db.insert(bookingComments).values({
      bookingId,
      userId,
      content: content.trim()
    }).returning();

    // Get user details for the response
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, userId));

    // Log the activity for the comment
    await db.insert(activities).values({
      type: "comment_added",
      description: `Comment added to booking from ${booking.origin} to ${booking.destination}`,
      entityId: bookingId,
      entityType: "shipment_booking",
      userId: userId
    });

    res.status(201).json({ 
      message: "Comment added successfully",
      comment: {
        ...newComment,
        userName: user?.fullName || user?.username || 'Unknown User'
      }
    });
  } catch (error: any) {
    console.error("Error adding comment:", error);
    res.status(500).json({ 
      message: "Error adding comment", 
      error: error.message 
    });
  }
});

// Get comments for a booking
router.get("/shipment-bookings/:id/comments", tempAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get comments with user information
    const comments = await db.select({
      id: bookingComments.id,
      bookingId: bookingComments.bookingId,
      userId: bookingComments.userId,
      content: bookingComments.content,
      createdAt: bookingComments.createdAt,
      updatedAt: bookingComments.updatedAt,
      userName: users.fullName,
      username: users.username
    })
    .from(bookingComments)
    .innerJoin(users, eq(bookingComments.userId, users.id))
    .where(eq(bookingComments.bookingId, bookingId))
    .orderBy(desc(bookingComments.createdAt));

    res.status(200).json({ data: comments });
  } catch (error: any) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ 
      message: "Error fetching comments", 
      error: error.message 
    });
  }
});

// Delete comment (only by comment author)
router.delete("/shipment-bookings/comments/:commentId", tempAuth, async (req: any, res: Response) => {
  try {
    const commentId = Number(req.params.commentId);
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Get the comment to verify ownership
    const [comment] = await db.select()
      .from(bookingComments)
      .where(eq(bookingComments.id, commentId));

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user owns the comment
    if (comment.userId !== userId) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    // Delete the comment
    await db.delete(bookingComments)
      .where(eq(bookingComments.id, commentId));

    // Log the activity
    await db.insert(activities).values({
      type: "comment_deleted",
      description: `Comment deleted from booking #${comment.bookingId}`,
      entityId: comment.bookingId,
      entityType: "shipment_booking",
      userId: userId
    });

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting comment:", error);
    res.status(500).json({ 
      message: "Error deleting comment", 
      error: error.message 
    });
  }
});

// Delete booking (only by booking owner)
router.delete("/shipment-bookings/:id", requireAuth, async (req: any, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.id; // requireAuth ensures user exists
    
    console.log(`[DELETE] Attempting to delete booking ${bookingId} for user ${userId}`);

    // Get the booking to verify ownership
    const [booking] = await db.select()
      .from(shipmentBookings)
      .where(eq(shipmentBookings.id, bookingId));

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check if user owns the booking
    if (booking.userId !== userId) {
      return res.status(403).json({ message: "You can only delete your own bookings" });
    }

    // Delete associated data first (proposals, comments, likes)
    await db.delete(shipmentProposals).where(eq(shipmentProposals.bookingId, bookingId));
    await db.delete(bookingComments).where(eq(bookingComments.bookingId, bookingId));
    await db.delete(bookingLikes).where(eq(bookingLikes.bookingId, bookingId));

    // Delete the booking
    await db.delete(shipmentBookings)
      .where(eq(shipmentBookings.id, bookingId));

    // Log the activity
    await db.insert(activities).values({
      type: "booking_deleted",
      description: `Shipment booking deleted: ${booking.origin} → ${booking.destination}`,
      entityId: bookingId,
      entityType: "shipment_booking",
      userId: userId
    });

    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting booking:", error);
    res.status(500).json({ 
      message: "Error deleting booking", 
      error: error.message 
    });
  }
});

export default router;