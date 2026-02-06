import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadGoogleMaps } from '@/lib/loadGoogleMaps';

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
  const inputRef = useRef<HTMLInputElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const initializeComponent = async () => {
      try {
        const g = await loadGoogleMaps();
        setIsLoaded(true);

        if (g?.maps?.places?.Autocomplete && inputRef.current) {
          const ac = new g.maps.places.Autocomplete(inputRef.current, {
            types: types,
            fields: ["place_id", "formatted_address", "geometry", "name", "address_components"]
          });
          autocompleteRef.current = ac;

          ac.addListener("place_changed", () => {
            const place = ac.getPlace();
            if (place?.formatted_address) {
              setInputValue(place.formatted_address);
              onChange(place.formatted_address, place);
            }
          });
        }
      } catch (error) {
        console.warn('Error loading Google Maps:', error);
        setIsLoaded(true);
      }
    };

    initializeComponent();

    return () => {
      if (autocompleteRef.current && window.google?.maps?.event) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, []);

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
        <Input
          ref={inputRef}
          id={id}
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          className={className}
          required={required}
        />
        
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>
    </div>
  );
}
