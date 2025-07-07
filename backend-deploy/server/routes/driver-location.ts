import { Router } from 'express';
import { db } from '../../db';
import { driverLocationUpdates } from '../../shared/schema';
import { desc } from 'drizzle-orm';

const router = Router();

// Get all driver locations
router.get('/locations', async (req, res) => {
  try {
    const locations = await db.query.driverLocationUpdates.findMany({
      orderBy: desc(driverLocationUpdates.timestamp),
      limit: 100
    });
    res.json(locations);
  } catch (error) {
    console.error('Error fetching driver locations:', error);
    res.status(500).json({ message: 'Failed to fetch driver locations' });
  }
});

// Create driver location update
router.post('/location', async (req, res) => {
  try {
    const { userId, latitude, longitude, heading, speed, accuracy } = req.body;
    
    const locationUpdate = await db.insert(driverLocationUpdates).values({
      userId,
      vehicleId: null, // Allow null for demo
      latitude,
      longitude,
      heading,
      speed,
      accuracy,
      timestamp: new Date()
    }).returning();

    res.json(locationUpdate[0]);
  } catch (error) {
    console.error('Error creating driver location:', error);
    res.status(500).json({ message: 'Failed to create driver location' });
  }
});

export default router;