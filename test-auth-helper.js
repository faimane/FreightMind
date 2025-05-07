// Simple utility to help test authentication directly
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Check if there are arguments
const args = process.argv.slice(2);
const command = args[0];

if (!command) {
  console.log(`
Authentication Helper for LogiTrack

Commands:
  login    - Log in using admin credentials
  check    - Check current authentication status
  logout   - Log out the current user
  help     - Show this help message

Example:
  node test-auth-helper.js login
  `);
  process.exit(0);
}

async function login() {
  try {
    console.log('Attempting to log in as admin...');
    
    const curl = `curl -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"username":"admin","password":"admin123"}' \
      -c cookies.txt`;
    
    const output = execSync(curl).toString();
    console.log('Login response:', output);
    console.log('Cookies saved to cookies.txt');
    
    // Now check if we're authenticated
    checkAuth();
  } catch (error) {
    console.error('Login failed:', error.message);
  }
}

async function checkAuth() {
  try {
    console.log('Checking authentication status...');
    
    const curl = `curl -X GET http://localhost:5000/api/auth/session \
      -b cookies.txt`;
    
    const output = execSync(curl).toString();
    console.log('Authentication status:', output);
  } catch (error) {
    console.error('Auth check failed:', error.message);
  }
}

async function logout() {
  try {
    console.log('Logging out...');
    
    const curl = `curl -X POST http://localhost:5000/api/auth/logout \
      -b cookies.txt`;
    
    const output = execSync(curl).toString();
    console.log('Logout response:', output);
    
    // Delete cookies file
    if (fs.existsSync('cookies.txt')) {
      fs.unlinkSync('cookies.txt');
      console.log('Cookies file deleted');
    }
  } catch (error) {
    console.error('Logout failed:', error.message);
  }
}

// Execute the requested command
switch (command.toLowerCase()) {
  case 'login':
    login();
    break;
  case 'check':
    checkAuth();
    break;
  case 'logout':
    logout();
    break;
  case 'help':
    console.log(`
Authentication Helper for LogiTrack

Commands:
  login    - Log in using admin credentials
  check    - Check current authentication status
  logout   - Log out the current user
  help     - Show this help message

Example:
  node test-auth-helper.js login
    `);
    break;
  default:
    console.error(`Unknown command: ${command}`);
    console.log('Use "node test-auth-helper.js help" to see available commands');
}