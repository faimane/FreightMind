import './react-preamble-fix'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './FreightMindApp.tsx'
import './index.css'
import './i18n'
import './paypal-error-suppression'
import { BUILD_INFO } from "./buildInfo";
import { getStoredTheme, applyTheme } from './lib/theme';

// Apply theme BEFORE React renders to prevent flash of wrong theme
applyTheme(getStoredTheme());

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

// Service worker management
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    // Register in production only, scoped to /driver to avoid interfering with the main app
    window.addEventListener('load', () => {
      try {
        navigator.serviceWorker.register('/sw.js', { scope: '/driver' }).catch((e) => {
          console.warn('SW registration failed:', e);
        });
      } catch (e) {
        console.warn('SW registration error:', e);
      }
    });
  } else {
    // In development: unregister any previously installed service workers
    // so they don't interfere with Vite's HMR module loading
    try {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((reg) => reg.unregister());
      }).catch(() => {});
    } catch (e) {
      // ignore
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)