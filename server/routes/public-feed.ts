import { Router, Request, Response } from "express";
import { db } from "@db";
import { 
  bookingPublications, 
  bookingComments, 
  bookingLikes, 
  shipmentBookings,
  users 
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { z } from "zod";

interface AuthRequest extends Request {
  isAuthenticated?: () => boolean;
  user?: { id: number; fullName?: string };
}

const router = Router();

function generateSlug(id: number, origin: string, destination: string): string {
  const cleanOrigin = origin.split(',')[0].replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().slice(0, 20);
  const cleanDest = destination.split(',')[0].replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().slice(0, 20);
  return `${cleanOrigin}-to-${cleanDest}-${id}`;
}

router.get('/bookings', async (req, res) => {
  try {
    const parsedPage = parseInt(req.query.page as string);
    const parsedLimit = parseInt(req.query.limit as string);
    
    const page = (!isNaN(parsedPage) && parsedPage >= 1) ? parsedPage : 1;
    const limit = (!isNaN(parsedLimit) && parsedLimit >= 1) ? Math.min(parsedLimit, 50) : 20;
    const offset = (page - 1) * limit;
    const filter = req.query.filter as string || 'all';

    const publications = await db.query.bookingPublications.findMany({
      where: eq(bookingPublications.visibilityStatus, 'public'),
      orderBy: [desc(bookingPublications.isFeatured), desc(bookingPublications.publishedAt)],
      limit,
      offset,
      with: {
        booking: true,
      },
    });

    const publicationsWithUser = await Promise.all(publications.map(async (pub) => {
      const user = pub.booking?.userId ? await db.query.users.findFirst({
        where: eq(users.id, pub.booking.userId),
        columns: { id: true, fullName: true, companyName: true, profileImageUrl: true }
      }) : null;

      const comments = await db.query.bookingComments.findMany({
        where: eq(bookingComments.bookingId, pub.bookingId),
        orderBy: desc(bookingComments.createdAt),
        limit: 3,
        with: { user: { columns: { id: true, fullName: true, profileImageUrl: true } } }
      });

      const likesCount = await db.select({ count: sql<number>`count(*)::int` })
        .from(bookingLikes)
        .where(eq(bookingLikes.bookingId, pub.bookingId));

      const commentsCount = await db.select({ count: sql<number>`count(*)::int` })
        .from(bookingComments)
        .where(eq(bookingComments.bookingId, pub.bookingId));

      return {
        ...pub,
        booking: pub.booking ? {
          id: pub.booking.id,
          origin: pub.booking.origin,
          destination: pub.booking.destination,
          requestedShipmentType: pub.booking.requestedShipmentType,
          weight: pub.booking.weight,
          status: pub.booking.status,
          requestedPickupDate: pub.booking.requestedPickupDate,
          requestedDeliveryDate: pub.booking.requestedDeliveryDate,
          items: pub.booking.items,
          createdAt: pub.booking.createdAt,
        } : null,
        user: user ? {
          id: user.id,
          name: user.fullName,
          company: user.companyName,
          avatar: user.profileImageUrl,
        } : null,
        recentComments: comments.map(c => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt,
          user: c.user ? { id: c.user.id, name: c.user.fullName, avatar: c.user.profileImageUrl } : null,
        })),
        likesCount: likesCount[0]?.count || 0,
        commentsCount: commentsCount[0]?.count || 0,
      };
    }));

    const totalResult = await db.select({ count: sql<number>`count(*)::int` })
      .from(bookingPublications)
      .where(eq(bookingPublications.visibilityStatus, 'public'));

    res.json({
      success: true,
      data: publicationsWithUser,
      pagination: {
        page,
        limit,
        total: totalResult[0]?.count || 0,
        totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      }
    });
  } catch (error) {
    console.error('Error fetching public feed:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch booking feed' });
  }
});

router.get('/bookings/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const publication = await db.query.bookingPublications.findFirst({
      where: and(
        eq(bookingPublications.publicSlug, slug),
        eq(bookingPublications.visibilityStatus, 'public')
      ),
      with: { booking: true },
    });

    if (!publication) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const user = publication.booking?.userId ? await db.query.users.findFirst({
      where: eq(users.id, publication.booking.userId),
      columns: { id: true, fullName: true, companyName: true, profileImageUrl: true }
    }) : null;

    const comments = await db.query.bookingComments.findMany({
      where: eq(bookingComments.bookingId, publication.bookingId),
      orderBy: desc(bookingComments.createdAt),
      with: { user: { columns: { id: true, fullName: true, profileImageUrl: true } } }
    });

    const likesCount = await db.select({ count: sql<number>`count(*)::int` })
      .from(bookingLikes)
      .where(eq(bookingLikes.bookingId, publication.bookingId));

    res.json({
      success: true,
      data: {
        ...publication,
        booking: publication.booking ? {
          id: publication.booking.id,
          origin: publication.booking.origin,
          destination: publication.booking.destination,
          requestedShipmentType: publication.booking.requestedShipmentType,
          weight: publication.booking.weight,
          dimensions: publication.booking.dimensions,
          status: publication.booking.status,
          requestedPickupDate: publication.booking.requestedPickupDate,
          requestedDeliveryDate: publication.booking.requestedDeliveryDate,
          items: publication.booking.items,
          specialRequirements: publication.booking.specialRequirements,
          createdAt: publication.booking.createdAt,
        } : null,
        user: user ? {
          id: user.id,
          name: user.fullName,
          company: user.companyName,
          avatar: user.profileImageUrl,
        } : null,
        comments: comments.map(c => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
          user: c.user ? { id: c.user.id, name: c.user.fullName, avatar: c.user.profileImageUrl } : null,
        })),
        likesCount: likesCount[0]?.count || 0,
        commentsCount: comments.length,
      }
    });
  } catch (error) {
    console.error('Error fetching booking detail:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch booking details' });
  }
});

const commentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(2000, "Comment too long"),
  displayName: z.string().min(2, "Name must be at least 2 characters").optional(),
});

router.post('/bookings/:slug/comments', async (req: AuthRequest, res: Response) => {
  try {
    const { slug } = req.params;
    const validatedData = commentSchema.parse(req.body);

    const publication = await db.query.bookingPublications.findFirst({
      where: and(
        eq(bookingPublications.publicSlug, slug),
        eq(bookingPublications.visibilityStatus, 'public')
      ),
    });

    if (!publication) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const userId = req.isAuthenticated && req.isAuthenticated() ? req.user?.id : null;
    const displayName = userId ? req.user?.fullName : (validatedData.displayName || 'Anonymous');

    if (!userId && !validatedData.displayName) {
      return res.status(400).json({ success: false, message: 'Display name required for guests' });
    }

    const [newComment] = await db.insert(bookingComments).values({
      bookingId: publication.bookingId,
      userId: userId || 1,
      content: validatedData.content,
    }).returning();

    await db.update(bookingPublications)
      .set({ commentsCount: sql`${bookingPublications.commentsCount} + 1` })
      .where(eq(bookingPublications.id, publication.id));

    res.status(201).json({
      success: true,
      data: {
        id: newComment.id,
        content: newComment.content,
        createdAt: newComment.createdAt,
        user: { name: displayName },
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Invalid data', errors: error.errors });
    }
    console.error('Error adding comment:', error);
    res.status(500).json({ success: false, message: 'Failed to add comment' });
  }
});

router.post('/bookings/:slug/likes', async (req: AuthRequest, res: Response) => {
  try {
    const { slug } = req.params;

    const publication = await db.query.bookingPublications.findFirst({
      where: and(
        eq(bookingPublications.publicSlug, slug),
        eq(bookingPublications.visibilityStatus, 'public')
      ),
    });

    if (!publication) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const userId = req.isAuthenticated && req.isAuthenticated() ? req.user?.id : null;
    
    if (!userId) {
      await db.update(bookingPublications)
        .set({ likesCount: sql`${bookingPublications.likesCount} + 1` })
        .where(eq(bookingPublications.id, publication.id));

      return res.json({ success: true, liked: true, message: 'Like recorded' });
    }

    const existingLike = await db.query.bookingLikes.findFirst({
      where: and(
        eq(bookingLikes.bookingId, publication.bookingId),
        eq(bookingLikes.userId, userId)
      ),
    });

    if (existingLike) {
      await db.delete(bookingLikes).where(eq(bookingLikes.id, existingLike.id));
      await db.update(bookingPublications)
        .set({ likesCount: sql`GREATEST(${bookingPublications.likesCount} - 1, 0)` })
        .where(eq(bookingPublications.id, publication.id));

      return res.json({ success: true, liked: false, message: 'Like removed' });
    }

    await db.insert(bookingLikes).values({
      bookingId: publication.bookingId,
      userId,
    });

    await db.update(bookingPublications)
      .set({ likesCount: sql`${bookingPublications.likesCount} + 1` })
      .where(eq(bookingPublications.id, publication.id));

    res.json({ success: true, liked: true, message: 'Like added' });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ success: false, message: 'Failed to process like' });
  }
});

router.post('/bookings/:slug/share', async (req, res) => {
  try {
    const { slug } = req.params;

    const publication = await db.query.bookingPublications.findFirst({
      where: eq(bookingPublications.publicSlug, slug),
    });

    if (!publication) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    await db.update(bookingPublications)
      .set({ sharesCount: sql`${bookingPublications.sharesCount} + 1` })
      .where(eq(bookingPublications.id, publication.id));

    res.json({ success: true, message: 'Share recorded' });
  } catch (error) {
    console.error('Error recording share:', error);
    res.status(500).json({ success: false, message: 'Failed to record share' });
  }
});

router.post('/bookings/publish', async (req: AuthRequest, res: Response) => {
  try {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { bookingId, headline, summary } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID required' });
    }

    const booking = await db.query.shipmentBookings.findFirst({
      where: and(
        eq(shipmentBookings.id, bookingId),
        eq(shipmentBookings.userId, req.user!.id)
      ),
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found or not owned by you' });
    }

    const existingPub = await db.query.bookingPublications.findFirst({
      where: eq(bookingPublications.bookingId, bookingId),
    });

    if (existingPub) {
      return res.status(400).json({ success: false, message: 'Booking already published' });
    }

    const slug = generateSlug(booking.id, booking.origin, booking.destination);

    const [publication] = await db.insert(bookingPublications).values({
      bookingId,
      publicSlug: slug,
      headline: headline || `Shipping from ${booking.origin.split(',')[0]} to ${booking.destination.split(',')[0]}`,
      summary: summary || booking.items || booking.specialRequirements || '',
      visibilityStatus: 'public',
    }).returning();

    res.status(201).json({
      success: true,
      data: publication,
      publicUrl: `/feed/${slug}`,
    });
  } catch (error) {
    console.error('Error publishing booking:', error);
    res.status(500).json({ success: false, message: 'Failed to publish booking' });
  }
});

export default router;
