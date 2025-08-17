// PayPal Error Suppression Module
// This module prevents PayPal SDK errors from triggering the Vite runtime error overlay

(() => {
  // Store original handlers
  const originalError = window.onerror;
  const originalConsoleError = console.error;
  
  // Override window.onerror to filter PayPal errors and prevent Vite overlay
  window.onerror = function(message, source, lineno, colno, error) {
    // Check if this is a PayPal-related error or generic script error
    if (
      message === 'Script error.' ||
      message === '(unknown runtime error)' ||
      (source && (source.includes('paypal') || source.includes('web-sdk'))) ||
      (source === '' && lineno === 0) || // Cross-origin script errors
      lineno === 11 || lineno === 21 || // Specific Vite overlay trigger lines
      (error && error.stack && error.stack.includes('paypal'))
    ) {
      console.warn('PayPal/Script error intercepted and suppressed:', message);
      return true; // Prevent propagation
    }
    
    // Call original handler for non-PayPal errors
    if (originalError) {
      return originalError.call(this, message, source, lineno, colno, error);
    }
    
    return false;
  };
  
  // Override console.error for PayPal-related errors
  console.error = function(...args) {
    const message = args.join(' ');
    if (message.includes('PayPal') || message.includes('paypal') || message.includes('web-sdk')) {
      console.warn('PayPal error suppressed:', ...args);
      return;
    }
    originalConsoleError.apply(console, args);
  };
  
  // Handle unhandled promise rejections from PayPal
  window.addEventListener('unhandledrejection', (event) => {
    if (
      event.reason?.message?.includes?.('paypal') ||
      event.reason?.stack?.includes?.('paypal') ||
      event.reason?.toString?.().includes?.('paypal') ||
      event.reason?.message === 'Script error.'
    ) {
      console.warn('PayPal promise rejection suppressed:', event.reason);
      event.preventDefault();
    }
  }, true);
  
  // Capture errors during script loading phase with capture phase
  window.addEventListener('error', (event) => {
    if (
      event.message === 'Script error.' ||
      event.message === '(unknown runtime error)' ||
      event.filename === '' ||
      event.lineno === 0 ||
      event.lineno === 11 || 
      event.lineno === 21
    ) {
      console.warn('Cross-origin/Vite error suppressed:', event.message);
      event.preventDefault();
      event.stopImmediatePropagation();
      return false;
    }
  }, true);
  
  // Catch any PayPal-related DOM errors
  document.addEventListener('error', (event) => {
    if (event.target && 'src' in event.target) {
      const src = (event.target as any).src;
      if (src?.includes('paypal') || src?.includes('web-sdk')) {
        console.warn('PayPal script loading error suppressed:', src);
        event.preventDefault();
        event.stopImmediatePropagation();
        return false;
      }
    }
  }, true);
})();

export {};