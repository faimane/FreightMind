import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import FreightMindApp from './FreightMindApp';
import './index.css';

// Initialize the application
const container = document.getElementById('root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(<FreightMindApp />);
}