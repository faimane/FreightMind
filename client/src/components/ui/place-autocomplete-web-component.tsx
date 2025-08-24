import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

// Declare the new Google Maps Web Components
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

interface PlaceAutocompleteWebComponentProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string, details?: any) => void;
  className?: string;
  required?: boolean;
  types?: string[];
  language?: string;
}

export function PlaceAutocompleteWebComponent({
  id,
  label,
  placeholder = "Enter address...",
  value,
  onChange,
  className = '',
  required = false,
  types = ['geocode'],
  language
}: PlaceAutocompleteWebComponentProps) {
  const webComponentRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [useWebComponent, setUseWebComponent] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync inputValue with external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeComponent = async () => {
      try {
        console.log('🚀 Loading Google Maps with Extended Components...');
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
            console.warn('⚠️ Web Component not available, falling back to regular input');
            setUseWebComponent(false);
          }
          setIsLoaded(true);
        };

        checkWebComponent();
      } catch (error) {
        console.warn('Error loading Google Maps:', error);
        setIsLoaded(true);
        setUseWebComponent(false);
      }
    };

    const setupWebComponent = () => {
      if (!webComponentRef.current) return;

      const handlePlaceChange = (event: CustomEvent) => {
        console.log('🎯 Place changed:', event.detail);
        const place = event.detail.place;
        if (place?.formatted_address) {
          setInputValue(place.formatted_address);
          onChange(place.formatted_address, place);
        }
      };

      // Listen for the place change event
      webComponentRef.current.addEventListener('gmpx-placechange', handlePlaceChange);
      
      // Cleanup function
      return () => {
        webComponentRef.current?.removeEventListener('gmpx-placechange', handlePlaceChange);
      };
    };

    initializeComponent();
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
            ref={webComponentRef}
            placeholder={placeholder}
            types={types.join(',')}
            language={language || navigator.language}
            className={cn(
              "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white",
              className
            )}
          />
        ) : (
          <Input
            id={id}
            type="text"
            placeholder={placeholder}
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
      <div className="text-xs text-gray-500">
        {useWebComponent ? (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-green-500" />
            Google Places AutoComplete (Enhanced)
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