/**
 * Simple test script to verify authentication and permissions
 */

import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

const BASE_URL = 'http://localhost:5000';

// Test users
const adminUser = { username: 'admin', password: 'admin123' };
const staffUser = { username: 'sarah', password: 'password123' };
const regularUser = { username: 'michael', password: 'password123' };

// Create a cookie jar for maintained sessions
const jar = new CookieJar();

// Axios instance with cookie jar support
const api = wrapper(axios.create({
  baseURL: BASE_URL,
  jar,
  withCredentials: true,
}));

async function runTests() {
  try {
    console.log('===== Testing Authentication =====');
    
    // Test admin login
    console.log('\n--- Admin Login ---');
    const adminLoginResponse = await api.post('/api/auth/login', adminUser);
    console.log('Admin login successful:', adminLoginResponse.data);
    
    // Test session endpoint
    console.log('\n--- Session Check ---');
    const sessionResponse = await api.get('/api/auth/session');
    console.log('Session info:', sessionResponse.data);
    
    // Test accessing users endpoint (admin only)
    console.log('\n--- Admin-only Endpoint ---');
    const usersResponse = await api.get('/api/users');
    console.log('Users endpoint accessible, found', usersResponse.data.length, 'users');
    
    // Test logout
    console.log('\n--- Logout ---');
    const logoutResponse = await api.post('/api/auth/logout');
    console.log('Logout response:', logoutResponse.data);
    
    try {
      const afterLogoutSession = await api.get('/api/auth/session');
      console.log('After logout session (should not reach here):', afterLogoutSession.data);
    } catch (error) {
      console.log('Session after logout is correctly unauthorized');
    }
    
    // Test warehouse staff login
    console.log('\n--- Staff Login ---');
    const staffLoginResponse = await api.post('/api/auth/login', staffUser);
    console.log('Staff login successful:', staffLoginResponse.data);
    
    // Test accessing warehouses (warehouse staff can access)
    console.log('\n--- Staff Access Warehouses ---');
    const staffWarehousesResponse = await api.get('/api/warehouses');
    console.log('Staff can access warehouses, found', staffWarehousesResponse.data.length, 'warehouses');
    
    // Test accessing admin-only endpoint
    console.log('\n--- Staff Access Admin Endpoint ---');
    try {
      const staffUsersResponse = await api.get('/api/users');
      console.log('Staff accessed admin endpoint (should not reach here):', staffUsersResponse.data);
    } catch (error) {
      console.log('Staff correctly forbidden from admin endpoint');
    }
    
    // Logout staff user
    await api.post('/api/auth/logout');
    
    // Test regular user login
    console.log('\n--- Regular User Login ---');
    const regularLoginResponse = await api.post('/api/auth/login', regularUser);
    console.log('Regular user login successful:', regularLoginResponse.data);
    
    // Test accessing warehouses (should be filtered by related shipments)
    console.log('\n--- Regular User Access Warehouses ---');
    const regularWarehousesResponse = await api.get('/api/warehouses');
    console.log('Regular user can access warehouses, found', regularWarehousesResponse.data.length, 'warehouses');
    
    // Logout regular user
    await api.post('/api/auth/logout');
    
    console.log('\n===== Tests Completed =====');
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

runTests();