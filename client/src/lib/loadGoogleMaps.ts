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
      if ((window as any).google?.maps?.places) {
        return resolve((window as any).google);
      }
      if ((window as any).google?.maps) {
        console.warn("[Maps] Google Maps loaded but Places library missing - retrying");
        const waitForPlaces = setInterval(() => {
          if ((window as any).google?.maps?.places) {
            clearInterval(waitForPlaces);
            resolve((window as any).google);
          }
        }, 100);
        setTimeout(() => {
          clearInterval(waitForPlaces);
          console.warn("[Maps] Places library did not load in time");
          resolve((window as any).google?.maps ? (window as any).google : null);
        }, 5000);
        return;
      }
      existing.addEventListener("load", () => {
        const g = (window as any).google;
        if (g?.maps?.places) {
          resolve(g);
        } else {
          console.warn("[Maps] Script loaded but google.maps.places not available");
          resolve(g || null);
        }
      }, { once: true });
      existing.addEventListener("error", (e) => {
        console.error("[Maps] Google Maps script failed to load:", e);
        resolve(null);
      }, { once: true });
      return;
    }

    (window as any).initGoogleMaps = () => {
      const g = (window as any).google;
      if (g?.maps) {
        console.log("[Maps] Google Maps API loaded successfully, places:", !!g.maps.places);
        resolve(g);
      } else {
        console.warn("[Maps] Google Maps API failed to initialize");
        resolve(null);
      }
    };

    const s = document.createElement("script");
    s.id = "gmaps-sdk";
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&libraries=places,marker&callback=initGoogleMaps&v=weekly&loading=async`;

    s.onerror = (e) => {
      console.error("[Maps] Failed to load Google Maps script:", e);
      mapsPromise = null;
      resolve(null);
    };

    document.head.appendChild(s);
  });
  return mapsPromise;
}