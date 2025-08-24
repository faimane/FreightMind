import React, { useEffect, useRef, useState } from 'react';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

// Declare the Google Maps Places API
declare global {
  interface Window {
    google: typeof google;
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
  const inputRef = useRef<HTMLInputElement>(null);
  const placeAutocompleteRef = useRef<HTMLElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeAutocomplete = async () => {
      try {
        console.log('🚀 Loading Google Maps for AddressAutocomplete...');
        const google = await loadGoogleMaps();
        
        if (!google || !google.maps || !google.maps.places) {
          console.error('❌ Google Maps API or Places library not available');
          setIsLoaded(true);
          return;
        }

        // Wait for PlaceAutocompleteElement to be available
        let attempts = 0;
        const maxAttempts = 50;
        
        const checkPlaceElement = () => {
          attempts++;
          if (google.maps.places.PlaceAutocompleteElement) {
            // Use the modern PlaceAutocompleteElement
            const placeAutocomplete = new google.maps.places.PlaceAutocompleteElement({
              types: ['geocode'],
            });
            
            placeAutocomplete.addEventListener('gmp-placeselect', (event) => {
              const place = (event as any).place;
              if (place && place.formattedAddress) {
                console.log('✅ Place selected:', place.formattedAddress);
                setInputValue(place.formattedAddress);
                onChange(place.formattedAddress);
              }
            });
            
            // Replace the input with the PlaceAutocompleteElement
            if (inputRef.current && inputRef.current.parentNode) {
              // Set attributes properly for PlaceAutocompleteElement
              placeAutocomplete.setAttribute('placeholder', placeholder || "Enter address...");
              placeAutocomplete.setAttribute('class', `w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white ${className}`);
              placeAutocomplete.setAttribute('id', id || 'address-autocomplete');
              if (required) {
                placeAutocomplete.setAttribute('required', 'true');
              }
              inputRef.current.parentNode.replaceChild(placeAutocomplete, inputRef.current);
              placeAutocompleteRef.current = placeAutocomplete;
            }
            
            console.log('✅ Google PlaceAutocompleteElement initialized successfully');
            setIsLoaded(true);
          } else if (attempts < maxAttempts) {
            setTimeout(checkPlaceElement, 100);
          } else {
            console.warn('⚠️ PlaceAutocompleteElement not available, using fallback');
            setIsLoaded(true);
          }
        };

        checkPlaceElement();
      } catch (error) {
        console.error('❌ Error initializing place autocomplete:', error);
        setIsLoaded(true);
      }
    };

    // Add a small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      initializeAutocomplete();
    }, 200);

    // Cleanup
    return () => {
      clearTimeout(timer);
    };
  }, [onChange, placeholder, className]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
  };

  const handleInputFocus = () => {
    // Single click should work immediately
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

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
        <input
          ref={inputRef}
          id={id}
          type="text"
          placeholder={placeholder || "Enter address..."}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onClick={handleInputFocus}
          className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white ${className}`}
          required={required}
          autoComplete="address-line1"
        />
        
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>
      
      {/* Status indicator */}
      <div className="text-xs text-green-600 mt-1">
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {isLoaded ? 'Google Places Autocomplete Active' : 'Loading Google Places...'}
        </span>
      </div>
    </div>
  );
}