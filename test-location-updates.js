import { storage } from './server/storage.js';

async function testLocationUpdates() {
  try {
    // Add a location update to an existing shipment
    // Find a shipment first
    const shipments = await storage.getAllShipments({ limit: 1 });
    
    if (shipments.shipments.length === 0) {
      console.error('No shipments found to test with');
      return;
    }
    
    const shipment = shipments.shipments[0];
    console.log(`Testing with shipment ID: ${shipment.id}`);
    
    // Create a location update
    const locationUpdate = await storage.addShipmentLocationUpdate({
      shipmentId: shipment.id,
      userId: shipment.userId,
      latitude: 37.7749,
      longitude: -122.4194,
      accuracy: 10.5,
      locationSource: 'test',
      notes: 'Test location update'
    });
    
    console.log('Created location update:', locationUpdate);
    
    // Check if we can retrieve it
    const updatedShipment = await storage.getShipmentById(shipment.id);
    console.log('Updated shipment with location updates:', 
      updatedShipment.locationUpdates ? updatedShipment.locationUpdates.length : 'No location updates found');
    
  } catch (error) {
    console.error('Error testing location updates:', error);
  }
}

testLocationUpdates().then(() => {
  console.log('Tests completed');
  process.exit(0);
}).catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});