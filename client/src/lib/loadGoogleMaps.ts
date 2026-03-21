let mapsPromise: Promise<typeof google | null> | null = null;

declare global {
  interface Window {
    __googleMapsCallback?: () => void;
  }
}

export function loadGoogleMaps(): Promise<typeof google | null> {
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return resolve(null);

    const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!MAPS_KEY) {
      console.warn('[Maps] Missing VITE_GOOGLE_MAPS_API_KEY — Google Maps features will use fallback');
      return resolve(null);
    }

    // Already fully loaded (including Places)
    if ((window as any).google?.maps?.places) {
      return resolve((window as any).google);
    }

    // Script already injected — wait for callback/places to become available
    if (document.querySelector('script[src*="maps.googleapis.com"]')) {
      const interval = setInterval(() => {
        if ((window as any).google?.maps?.places) {
          clearInterval(interval);
          resolve((window as any).google);
        }
      }, 100);
      setTimeout(() => {
        clearInterval(interval);
        if ((window as any).google?.maps?.places) {
          resolve((window as any).google);
        } else {
          console.warn('[Maps] Places library did not load in time');
          // Resolve with whatever we have rather than reject, so fallback works
          resolve((window as any).google || null);
        }
      }, 10000);
      return;
    }

    // Fresh load
    window.__googleMapsCallback = () => {
      const g = (window as any).google;
      if (g?.maps?.places) {
        resolve(g);
      } else {
        console.warn('[Maps] Google Maps loaded but Places library is missing');
        resolve(g || null);
      }
    };

    const script = document.createElement('script');
    script.id = 'gmaps-sdk';
    script.async = true;
    script.defer = true;
    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(MAPS_KEY)}` +
      `&libraries=places,marker` +
      `&loading=async` +
      `&callback=__googleMapsCallback` +
      `&v=weekly`;

    script.onerror = (e) => {
      console.error('[Maps] Failed to load Google Maps script:', e);
      mapsPromise = null; // Allow retry
      resolve(null);
    };

    document.head.appendChild(script);
  });

  return mapsPromise;
}
