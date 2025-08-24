let mapsPromise: Promise<typeof google | null> | null = null;

export function loadGoogleMaps(): Promise<typeof google | null> {
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise((resolve) => {
    const isBrowser = typeof window !== "undefined";
    if (!isBrowser) return resolve(null);

    const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!MAPS_KEY) {
      console.warn("[Maps] Missing VITE_GOOGLE_MAPS_API_KEY - Google Maps features will use fallback");
      return resolve(null);
    }

    if ((window as any).google?.maps?.places) return resolve((window as any).google);

    const existing = document.getElementById("gmaps-sdk") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).google), { once: true });
      existing.addEventListener("error", () => {
        console.warn("[Maps] Google Maps script failed to load, using fallback");
        resolve(null);
      }, { once: true });
      return;
    }

    // Load Extended Component Library for PlaceAutocompleteElement
    const extendedScript = document.createElement("script");
    extendedScript.type = "module";
    extendedScript.src = "https://unpkg.com/@googlemaps/extended-component-library@0.6";
    extendedScript.onload = () => {
      console.log('[Maps] Extended Component Library loaded successfully');
    };
    extendedScript.onerror = () => {
      console.warn('[Maps] Failed to load Extended Component Library');
    };
    document.head.appendChild(extendedScript);

    const s = document.createElement("script");
    s.id = "gmaps-sdk";
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&libraries=places,marker&loading=async&callback=initGoogleMaps&v=weekly`;

    // Add global callback for Google Maps initialization
    (window as any).initGoogleMaps = () => {
      if ((window as any).google?.maps?.places) {
        console.log("[Maps] Google Maps API with Places library loaded successfully");
        resolve((window as any).google);
      } else {
        console.warn("[Maps] Google Maps API or Places library failed to initialize");
        resolve(null);
      }
    };

    s.onload = () => {
      // Fallback if callback doesn't fire
      setTimeout(() => {
        if ((window as any).google?.maps?.places) {
          resolve((window as any).google);
        } else {
          console.warn("[Maps] Google Maps API with Places library timeout");
          resolve(null);
        }
      }, 5000);
    };

    s.onerror = () => {
      console.warn("[Maps] Failed to load Google Maps script, using fallback");
      resolve(null);
    };

    document.head.appendChild(s);
  });
  return mapsPromise;
}