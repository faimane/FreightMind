const { execSync } = require('child_process');
const fs = require('fs');

// Clean install process
console.log('Forcing clean dependency installation...');

// Remove existing installations
if (fs.existsSync('node_modules')) {
  fs.rmSync('node_modules', { recursive: true, force: true });
}
if (fs.existsSync('package-lock.json')) {
  fs.unlinkSync('package-lock.json');
}

// Install with force flags
try {
  execSync('npm install --force --legacy-peer-deps', { stdio: 'inherit' });
  console.log('Dependencies installed successfully');
} catch (error) {
  console.error('Installation failed:', error.message);
}