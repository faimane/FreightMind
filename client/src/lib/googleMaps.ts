// Google Maps API loader utility

let isLoaded = false;
let isLoading = false;
const callbacks: (() => void)[] = [];

export function loadGoogleMapsAPI(): Promise<void> {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (isLoaded && window.google?.maps?.places) {
      resolve();
      return;
    }

    // Add to callback queue if currently loading
    if (isLoading) {
      callbacks.push(() => resolve());
      return;
    }

    // Start loading
    isLoading = true;

    const script = document.createElement('script');
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places`;
    
    script.onload = () => {
      isLoaded = true;
      isLoading = false;
      
      // Execute all pending callbacks
      callbacks.forEach(callback => callback());
      callbacks.length = 0;
      
      resolve();
    };

    script.onerror = (error) => {
      isLoading = false;
      console.error('Failed to load Google Maps API:', error);
      reject(new Error('Failed to load Google Maps API'));
    };

    document.head.appendChild(script);
  });
}

export function isGoogleMapsLoaded(): boolean {
  return isLoaded && !!window.google?.maps?.places;
}