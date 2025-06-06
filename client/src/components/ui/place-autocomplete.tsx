import React, { useState, useEffect, useRef, useCallback } from "react";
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

function PlaceAutocomplete({
  value,
  onChange,
  placeholder = "Enter an address",
  className,
  disabled = false,
  required = false,
}: PlaceAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const suggestionsRef = useRef<HTMLDivElement | null>(null);
  const { isLoaded, loadError } = useGoogleMapsApi(['places']);
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isShowingSuggestions, setIsShowingSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);

  // Function to fetch place suggestions
  const fetchSuggestions = useCallback(
    async (input: string) => {
      if (!input || input.length < 3 || !isLoaded || !google?.maps?.places) {
        setSuggestions([]);
        return;
      }

      try {
        const service = new google.maps.places.AutocompleteService();
        const request = {
          input,
          types: ['geocode', 'establishment'],
        };

        const predictions = await new Promise<google.maps.places.AutocompletePrediction[]>(
          (resolve, reject) => {
            service.getPlacePredictions(request, (results, status) => {
              if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                resolve(results);
              } else {
                reject(new Error(`Places API error: ${status}`));
              }
            });
          }
        );

        const suggestionTexts = predictions.map((prediction) => prediction.description);
        setSuggestions(suggestionTexts);
        setIsShowingSuggestions(suggestionTexts.length > 0);
      } catch (error) {
        console.error("Error fetching place suggestions:", error);
        setSuggestions([]);
      }
    },
    [isLoaded]
  );

  // Debounced input change handler
  useEffect(() => {
    if (isFocused && inputValue) {
      const timeoutId = setTimeout(() => {
        fetchSuggestions(inputValue);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [inputValue, fetchSuggestions, isFocused]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isShowingSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prevIndex => 
          prevIndex < suggestions.length - 1 ? prevIndex + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prevIndex => 
          prevIndex > 0 ? prevIndex - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          setInputValue(suggestions[selectedIndex]);
          onChange(suggestions[selectedIndex]);
          setIsShowingSuggestions(false);
        }
        break;
      case 'Escape':
        setIsShowingSuggestions(false);
        setSelectedIndex(-1);
        setIsFocused(false);
        break;
    }
  }, [isShowingSuggestions, selectedIndex, suggestions, onChange]);

  // Initialize autocomplete when Google Maps is loaded
  useEffect(() => {
    if (isLoaded && inputRef.current) {
      // Additional setup can be done here if needed
    }
  }, [isLoaded]);

  // Handle suggestion click
  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInputValue(suggestion);
    onChange(suggestion);
    setIsShowingSuggestions(false);
    setSelectedIndex(-1);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [onChange]);

  // Handle input focus
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    if (inputValue && suggestions.length > 0) {
      setIsShowingSuggestions(true);
    }
  }, [inputValue, suggestions.length]);

  // Handle input blur (with delay to allow suggestion clicks)
  const handleBlur = useCallback(() => {
    setTimeout(() => {
      if (!suggestionsRef.current?.contains(document.activeElement) && 
          !inputRef.current?.contains(document.activeElement)) {
        setIsFocused(false);
        setIsShowingSuggestions(false);
        onChange(inputValue);
      }
    }, 150);
  }, [inputValue, onChange]);

  // Handle input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setSelectedIndex(-1);
    if (newValue.length >= 3) {
      setIsShowingSuggestions(true);
    } else {
      setIsShowingSuggestions(false);
    }
  }, []);

  // Sync with external value changes
  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value || "");
    }
  }, [value, inputValue]);

  if (loadError) {
    return <div className="text-red-500">Error loading Google Maps: {loadError.message}</div>;
  }

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(className)}
        disabled={disabled || !isLoaded}
        required={required}
      />
      
      {!isLoaded && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      )}

      {isShowingSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={cn(
                "px-4 py-2 cursor-pointer hover:bg-gray-100",
                selectedIndex === index && "bg-gray-100"
              )}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PlaceAutocomplete;