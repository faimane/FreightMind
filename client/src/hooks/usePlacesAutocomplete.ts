import { useEffect } from "react";
import { loadGoogleMaps } from "../lib/loadGoogleMaps";

type Options = {
  input: HTMLInputElement | null;
  onPlace: (place: any) => void;
  placeholder?: string;
};

export function usePlacesAutocomplete({ input, onPlace, placeholder }: Options) {
  useEffect(() => {
    let cleanup: (() => void) | null = null;

    (async () => {
      if (!input) return;
      const g = await loadGoogleMaps();
      if (!g?.maps) return;

      // Prefer the new Element for new projects; keep legacy if available.
      const placesLib: any = g.maps.places;

      // New API: PlaceAutocompleteElement with updated event handling
      if (placesLib?.PlaceAutocompleteElement) {
        const el = new placesLib.PlaceAutocompleteElement();
        if (placeholder) el.placeholder = placeholder;
        // Replace the input with the element, preserving layout/name.
        input.replaceWith(el);
        
        // Use the new gmpx-place-autocomplete:placechange event
        const handlePlaceChange = (event: any) => {
          try {
            const place = event.target?.place || event.detail?.place || el.getPlace?.();
            onPlace(place);
          } catch (e) {
            console.error("[Places] gmpx-place-autocomplete:placechange handler error", e);
          }
        };
        
        el.addEventListener("gmpx-place-autocomplete:placechange", handlePlaceChange);
        
        cleanup = () => {
          el.removeEventListener("gmpx-place-autocomplete:placechange", handlePlaceChange);
          el.replaceWith(input);
        };
        return;
      }

      // Legacy widget fallback: Autocomplete
      if (placesLib?.Autocomplete) {
        const ac = new placesLib.Autocomplete(input, { fields: ["place_id", "formatted_address", "geometry", "name"] });
        const listener = ac.addListener("place_changed", () => {
          const place = ac.getPlace();
          onPlace(place);
        });
        cleanup = () => {
          g.maps.event.removeListener(listener);
        };
      }
    })();

    return () => {
      if (cleanup) cleanup();
    };
  }, [input, onPlace, placeholder]);
}