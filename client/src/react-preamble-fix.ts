// React Preamble Fix for Vite Plugin Detection
// This ensures proper React fast refresh and plugin compatibility

import * as React from 'react';

// Ensure React is available globally for proper hook context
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

export default React;