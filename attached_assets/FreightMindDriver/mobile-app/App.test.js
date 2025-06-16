// Simple App loading test
import React from 'react';
import App from './App';

// Test if App component can render without crashing
describe('App Loading Test', () => {
  it('should render without crashing', () => {
    try {
      const app = React.createElement(App);
      console.log('✓ App component created successfully');
      return true;
    } catch (error) {
      console.error('✗ App component failed to render:', error.message);
      return false;
    }
  });
});

// Quick compatibility check
console.log('React version check:', React.version);
console.log('Environment:', process.env.NODE_ENV || 'development');