import { Router } from "express";
import { db } from "../../db";
import { shipmentProposals, shipmentBookings } from "../../shared/schema";
import { eq } from "drizzle-orm";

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
        // Note: Email service integration can be added here when Postmark is configured
        // await sendProposalAcceptanceEmail(proposal.booking.contactEmail, proposal);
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