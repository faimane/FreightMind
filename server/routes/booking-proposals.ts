import { Router } from "express";
import { db } from "../../db";
import { shipmentProposals, shipmentBookings } from "../../shared/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "../services/postmark-email";

const router = Router();

// Accept proposal route
router.post("/:proposalId/accept", async (req, res) => {
  try {
    const proposalId = parseInt(req.params.proposalId);
    if (isNaN(proposalId)) {
      return res.status(400).json({ error: "Invalid proposal ID" });
    }

    // Update proposal status to accepted
    await db.update(shipmentProposals)
      .set({ 
        status: 'accepted',
        updatedAt: new Date()
      })
      .where(eq(shipmentProposals.id, proposalId));

    // Send proposal acceptance notification email
    try {
      const proposal = await db.query.shipmentProposals.findFirst({
        where: eq(shipmentProposals.id, proposalId),
        with: { booking: true }
      });
      
      if (proposal?.booking?.contactEmail) {
        console.log(`[DEBUG] Sending proposal acceptance email to: ${proposal.booking.contactEmail}`);
        
        const subject = `Proposal Accepted - Booking #${proposal.bookingId}`;
        const text = `Your proposal has been accepted for booking #${proposal.bookingId}. Route: ${proposal.booking.origin} to ${proposal.booking.destination}. Quoted price: $${proposal.price}.`;
        const html = `
          <h2>Proposal Accepted!</h2>
          <p>Great news! Your shipping proposal has been accepted.</p>
          <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
            <p><strong>Booking ID:</strong> #${proposal.bookingId}</p>
            <p><strong>Route:</strong> ${proposal.booking.origin} → ${proposal.booking.destination}</p>
            <p><strong>Quoted Price:</strong> $${proposal.price}</p>
            ${proposal.estimatedDays ? `<p><strong>Estimated Delivery:</strong> ${proposal.estimatedDays} days</p>` : ''}
          </div>
          <p>Please proceed with the shipment arrangements. You can track progress in your dashboard.</p>
        `;
        
        await sendEmail(proposal.booking.contactEmail, subject, text, html);
        console.log(`[DEBUG] Proposal acceptance email sent successfully`);
      }
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
      // Don't fail the acceptance if email fails
    }

    res.json({ 
      message: "Proposal accepted successfully",
      proposalId: proposalId,
      status: 'accepted'
    });

  } catch (error) {
    console.error('Error accepting proposal:', error);
    res.status(500).json({ error: "Failed to accept proposal" });
  }
});

// Reject proposal route
router.post("/:proposalId/reject", async (req, res) => {
  try {
    const proposalId = parseInt(req.params.proposalId);
    if (isNaN(proposalId)) {
      return res.status(400).json({ error: "Invalid proposal ID" });
    }

    // Update proposal status to rejected
    await db.update(shipmentProposals)
      .set({ 
        status: 'rejected',
        updatedAt: new Date()
      })
      .where(eq(shipmentProposals.id, proposalId));

    res.json({ 
      message: "Proposal rejected",
      proposalId: proposalId,
      status: 'rejected'
    });

  } catch (error) {
    console.error('Error rejecting proposal:', error);
    res.status(500).json({ error: "Failed to reject proposal" });
  }
});

export default router;