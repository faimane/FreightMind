let mapsPromise: Promise<typeof google | null> | null = null;

export function loadGoogleMaps(): Promise<typeof google | null> {
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise((resolve) => {
    const isBrowser = typeof window !== "undefined";
    if (!isBrowser) return resolve(null);
    const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!MAPS_KEY) { console.error("[Maps] Missing VITE_GOOGLE_MAPS_API_KEY"); return resolve(null); }
    if ((window as any).google?.maps) return resolve((window as any).google);
    const existing = document.getElementById("gmaps-sdk") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).google), { once: true });
      existing.addEventListener("error", () => resolve(null), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.id = "gmaps-sdk";
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY)}&libraries=places&loading=async`;
    s.onload = () => resolve((window as any).google);
    s.onerror = () => { console.error("[Maps] Failed to load"); resolve(null); };
    document.head.appendChild(s);
  });
  return mapsPromise;
}