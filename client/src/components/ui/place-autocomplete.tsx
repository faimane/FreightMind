import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useGoogleMapsApi } from "@/hooks/use-google-maps";
import { Loader2 } from "lucide-react";

interface PlaceAutocompleteProps {
  value: string;
  onChange: (value: string, placeData?: google.maps.places.PlaceResult) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

export function PlaceAutocomplete({
  value,
  onChange,
  placeholder = "Enter an address",
  className,
  disabled = false,
  required = false,
}: PlaceAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const { isLoaded, loadError } = useGoogleMapsApi(['places']);
  const [inputValue, setInputValue] = useState(value || "");

  // Initialize autocomplete when Google Maps API is loaded
  useEffect(() => {
    if (!isLoaded || !inputRef.current) return;

    // Create the autocomplete instance
    autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, {
      // These options improve performance and relevance
      types: ['geocode', 'establishment'],
      fields: ['address_components', 'formatted_address', 'geometry', 'name', 'place_id'],
    });

    // Handle place selection
    const listener = autocompleteRef.current.addListener('place_changed', () => {
      if (!autocompleteRef.current) return;
      
      const place = autocompleteRef.current.getPlace();
      
      if (place && place.formatted_address) {
        setInputValue(place.formatted_address);
        onChange(place.formatted_address, place);
      }
    });

    // Cleanup
    return () => {
      if (google.maps.event && listener) {
        google.maps.event.removeListener(listener);
      }
    };
  }, [isLoaded, onChange]);

  // Keep the input value in sync with the external value
  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value);
    }
  }, [value]);

  // Handle manual input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    // Only update parent component when user has stopped typing
    // or we'll trigger too many re-renders
    if (!newValue) {
      onChange(newValue, undefined);
    }
  };

  // When user blurs the input, finalize the value
  const handleBlur = () => {
    onChange(inputValue, undefined);
  };

  if (loadError) {
    console.error("Error loading Google Maps API:", loadError);
    // Fallback to regular input
    return (
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value, undefined)}
        placeholder={placeholder}
        className={className}
        disabled={disabled}
        required={required}
      />
    );
  }

  useEffect(() => {
    // Fix z-index issues with the Google Places autocomplete dropdown
    // Google renders this outside the component as a direct child of body
    // We need to ensure the PAC container is properly styled
    if (isLoaded) {
      // Add custom styling for the PAC container for proper z-index
      const styleElement = document.createElement('style');
      styleElement.innerHTML = `
        .pac-container {
          z-index: 10000 !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
          border-radius: 0.375rem !important;
          margin-top: 4px !important;
          font-family: inherit !important;
        }
        .pac-item {
          padding: 8px 12px !important;
          cursor: pointer !important;
        }
        .pac-item:hover {
          background-color: rgba(0, 0, 0, 0.05) !important;
        }
      `;
      document.head.appendChild(styleElement);
      
      return () => {
        document.head.removeChild(styleElement);
      };
    }
  }, [isLoaded]);

  return (
    <div className="relative" style={{ zIndex: 10 }}>
      <Input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={cn(className)}
        disabled={disabled || !isLoaded}
        required={required}
        style={{ position: "relative" }}
      />
      {!isLoaded && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}
    </div>
  );
}