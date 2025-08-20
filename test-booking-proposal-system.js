/**
 * Comprehensive test script for Booking and Proposal pages functionality
 * Tests both frontend components and backend API endpoints
 */

const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'http://localhost:5000';
let sessionCookie = '';

// Helper function to make authenticated requests
async function makeRequest(method, url, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': sessionCookie,
        ...headers
      },
      withCredentials: true
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message, 
      status: error.response?.status 
    };
  }
}

// Test authentication and session management
async function testAuthentication() {
  console.log('\n=== Testing Authentication System ===');
  
  // Test user registration
  const registerResult = await makeRequest('POST', '/auth/register', {
    username: 'testuser_' + Date.now(),
    email: 'test@freightmind.co',
    password: 'securepass123'
  });
  
  console.log('Registration test:', registerResult.success ? 'PASS' : 'FAIL');
  if (!registerResult.success) {
    console.log('Registration error:', registerResult.error);
  }
  
  // Test login
  const loginResult = await makeRequest('POST', '/auth/login', {
    email: 'test@freightmind.co',
    password: 'securepass123'
  });
  
  console.log('Login test:', loginResult.success ? 'PASS' : 'FAIL');
  if (loginResult.success) {
    // Extract session cookie if available
    console.log('Login successful, session established');
  }
  
  return loginResult.success;
}

// Test booking functionality
async function testBookingFunctionality() {
  console.log('\n=== Testing Booking Page Functionality ===');
  
  // Test booking creation
  const bookingData = {
    origin: 'New York, NY, USA',
    destination: 'Los Angeles, CA, USA',
    requestedShipmentType: 'Ground',
    weight: 1000,
    dimensions: '10x10x10',
    items: 'Electronics',
    specialRequirements: 'Fragile items',
    requestedPickupDate: '2025-08-25',
    requestedDeliveryDate: '2025-08-30',
    estimatedValue: 5000,
    contactName: 'Test User',
    contactPhone: '+1-555-0123',
    contactEmail: 'test@freightmind.co',
    budgetRange: '$1000-$2000'
  };
  
  const createBookingResult = await makeRequest('POST', '/api/shipment-bookings', bookingData);
  console.log('Booking creation:', createBookingResult.success ? 'PASS' : 'FAIL');
  if (!createBookingResult.success) {
    console.log('Booking creation error:', createBookingResult.error);
  }
  
  // Test booking retrieval
  const getBookingsResult = await makeRequest('GET', '/api/shipment-bookings');
  console.log('Booking retrieval:', getBookingsResult.success ? 'PASS' : 'FAIL');
  if (getBookingsResult.success) {
    console.log(`Retrieved ${getBookingsResult.data.length || 0} bookings`);
  }
  
  return createBookingResult.success && getBookingsResult.success;
}

// Test proposal functionality
async function testProposalFunctionality() {
  console.log('\n=== Testing Proposal Page Functionality ===');
  
  // Test proposal retrieval
  const getProposalsResult = await makeRequest('GET', '/api/admin/shipment-proposals');
  console.log('Proposal retrieval:', getProposalsResult.success ? 'PASS' : 'FAIL');
  if (!getProposalsResult.success) {
    console.log('Proposal retrieval error:', getProposalsResult.error);
  }
  
  // Test proposal acceptance (if proposals exist)
  if (getProposalsResult.success && getProposalsResult.data?.length > 0) {
    const proposalId = getProposalsResult.data[0].id;
    const acceptResult = await makeRequest('POST', `/api/admin/shipment-proposals/${proposalId}/accept`);
    console.log('Proposal acceptance:', acceptResult.success ? 'PASS' : 'FAIL');
    if (!acceptResult.success) {
      console.log('Proposal acceptance error:', acceptResult.error);
    }
  }
  
  return getProposalsResult.success;
}

// Test email service functionality
async function testEmailService() {
  console.log('\n=== Testing Email Service Functionality ===');
  
  // Test email verification endpoint
  const emailTestResult = await makeRequest('POST', '/api/email/test/verification', {
    email: 'test@freightmind.co',
    recipientName: 'Test User'
  });
  
  console.log('Email service test:', emailTestResult.success ? 'PASS' : 'FAIL');
  if (!emailTestResult.success) {
    console.log('Email service error:', emailTestResult.error);
  }
  
  // Test if Postmark is configured
  const postmarkConfigured = process.env.POSTMARK_API_TOKEN ? true : false;
  console.log('Postmark configuration:', postmarkConfigured ? 'CONFIGURED' : 'NOT CONFIGURED');
  
  return emailTestResult.success;
}

// Test API endpoints health
async function testAPIHealth() {
  console.log('\n=== Testing API Health ===');
  
  const healthResult = await makeRequest('GET', '/api/health');
  console.log('Health endpoint:', healthResult.success ? 'PASS' : 'FAIL');
  
  const dbResult = await makeRequest('GET', '/api/monitoring/database');
  console.log('Database health:', dbResult.success ? 'PASS' : 'FAIL');
  
  return healthResult.success && dbResult.success;
}

// Main test execution
async function runComprehensiveTest() {
  console.log('🔍 FreightMind Booking & Proposal System Test');
  console.log('==============================================');
  
  const results = {
    authentication: false,
    booking: false,
    proposals: false,
    email: false,
    apiHealth: false
  };
  
  try {
    // Run all tests
    results.apiHealth = await testAPIHealth();
    results.authentication = await testAuthentication();
    results.booking = await testBookingFunctionality();
    results.proposals = await testProposalFunctionality();
    results.email = await testEmailService();
    
    // Generate report
    console.log('\n=== TEST RESULTS SUMMARY ===');
    console.log('API Health:', results.apiHealth ? '✅ PASS' : '❌ FAIL');
    console.log('Authentication:', results.authentication ? '✅ PASS' : '❌ FAIL');
    console.log('Booking System:', results.booking ? '✅ PASS' : '❌ FAIL');
    console.log('Proposal System:', results.proposals ? '✅ PASS' : '❌ FAIL');
    console.log('Email Service:', results.email ? '✅ PASS' : '❌ FAIL');
    
    const overallSuccess = Object.values(results).every(result => result);
    console.log('\nOVERALL STATUS:', overallSuccess ? '✅ ALL SYSTEMS FUNCTIONAL' : '⚠️  ISSUES DETECTED');
    
    // Save detailed results
    const reportData = {
      timestamp: new Date().toISOString(),
      results,
      environment: {
        nodeEnv: process.env.NODE_ENV,
        postmarkConfigured: !!process.env.POSTMARK_API_TOKEN,
        stripeConfigured: !!process.env.STRIPE_SECRET_KEY,
        paypalConfigured: !!process.env.PAYPAL_CLIENT_SECRET
      }
    };
    
    fs.writeFileSync('test-results.json', JSON.stringify(reportData, null, 2));
    console.log('\nDetailed results saved to: test-results.json');
    
  } catch (error) {
    console.error('Test execution failed:', error.message);
  }
}

// Execute tests
runComprehensiveTest();