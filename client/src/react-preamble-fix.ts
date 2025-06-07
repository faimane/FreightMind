// React Preamble Fix for Vite Plugin Detection
// This ensures proper React fast refresh and plugin compatibility

// Ensure React global is available for JSX transformation
import React from 'react';

// Make React available globally for the Vite plugin
if (typeof window !== 'undefined') {
  (window as any).React = React;
}

// React Fast Refresh compatibility
declare global {
  var __vite_plugin_react_preamble_installed__: boolean;
}

// Mark preamble as installed to prevent detection errors
if (typeof globalThis !== 'undefined') {
  globalThis.__vite_plugin_react_preamble_installed__ = true;
}

export {};