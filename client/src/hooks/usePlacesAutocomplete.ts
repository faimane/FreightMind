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

      // New API: PlaceAutocompleteElement
      if (placesLib?.PlaceAutocompleteElement) {
        const el = new placesLib.PlaceAutocompleteElement();
        if (placeholder) el.placeholder = placeholder;
        // Replace the input with the element, preserving layout/name.
        input.replaceWith(el);
        el.addEventListener("place_changed", () => {
          try {
            const place = el.getPlace?.();
            onPlace(place);
          } catch (e) {
            console.error("[Places] place_changed handler error", e);
          }
        });
        cleanup = () => {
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