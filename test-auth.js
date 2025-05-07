/**
 * Simple test script to verify authentication and permissions
 */
import axios from 'axios';
import { Cookie } from 'tough-cookie';
import { CookieJar } from 'axios-cookiejar-support';
import FormData from 'form-data';
import fs from 'fs';

// Create a cookie jar for the session
const jar = new CookieJar();

// Create an axios instance that uses cookies
const client = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true,
  jar
});

// Test users with different roles
const users = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'sarah', password: 'password123', role: 'warehouse_staff' },
  { username: 'michael', password: 'password123', role: 'user' }
];

async function runTests() {
  console.log('====== Authentication Tests ======');
  
  try {
    // 1. Test authentication endpoints
    console.log('\nTesting session endpoint without login:');
    try {
      const sessionResp = await client.get('/api/auth/session');
      console.log('✓ Session check succeeded (unexpected!)');
    } catch (error) {
      console.log(`✓ Expected error: ${error.response?.status} ${error.response?.data?.message || error.message}`);
    }
    
    // 2. Test login with each user
    for (const user of users) {
      console.log(`\nTesting login for ${user.username} (${user.role}):`);
      
      // Attempt login
      try {
        const loginResp = await client.post('/api/auth/login', {
          username: user.username,
          password: user.password
        });
        console.log(`✓ Login succeeded: ${loginResp.status}`);
        console.log('User data:', loginResp.data);
        
        // Check cookies
        const cookies = jar.getCookiesSync('http://localhost:5000');
        console.log(`✓ Session cookies: ${cookies.length > 0 ? 'present' : 'missing'}`);
        if (cookies.length > 0) {
          cookies.forEach(cookie => {
            console.log(`  - ${cookie.key}: (expires: ${cookie.expires ? new Date(cookie.expires).toISOString() : 'session'})`);
          });
        }
        
        // Check session
        const sessionResp = await client.get('/api/auth/session');
        console.log(`✓ Session check: ${sessionResp.status}`);
        console.log('Session data:', sessionResp.data);
        
        // Test protected endpoints based on role
        console.log('\nTesting role-based access:');
        
        // Warehouses endpoint (available to admin and warehouse_staff)
        try {
          const warehousesResp = await client.get('/api/warehouses');
          if (['admin', 'warehouse_staff'].includes(user.role)) {
            console.log(`✓ Warehouses access granted (${warehousesResp.status}): Expected for ${user.role}`);
          } else {
            console.log(`✗ Warehouses access granted (${warehousesResp.status}): Unexpected for ${user.role}`);
          }
        } catch (error) {
          if (['admin', 'warehouse_staff'].includes(user.role)) {
            console.log(`✗ Warehouses access denied (${error.response?.status}): Unexpected for ${user.role}`);
          } else {
            console.log(`✓ Warehouses access denied (${error.response?.status}): Expected for ${user.role}`);
          }
        }
        
        // Test logout
        const logoutResp = await client.post('/api/auth/logout');
        console.log(`\n✓ Logout: ${logoutResp.status} ${logoutResp.data?.message || ''}`);
        
        // Verify session is gone
        try {
          const sessionAfterLogout = await client.get('/api/auth/session');
          console.log('✗ Session still active after logout (unexpected!)');
        } catch (error) {
          console.log(`✓ Session invalidated: ${error.response?.status} ${error.response?.data?.message || ''}`);
        }
      } catch (error) {
        console.log(`✗ Login failed: ${error.response?.status} ${error.response?.data?.message || error.message}`);
      }
    }
    
  } catch (error) {
    console.error('Test error:', error.message);
  }
}

runTests();