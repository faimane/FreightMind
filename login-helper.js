/**
 * Simple helper script to test logging in to the LogiTrack system
 */

async function loginAdmin() {
  try {
    console.log("Attempting to login as admin...");
    
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      }),
      credentials: 'include' // Important for cookies
    });
    
    if (response.ok) {
      const userData = await response.json();
      console.log("Login successful!", userData);
      return userData;
    } else {
      const errorData = await response.json();
      console.error("Login failed:", errorData);
      return null;
    }
  } catch (error) {
    console.error("Login error:", error);
    return null;
  }
}

async function checkLoginStatus() {
  try {
    const response = await fetch('/api/user', {
      method: 'GET',
      credentials: 'include' // Important for cookies
    });
    
    if (response.ok) {
      const userData = await response.json();
      console.log("Currently logged in as:", userData);
      return userData;
    } else {
      console.log("Not logged in");
      return null;
    }
  } catch (error) {
    console.error("Error checking login status:", error);
    return null;
  }
}

// To use in browser console:
// 1. Copy this entire file
// 2. Paste in browser console
// 3. Run loginAdmin() to login
// 4. Run checkLoginStatus() to verify login

console.log("Login helper loaded. Use loginAdmin() to login as admin user.");