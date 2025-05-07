// Test script to login and test authentication
import fetch from 'node-fetch';

async function login() {
  try {
    // Try to login with admin credentials
    console.log('Attempting to login with admin credentials...');
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123',
      }),
    });

    console.log(`Login response status: ${response.status}`);
    
    if (response.ok) {
      const userData = await response.json();
      console.log('Login successful!');
      console.log('User data:', userData);
      
      // Get cookies from response
      const cookies = response.headers.get('set-cookie');
      console.log('Cookies:', cookies);
      
      // Try to get the session info
      const sessionResponse = await fetch('http://localhost:5000/api/auth/session', {
        headers: {
          Cookie: cookies,
        },
      });
      
      console.log(`Session check status: ${sessionResponse.status}`);
      
      if (sessionResponse.ok) {
        const sessionData = await sessionResponse.json();
        console.log('Session check successful!');
        console.log('Session data:', sessionData);
      } else {
        console.error('Session check failed:', await sessionResponse.text());
      }
    } else {
      console.error('Login failed. Status:', response.status);
      console.error('Error details:', await response.text());
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

login();