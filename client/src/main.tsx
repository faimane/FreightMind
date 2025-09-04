import './react-preamble-fix'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './FreightMindApp.tsx'
import './index.css'
import './i18n'

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.warn('Unhandled promise rejection caught:', event.reason);
  // Prevent the error from appearing in console
  event.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)