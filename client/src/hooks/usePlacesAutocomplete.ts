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

      const placesLib: any = g.maps.places;

      if (placesLib?.Autocomplete) {
        const ac = new placesLib.Autocomplete(input, {
          fields: ["place_id", "formatted_address", "geometry", "name"]
        });
        if (placeholder) input.placeholder = placeholder;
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
