let mapsPromise: Promise<typeof google | null> | null = null;

export function loadGoogleMaps(): Promise<typeof google | null> {
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve) => {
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

    // Script already injected — poll until Places is ready
    if (document.querySelector('script[src*="maps.googleapis.com"]')) {
      const interval = setInterval(() => {
        if ((window as any).google?.maps?.places) {
          clearInterval(interval);
          resolve((window as any).google);
        }
      }, 100);
      setTimeout(() => {
        clearInterval(interval);
        console.warn('[Maps] Places library did not load in time');
        resolve((window as any).google || null);
      }, 10000);
      return;
    }

    // Fresh load — use onload, no callback or loading=async params
    const script = document.createElement('script');
    script.id = 'gmaps-sdk';
    script.async = true;
    script.defer = true;
    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(MAPS_KEY)}` +
      `&libraries=places`;

    script.onload = () => {
      const g = (window as any).google;
      if (g?.maps?.places) {
        resolve(g);
      } else {
        console.warn('[Maps] Google Maps loaded but Places library is missing');
        resolve(g || null);
      }
    };

    script.onerror = () => {
      console.error('[Maps] Failed to load Google Maps script');
      mapsPromise = null; // Allow retry on next call
      resolve(null);
    };

    document.head.appendChild(script);
  });

  return mapsPromise;
}
