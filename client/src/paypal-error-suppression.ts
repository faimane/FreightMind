// PayPal error suppression script
// This suppresses PayPal SDK errors that break the UI overlay

// Override console.error for PayPal-related errors  
const originalError = console.error;
console.error = function(...args) {
  const message = args.join(' ');
  if (message.includes('PayPal') || message.includes('paypal') || message.includes('web-sdk')) {
    console.warn('PayPal error suppressed:', ...args);
    return;
  }
  originalError.apply(console, args);
};

// Catch any PayPal-related DOM errors
document.addEventListener('error', (event) => {
  if (event.target && 'src' in event.target) {
    const src = (event.target as any).src;
    if (src?.includes('paypal') || src?.includes('web-sdk')) {
      console.warn('PayPal script loading error suppressed:', src);
      event.preventDefault();
      event.stopPropagation();
      return false;
    }
  }
}, true);

export {};