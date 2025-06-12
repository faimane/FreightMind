import { db } from '../db/index.js';
import { driverLocationUpdates } from '../shared/schema.js';

async function addSampleDriverLocations() {
  try {
    console.log('Adding sample driver location data...');

    // Sample driver location data for testing
    const sampleLocations = [
      {
        userId: 1, // Admin user as driver for demo
        vehicleId: null, // No vehicle reference for now
        latitude: 40.7829, // NYC - Upper East Side
        longitude: -73.9654,
        heading: 180,
        speed: 35,
        accuracy: 5,
        timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
      },
      {
        userId: 1,
        vehicleId: null,
        latitude: 40.7614, // NYC - Times Square area
        longitude: -73.9776,
        heading: 185,
        speed: 25,
        accuracy: 8,
        timestamp: new Date(Date.now() - 3 * 60 * 1000) // 3 minutes ago
      },
      {
        userId: 1,
        vehicleId: null,
        latitude: 40.7505, // NYC - Chelsea area
        longitude: -73.9934,
        heading: 190,
        speed: 30,
        accuracy: 6,
        timestamp: new Date(Date.now() - 1 * 60 * 1000) // 1 minute ago
      },
      {
        userId: 1,
        vehicleId: null,
        latitude: 40.7282, // NYC - Greenwich Village
        longitude: -74.0776,
        heading: 195,
        speed: 28,
        accuracy: 4,
        timestamp: new Date() // Current time
      }
    ];

    // Insert sample data
    for (const location of sampleLocations) {
      await db.insert(driverLocationUpdates).values(location);
      console.log(`Added location: ${location.latitude}, ${location.longitude}`);
    }

    console.log('Sample driver location data added successfully!');
    console.log(`Total locations added: ${sampleLocations.length}`);

  } catch (error) {
    console.error('Error adding sample driver locations:', error);
  }
}

// Run the script
addSampleDriverLocations().then(() => {
  console.log('Script completed');
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});