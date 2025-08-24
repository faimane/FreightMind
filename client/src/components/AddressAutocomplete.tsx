import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

interface AddressAutocompleteProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  required?: boolean;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'gmp-place-autocomplete': any;
    }
  }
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
  const elementRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [useGoogleMaps, setUseGoogleMaps] = useState(true);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializePlaceAutocomplete = async () => {
      if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
        setUseGoogleMaps(false);
        setIsLoaded(true);
        return;
      }

      try {
        await loadGoogleMaps();
        
        if (!window.google?.maps?.places) {
          throw new Error('Google Maps Places API not available');
        }

        // Use the new PlaceAutocompleteElement
        if (elementRef.current) {
          // Set up the place autocomplete element
          elementRef.current.addEventListener('gmp-placeselect', (event: any) => {
            const place = event.detail.place;
            if (place?.formattedAddress) {
              setInputValue(place.formattedAddress);
              onChange(place.formattedAddress);
            }
          });

          setIsLoaded(true);
        }
      } catch (error) {
        setUseGoogleMaps(false);
        setIsLoaded(true);
      }
    };

    initializePlaceAutocomplete();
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
        {isLoaded && useGoogleMaps && window.google?.maps?.places ? (
          <gmp-place-autocomplete
            ref={elementRef}
            style={{
              width: '100%',
              height: '40px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '14px',
              fontFamily: 'inherit'
            }}
            placeholder={placeholder || "Enter address..."}
            value={inputValue}
          />
        ) : (
          <Input
            id={id}
            type="text"
            placeholder={placeholder || "Enter address..."}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
            }}
            onBlur={() => {
              if (inputValue !== value) {
                onChange(inputValue);
              }
            }}
            className={className}
            required={required}
          />
        )}
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
      {!useGoogleMaps && (
        <p className="text-xs text-gray-500">
          Manual address entry (Google Maps API not configured)
        </p>
      )}
    </div>
  );
}