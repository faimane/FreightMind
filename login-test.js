// Test script to login and test authentication
const fetch = require('node-fetch');

async function login() {
  try {
    // Try to login with admin credentials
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

    if (response.ok) {
      const userData = await response.json();
      console.log('Login successful!');
      console.log('User data:', userData);
      
      // Try to get the session info
      const sessionResponse = await fetch('http://localhost:5000/api/auth/session', {
        credentials: 'include',
        headers: {
          Cookie: response.headers.get('set-cookie'),
        },
      });
      
      if (sessionResponse.ok) {
        const sessionData = await sessionResponse.json();
        console.log('Session check successful!');
        console.log('Session data:', sessionData);
      } else {
        console.error('Session check failed:', sessionResponse.status);
        console.error(await sessionResponse.text());
      }
    } else {
      console.error('Login failed:', response.status);
      const errorText = await response.text();
      try {
        const errorData = JSON.parse(errorText);
        console.error('Error details:', errorData);
      } catch (e) {
        console.error('Error response:', errorText);
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

login();