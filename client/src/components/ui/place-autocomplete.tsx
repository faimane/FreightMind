import { useState, useEffect, useRef, useCallback } from "react";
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
        // Use the new AutocompleteSuggestion API
        const request = {
          input,
          includeQueryPredictions: true,
        };

        const { suggestions: predictions } = await google.maps.places.AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
        
        const predictionResults = predictions || [];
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

  // Debounce the fetchSuggestions function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isFocused && inputValue.length >= 3) {
        fetchSuggestions(inputValue);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [inputValue, fetchSuggestions, isFocused]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isShowingSuggestions) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prevIndex) => 
        prevIndex < suggestions.length - 1 ? prevIndex + 1 : prevIndex
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSuggestionClick(suggestions[selectedIndex]);
    } else if (e.key === "Escape") {
      setIsShowingSuggestions(false);
    }
  };

  // Handle selection of a suggestion
  const handleSuggestionClick = (suggestion: string) => {
    // First update the input value and trigger the onChange
    setInputValue(suggestion);
    onChange(suggestion);
    
    // Make sure the value persists in the DOM immediately
    if (inputRef.current) {
      inputRef.current.value = suggestion;
    }
    
    // Immediately hide suggestions
    setIsShowingSuggestions(false);
    setSelectedIndex(-1);
    setIsFocused(false); // Make sure focus state is also reset
    
    // Get place details if needed
    if (isLoaded && google?.maps?.places && inputRef.current) {
      try {
        const placesService = new google.maps.places.PlacesService(
          document.createElement('div')
        );
        
        placesService.findPlaceFromQuery({
          query: suggestion,
          fields: ['formatted_address', 'geometry', 'name', 'place_id'],
        }, (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results && results.length > 0) {
            // Update again with the full place result
            onChange(suggestion, results[0]);
          }
        });
      } catch (error) {
        console.error("Error getting place details:", error);
      }
    }
    
    // Schedule blur after a tiny delay to ensure value is committed
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.blur();
      }
    }, 50);
  };

  // Handle focus events
  const handleFocus = () => {
    setIsFocused(true);
    if (inputValue.length >= 3) {
      setIsShowingSuggestions(true);
    }
  };

  // Handle blur events
  const handleBlur = (e: React.FocusEvent) => {
    // Check if the related target is within our component or suggestions list
    if (
      suggestionsRef.current && 
      e.relatedTarget && 
      (suggestionsRef.current.contains(e.relatedTarget as Node) || 
       inputRef.current?.contains(e.relatedTarget as Node))
    ) {
      return; // Don't hide suggestions if focusing within component
    }
    
    // Use a timeout to allow for click events on suggestions to complete
    setTimeout(() => {
      setIsFocused(false);
      setIsShowingSuggestions(false);
      onChange(inputValue);
    }, 150);
  };

  // Handle manual input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    if (newValue.length >= 3) {
      setIsShowingSuggestions(true);
    } else {
      setIsShowingSuggestions(false);
    }
    
    if (!newValue) {
      onChange(newValue, undefined);
    }
  };

  // Apply global styles for Google's PAC container
  useEffect(() => {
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
          display: none !important;
        }
      `;
      document.head.appendChild(styleElement);
      
      return () => {
        document.head.removeChild(styleElement);
      };
    }
  }, [isLoaded]);

  // Keep input value in sync with external value
  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value);
    }
  }, [value]);

  // Fallback if Google Maps API fails to load
  if (loadError) {
    console.error("Error loading Google Maps API:", loadError);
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

  return (
    <div className="relative" style={{ zIndex: 100 }}>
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
        style={{ position: "relative" }}
        data-testid="place-autocomplete-input"
      />
      
      {!isLoaded && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}
      
      {/* Custom suggestions dropdown */}
      {isShowingSuggestions && suggestions.length > 0 && (
        <div 
          ref={suggestionsRef}
          className="absolute z-50 mt-1 w-full bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 max-h-60 overflow-auto"
          style={{ zIndex: 9999 }}
        >
          <ul className="py-1" role="listbox">
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                role="option"
                aria-selected={selectedIndex === index}
                className={cn(
                  "px-3 py-2 cursor-pointer text-sm",
                  selectedIndex === index
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted/50"
                )}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent input blur before click
                  handleSuggestionClick(suggestion);
                }}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// Export the component
export { PlaceAutocomplete };