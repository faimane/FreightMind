import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

// Declare the new Google Maps Web Component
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
  const [useWebComponent, setUseWebComponent] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeAutocomplete = async () => {
      try {
        console.log('🚀 Loading Google Maps for AddressAutocomplete...');
        await loadGoogleMaps();
        
        // Wait for the Extended Component Library to be available
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait time
        
        const checkWebComponent = () => {
          attempts++;
          if (customElements.get('gmpx-place-autocomplete')) {
            console.log('✅ gmpx-place-autocomplete Web Component is available');
            setUseWebComponent(true);
            setupWebComponent();
          } else if (attempts < maxAttempts) {
            setTimeout(checkWebComponent, 100);
          } else {
            console.warn('⚠️ Web Component not available, using fallback input');
            setUseWebComponent(false);
          }
          setIsLoaded(true);
        };

        checkWebComponent();
      } catch (error) {
        console.warn('Error initializing place autocomplete:', error);
        setIsLoaded(true);
        setUseWebComponent(false);
      }
    };

    const setupWebComponent = () => {
      if (!placeAutocompleteRef.current) return;

      const handlePlaceChange = (event: CustomEvent) => {
        console.log('🎯 Place changed in AddressAutocomplete:', event.detail);
        const place = event.detail.place;
        if (place?.formatted_address) {
          setInputValue(place.formatted_address);
          onChange(place.formatted_address);
        }
      };

      // Listen for the place change event
      placeAutocompleteRef.current.addEventListener('gmpx-placechange', handlePlaceChange);
      
      // Cleanup function
      return () => {
        placeAutocompleteRef.current?.removeEventListener('gmpx-placechange', handlePlaceChange);
      };
    };

    initializeAutocomplete();
  }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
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
        {useWebComponent && isLoaded ? (
          <gmpx-place-autocomplete
            ref={placeAutocompleteRef}
            placeholder={placeholder || "Enter address..."}
            types="geocode"
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white ${className}`}
          />
        ) : (
          <Input
            id={id}
            type="text"
            placeholder={placeholder || "Enter address..."}
            value={inputValue}
            onChange={handleInputChange}
            className={className}
            required={required}
          />
        )}
        
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>
      
      {/* Status indicator */}
      <div className="text-xs text-gray-500 mt-1">
        {useWebComponent ? (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-green-500" />
            Google Places AutoComplete Active
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-gray-400" />
            Basic Address Input
          </span>
        )}
      </div>
    </div>
  );
}