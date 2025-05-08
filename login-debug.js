/**
 * Quick login tool for testing the admin dashboard map
 */

async function loginAdmin() {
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
      throw new Error(`Login failed: ${response.status}`);
    }
    
    const userData = await response.json();
    console.log("Login successful:", userData);
    
    // Check authentication status
    const checkResponse = await fetch("/api/user", {
      credentials: "include"
    });
    
    if (!checkResponse.ok) {
      throw new Error(`Auth check failed: ${checkResponse.status}`);
    }
    
    const authData = await checkResponse.json();
    console.log("Auth check successful:", authData);
    
    window.location.href = "/";
    
  } catch (error) {
    console.error("Error:", error);
  }
}

// Create login button
document.body.innerHTML = `
<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: Arial;">
  <h1>Login Debug Tool</h1>
  <button id="loginButton" style="padding: 10px 20px; margin-top: 20px; cursor: pointer;">Login as Admin</button>
  <div id="status" style="margin-top: 20px;"></div>
</div>
`;

// Add event listener
document.getElementById("loginButton").addEventListener("click", async () => {
  document.getElementById("status").textContent = "Logging in...";
  await loginAdmin();
});