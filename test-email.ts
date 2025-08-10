// Test email service functionality
import { 
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendShipmentNotification 
} from './server/services/email-compatibility';

async function testEmailService() {
  console.log('🧪 Testing Postmark Email Service...\n');
  
  // Test email address - you should replace this with your email
  const testEmail = 'test@example.com';
  const results: { test: string; success: boolean; error?: any }[] = [];
  
  // Test 1: Basic email
  console.log('1. Testing basic email...');
  try {
    const success = await sendEmail(
      testEmail,
      'Test Email from FreightMind',
      'This is a test email from FreightMind. If you receive this, the email service is working!',
      '<h2>Test Email</h2><p>This is a test email from FreightMind. If you receive this, the email service is working!</p>'
    );
    results.push({ test: 'Basic Email', success });
    console.log(`   ✓ Basic email: ${success ? 'Sent' : 'Failed'}`);
  } catch (error) {
    results.push({ test: 'Basic Email', success: false, error });
    console.log(`   ✗ Basic email failed:`, error);
  }
  
  // Test 2: Welcome email
  console.log('2. Testing welcome email...');
  try {
    const success = await sendWelcomeEmail(testEmail, 'Test User');
    results.push({ test: 'Welcome Email', success });
    console.log(`   ✓ Welcome email: ${success ? 'Sent' : 'Failed'}`);
  } catch (error) {
    results.push({ test: 'Welcome Email', success: false, error });
    console.log(`   ✗ Welcome email failed:`, error);
  }
  
  // Test 3: Password reset email
  console.log('3. Testing password reset email...');
  try {
    const success = await sendPasswordResetEmail(
      testEmail, 
      'https://freightmind.com/reset?token=test123'
    );
    results.push({ test: 'Password Reset', success });
    console.log(`   ✓ Password reset: ${success ? 'Sent' : 'Failed'}`);
  } catch (error) {
    results.push({ test: 'Password Reset', success: false, error });
    console.log(`   ✗ Password reset failed:`, error);
  }
  
  // Test 4: Verification email
  console.log('4. Testing verification email...');
  try {
    const success = await sendVerificationEmail(
      testEmail,
      'Test User',
      'https://freightmind.com/verify?token=verify123'
    );
    results.push({ test: 'Verification Email', success });
    console.log(`   ✓ Verification email: ${success ? 'Sent' : 'Failed'}`);
  } catch (error) {
    results.push({ test: 'Verification Email', success: false, error });
    console.log(`   ✗ Verification email failed:`, error);
  }
  
  // Test 5: Shipment notification
  console.log('5. Testing shipment notification...');
  try {
    const success = await sendShipmentNotification(
      testEmail,
      'FM-TRACK-12345',
      'In Transit'
    );
    results.push({ test: 'Shipment Notification', success });
    console.log(`   ✓ Shipment notification: ${success ? 'Sent' : 'Failed'}`);
  } catch (error) {
    results.push({ test: 'Shipment Notification', success: false, error });
    console.log(`   ✗ Shipment notification failed:`, error);
  }
  
  // Summary
  console.log('\n📊 Test Summary:');
  console.log('================');
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  results.forEach(result => {
    console.log(`${result.success ? '✅' : '❌'} ${result.test}: ${result.success ? 'SUCCESS' : 'FAILED'}`);
    if (result.error) {
      console.log(`   Error: ${result.error.message || result.error}`);
    }
  });
  
  console.log(`\nTotal: ${successful} passed, ${failed} failed out of ${results.length} tests`);
  
  if (failed === 0) {
    console.log('\n🎉 All email tests passed! Postmark is working correctly.');
  } else {
    console.log('\n⚠️ Some tests failed. Please check your Postmark configuration.');
  }
}

// Run the tests
testEmailService().catch(console.error);