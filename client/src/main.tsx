import './react-preamble-fix'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './FreightMindApp.tsx'
import './index.css'
import './i18n'
import './paypal-error-suppression'
import { BUILD_INFO } from "./buildInfo";

// Attach build info for debugging (no UI change)
(window as any).__FREIGHTMIND_BUILD__ = BUILD_INFO;

// Global error handler to suppress PayPal script errors and prevent Vite overlay
window.addEventListener('error', (event) => {
  // Suppress PayPal SDK script errors that break the UI
  if (event.message === 'Script error.' || 
      event.filename?.includes('paypal') || 
      event.filename?.includes('web-sdk') ||
      event.filename === '' ||
      event.lineno === 0 ||
      event.lineno === 11 || 
      event.lineno === 21) {
    console.warn('Script error suppressed (likely PayPal SDK):', event.message);
    event.preventDefault();
    event.stopPropagation();
    return false;
  }
}, true);

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.warn('Unhandled promise rejection caught:', event.reason);
  // Suppress PayPal-related rejections
  if (event.reason?.message?.includes?.('paypal') || 
      event.reason?.stack?.includes?.('paypal')) {
    console.warn('PayPal promise rejection suppressed');
  }
  // Prevent the error from appearing in console
  event.preventDefault();
});

// Register service worker for PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)