/**
 * Simple helper functions to test authentication in the browser console
 */

async function login() {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "admin",
        password: "admin123"
      }),
      credentials: "include"
    });
    
    if (!response.ok) {
      console.error(`Login failed: ${response.status}`);
      try {
        const error = await response.json();
        console.error("Error details:", error);
      } catch (e) {
        console.error("Raw response:", await response.text());
      }
      return false;
    }
    
    const userData = await response.json();
    console.log("Login successful:", userData);
    return true;
    
  } catch (error) {
    console.error("Error:", error);
    return false;
  }
}

async function checkAuth() {
  try {
    console.log("Checking authentication status...");
    
    const response = await fetch("/api/user", {
      credentials: "include",
      headers: {
        "Cache-Control": "no-cache",
        "Pragma": "no-cache"
      },
      cache: "no-store"
    });

    console.log(`Auth check response status: ${response.status}`);

    if (response.ok) {
      const userData = await response.json();
      console.log("User authenticated:", userData);
      return userData;
    } else {
      console.log("User not authenticated");
      return null;
    }
  } catch (error) {
    console.error("Error checking auth:", error);
    return null;
  }
}

async function logout() {
  try {
    const response = await fetch("/api/logout", {
      method: "POST",
      credentials: "include"
    });
    
    if (!response.ok) {
      console.error(`Logout failed: ${response.status}`);
      return false;
    }
    
    console.log("Logout successful");
    return true;
    
  } catch (error) {
    console.error("Error:", error);
    return false;
  }
}

// Auth status checker with console styling
async function checkAuthStatus() {
  console.group("%c Authentication Status Check", "color: blue; font-weight: bold; font-size: 14px");
  
  try {
    const user = await checkAuth();
    
    if (user) {
      console.log("%c ✅ Authenticated", "color: green; font-weight: bold");
      console.log("User details:", user);
    } else {
      console.log("%c ❌ Not authenticated", "color: red; font-weight: bold");
      console.log("No valid session found");
    }
    
    // Check cookies
    console.log("%c 🍪 Cookies", "color: purple; font-weight: bold");
    console.table(document.cookie.split(';').map(c => {
      const [name, ...valueParts] = c.trim().split('=');
      const value = valueParts.join('=');
      return { name, value: value ? (value.length > 20 ? value.substring(0, 20) + '...' : value) : '[empty]' };
    }));
    
    // Check local storage
    console.log("%c 💾 localStorage", "color: orange; font-weight: bold");
    const authItems = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.includes('auth') || key.includes('redirect') || key.includes('login')) {
        authItems[key] = localStorage.getItem(key);
      }
    }
    console.table(authItems);
    
  } catch (error) {
    console.error("Error in status check:", error);
  }
  
  console.groupEnd();
}

// Auth workflow helper
async function runAuthWorkflow() {
  console.group("%c Auth Workflow Test", "color: blue; font-weight: bold; font-size: 14px");
  
  // Step 1: Check initial status
  console.log("%c Step 1: Checking initial status", "color: #0066cc");
  await checkAuthStatus();
  
  // Step 2: Attempt login  
  console.log("%c Step 2: Attempting login", "color: #0066cc");
  const loginSuccess = await login();
  
  if (loginSuccess) {
    console.log("%c ✅ Login successful", "color: green; font-weight: bold");
  } else {
    console.log("%c ❌ Login failed", "color: red; font-weight: bold");
  }
  
  // Step 3: Check status after login
  console.log("%c Step 3: Checking status after login", "color: #0066cc");
  await checkAuthStatus();
  
  // Step 4: Attempt logout
  console.log("%c Step 4: Attempting logout", "color: #0066cc");
  const logoutSuccess = await logout();
  
  if (logoutSuccess) {
    console.log("%c ✅ Logout successful", "color: green; font-weight: bold");
  } else {
    console.log("%c ❌ Logout failed", "color: red; font-weight: bold");
  }
  
  // Step 5: Final status check
  console.log("%c Step 5: Final status check", "color: #0066cc");
  await checkAuthStatus();
  
  console.groupEnd();
}

// Display auth helper instructions
console.log(`
%c Authentication Debug Helpers %c

Available functions:
- %clogin()%c: Attempt to login as admin
- %ccheckAuth()%c: Check if currently authenticated
- %clogout()%c: Logout the current user
- %ccheckAuthStatus()%c: Detailed authentication status report
- %crunAuthWorkflow()%c: Run full authentication workflow test

Example: 
await runAuthWorkflow()
`,
"background: #4a90e2; color: white; font-size: 16px; font-weight: bold; padding: 4px 8px; border-radius: 4px;",
"",
"color: #0066cc; font-weight: bold", "",
"color: #0066cc; font-weight: bold", "",
"color: #0066cc; font-weight: bold", "",
"color: #0066cc; font-weight: bold", "",
"color: #0066cc; font-weight: bold", "");

// Expose functions to the global scope
window.login = login;
window.checkAuth = checkAuth;
window.logout = logout;
window.checkAuthStatus = checkAuthStatus;
window.runAuthWorkflow = runAuthWorkflow;