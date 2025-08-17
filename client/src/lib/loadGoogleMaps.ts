let mapsPromise: Promise<typeof google | null> | null = null;

export function loadGoogleMaps(): Promise<typeof google | null> {
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve) => {
    const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
    if (!isBrowser) return resolve(null);

    const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!KEY) {
      console.error("[Maps] Missing VITE_GOOGLE_MAPS_API_KEY at build time. Skipping Maps initialization.");
      return resolve(null);
    }

    // If already loaded
    if ((window as any).google?.maps) return resolve((window as any).google);

    // Avoid duplicate script
    const existing = document.getElementById("gmaps-sdk") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).google), { once: true });
      existing.addEventListener("error", () => resolve(null), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "gmaps-sdk";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&libraries=places&loading=async`;
    script.addEventListener("load", () => resolve((window as any).google));
    script.addEventListener("error", () => {
      console.error("[Maps] Failed to load Google Maps JS.");
      resolve(null);
    });
    document.head.appendChild(script);
  });

  return mapsPromise;
}