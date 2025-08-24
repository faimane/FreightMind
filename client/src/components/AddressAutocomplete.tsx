import React, { useEffect, useRef, useState } from 'react';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

// Declare the Google Maps Web Component and Places API
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'gmpx-place-autocomplete': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          placeholder?: string;
          types?: string;
          'component-restrictions'?: string;
          language?: string;
        },
        HTMLElement
      >;
    }
  }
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
        console.log('🚀 Loading Google Maps for AddressAutocomplete...');
        const google = await loadGoogleMaps();
        
        if (!google || !google.maps || !google.maps.places) {
          console.error('❌ Google Maps API or Places library not available');
          setIsLoaded(true);
          return;
        }

        if (!inputRef.current) {
          console.error('❌ Input ref not available');
          setIsLoaded(true);
          return;
        }

        // Create Google Places Autocomplete
        autocompleteRef.current = new google.maps.places.Autocomplete(
          inputRef.current,
          {
            types: ['geocode'],
            fields: ['formatted_address', 'geometry', 'place_id', 'name']
          }
        );

        // Listen for place selection
        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current?.getPlace();
          if (place && place.formatted_address) {
            console.log('✅ Place selected:', place.formatted_address);
            setInputValue(place.formatted_address);
            onChange(place.formatted_address);
          } else {
            console.warn('⚠️ Place selected but no formatted address');
          }
        });

        console.log('✅ Google Places Autocomplete initialized successfully');
        setIsLoaded(true);
      } catch (error) {
        console.error('❌ Error initializing place autocomplete:', error);
        setIsLoaded(true);
      }
    };

    // Add a small delay to ensure input ref is ready
    const timer = setTimeout(() => {
      initializeAutocomplete();
    }, 100);

    // Cleanup
    return () => {
      clearTimeout(timer);
      if (autocompleteRef.current && window.google?.maps?.event) {
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    // Only call onChange if user is manually typing (not from autocomplete selection)
    if (document.activeElement === e.target) {
      onChange(newValue);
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