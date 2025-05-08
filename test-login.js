// Simple script to test login functionality directly against the server
import fetch from 'node-fetch';
import { CookieJar } from 'tough-cookie';
import fetchCookie from 'fetch-cookie';

async function testLogin() {
  console.log("Testing login flow...");
  
  try {
    // Get the base URL for the API
    const baseUrl = 'http://localhost:5000';
    console.log("Using base URL:", baseUrl);
    
    const jar = new CookieJar();
    const fetchWithCookies = fetchCookie(fetch, jar);
    
    // Step 1: Attempt to fetch current user (should be 401 if not logged in)
    const checkUserResponse = await fetchWithCookies(`${baseUrl}/api/user`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
      }
    });
    
    console.log("Current user status:", checkUserResponse.status);
    
    if (checkUserResponse.ok) {
      const userData = await checkUserResponse.json();
      console.log("Already logged in as:", userData);
      return;
    }
    
    // Step 2: Attempt to log in with test credentials
    const loginResponse = await fetchWithCookies(`${baseUrl}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
      },
      body: JSON.stringify({
        username: "admin",
        password: "admin123"
      })
    });
    
    console.log("Login response status:", loginResponse.status);
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log("Login successful:", loginData);
      
      // Step 3: Check if user is now logged in
      const verifyResponse = await fetchWithCookies(`${baseUrl}/api/user`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache"
        }
      });
      
      console.log("Verification status:", verifyResponse.status);
      
      if (verifyResponse.ok) {
        const verifyData = await verifyResponse.json();
        console.log("Verified user:", verifyData);
        console.log("Authentication flow successful!");
      } else {
        console.error("Verification failed despite successful login!");
        const errorText = await verifyResponse.text();
        console.error("Error:", errorText);
      }
    } else {
      console.error("Login failed!");
      const errorText = await loginResponse.text();
      console.error("Error:", errorText);
    }
  } catch (error) {
    console.error("Test failed with error:", error);
  }
}

// Run the test
testLogin();