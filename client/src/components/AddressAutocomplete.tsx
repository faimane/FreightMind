import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

// Declare the new Google Maps Web Component
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'gmpx-place-autocomplete': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          value?: string;
          placeholder?: string;
          'for-map'?: string;
          types?: string;
        },
        HTMLElement
      >;
    }
  }
}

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
  const placeAutocompleteRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeAutocomplete = async () => {
      try {
        await loadGoogleMaps();
        
        if (!window.google?.maps?.places) {
          setIsLoaded(true);
          return;
        }

        // Use the new PlaceAutocompleteElement if available
        if (placeAutocompleteRef.current && window.google?.maps?.places?.PlaceAutocompleteElement) {
          // Handle place selection with new gmpx-place-autocomplete:placechange event
          const handlePlaceChange = (event: any) => {
            const place = event.target?.place || event.detail?.place;
            if (place?.formatted_address) {
              setInputValue(place.formatted_address);
              onChange(place.formatted_address);
            }
          };

          placeAutocompleteRef.current.addEventListener('gmpx-place-autocomplete:placechange', handlePlaceChange);
          
          // Cleanup function
          return () => {
            placeAutocompleteRef.current?.removeEventListener('gmpx-place-autocomplete:placechange', handlePlaceChange);
          };
        }

        setIsLoaded(true);
      } catch (error) {
        console.warn('Error initializing place autocomplete:', error);
        setIsLoaded(true);
      }
    };

    initializeAutocomplete();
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
        {/* Use new Google Maps PlaceAutocompleteElement Web Component */}
        <gmpx-place-autocomplete
          ref={placeAutocompleteRef}
          placeholder={placeholder || "Enter address..."}
          value={inputValue}
          types="geocode"
          className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
        />
        
        {/* Fallback to regular input if Web Component not supported */}
        <noscript>
          <Input
            id={id}
            type="text"
            placeholder={placeholder || "Enter address..."}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              onChange(e.target.value);
            }}
            className={className}
            required={required}
          />
        </noscript>
        
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}