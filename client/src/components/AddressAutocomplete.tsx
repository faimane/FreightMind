import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin } from 'lucide-react';
import { loadGoogleMapsAPI } from '@/lib/googleMaps';

interface AddressAutocompleteProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  required?: boolean;
}

export function AddressAutocomplete({
  id,
  label,
  placeholder,
  value,
  onChange,
  className = '',
  required = false
}: AddressAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeAutocomplete = async () => {
      try {
        await loadGoogleMapsAPI();
        
        if (!inputRef.current || !window.google?.maps?.places) {
          return;
        }

        // Create autocomplete instance - using current working API
        // Note: Google Places API is functional but showing deprecation warnings
        // The new PlaceAutocompleteElement is not yet widely supported
        autocompleteRef.current = new window.google.maps.places.Autocomplete(
          inputRef.current,
          {
            types: ['geocode'],
            fields: ['formatted_address', 'geometry', 'name', 'place_id']
          }
        );

        // Handle place selection - only call parent onChange for complete addresses
        autocompleteRef.current?.addListener('place_changed', () => {
          const place = autocompleteRef.current?.getPlace();
          if (place?.formatted_address) {
            setInputValue(place.formatted_address);
            onChange(place.formatted_address);
          }
        });

        setIsLoaded(true);
      } catch (error) {
        console.error('Failed to initialize Google Maps autocomplete:', error);
      }
    };

    initializeAutocomplete();

    return () => {
      if (autocompleteRef.current) {
        window.google?.maps?.event?.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, [onChange]);

  return (
    <div className="space-y-2">
      {label && (
        <Label htmlFor={id} className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gray-500" />
          {label}
          {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          type="text"
          placeholder={placeholder || "Enter address..."}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            // Only call parent onChange when user stops typing (debounced)
            // This prevents incomplete addresses from triggering API calls
          }}
          onBlur={() => {
            // If user typed manually without selecting from autocomplete,
            // only pass complete-looking addresses (has comma separator)
            if (inputValue !== value && inputValue.includes(',')) {
              onChange(inputValue);
            }
          }}
          className={`${className} ${!isLoaded ? 'bg-gray-50' : ''}`}
          autoComplete="off"
        />
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
      {!isLoaded && (
        <p className="text-xs text-gray-500">Loading address suggestions...</p>
      )}
    </div>
  );
}