/**
 * Test script for driver activation email
 * 
 * This script will:
 * 1. Import the necessary activation functions
 * 2. Call the function to send a device activation email
 * 3. Log the result
 */

import { activateDriverLocationTracking } from './server/services/driver-location-service';

/**
 * Send test location tracking activation email
 */
async function sendTestActivationEmail() {
  try {
    console.log('Sending test activation email...');
    
    // User ID 2 is typically a driver in the seed data
    const driverId = 2;
    
    // Device info
    const deviceInfo = {
      deviceId: 'test-device-id-123',
      deviceName: 'Test Device',
      deviceType: 'mobile',
      browserName: 'Chrome',
      osName: 'Android'
    };
    
    // Send the activation email
    const result = await activateDriverLocationTracking(driverId, deviceInfo);
    
    if (result) {
      console.log('✅ Activation email sent successfully!');
      console.log('Check the logs above for the activation email content.');
    } else {
      console.log('❌ Failed to send activation email.');
    }
  } catch (error) {
    console.error('Error sending activation email:', error);
  }
}

// Execute the test
sendTestActivationEmail()
  .then(() => {
    console.log('Test completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Test failed:', error);
    process.exit(1);
  });