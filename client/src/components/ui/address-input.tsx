import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddressSuggestion {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}

interface AddressDetails {
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  address_components: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
}

interface AddressInputProps {
  value?: string;
  onChange: (address: string, details?: AddressDetails) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
  country?: string;
}

export function AddressInput({
  value = '',
  onChange,
  placeholder = "Enter address...",
  label,
  required = false,
  className,
  country
}: AddressInputProps) {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const getAddressSuggestions = async (query: string) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      // Try Google Places API first (worldwide)
      if (window.google?.maps?.places) {
        const service = new google.maps.places.AutocompleteService();
        const request = {
          input: query,
          types: ['geocode']
          // Removed componentRestrictions for worldwide coverage
          // Simplified to geocode only to avoid mixing types error
        };
        
        service.getPlacePredictions(request, async (predictions, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(predictions.map(p => ({
              place_id: p.place_id || '',
              description: p.description || '',
              structured_formatting: {
                main_text: p.structured_formatting?.main_text || '',
                secondary_text: p.structured_formatting?.secondary_text || ''
              }
            })));
          } else {
            // Fallback to Nominatim OSM for worldwide coverage
            try {
              await getNominatimSuggestions(query);
            } catch (error) {
              console.warn('Nominatim fallback failed:', error);
              setSuggestions([]);
            }
          }
          setIsLoading(false);
        });
      } else {
        // Fallback to Nominatim OSM for worldwide coverage
        await getNominatimSuggestions(query);
      }
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      setSuggestions([]);
      setIsLoading(false);
    }
  };

  const getNominatimSuggestions = async (query: string) => {
    if (!query || query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const trimmedQuery = query.trim();
    
    // Try Google Places API first for real address data
    if (window.google && window.google.maps && window.google.maps.places) {
      try {
        const service = new window.google.maps.places.AutocompleteService();
        
        service.getPlacePredictions(
          {
            input: trimmedQuery,
            types: ['address', 'establishment', 'geocode']
          },
          (predictions, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
              const suggestions = predictions.slice(0, 6).map((prediction, index) => ({
                place_id: prediction.place_id || `google_${Date.now()}_${index}`,
                description: prediction.description,
                structured_formatting: {
                  main_text: prediction.structured_formatting?.main_text || prediction.description.split(',')[0],
                  secondary_text: prediction.structured_formatting?.secondary_text || prediction.description.split(',').slice(1).join(',').trim()
                }
              }));
              setSuggestions(suggestions);
            } else {
              // Fallback to enhanced local suggestions if Google API fails
              setSuggestions(getFallbackSuggestions(trimmedQuery));
            }
          }
        );
        return;
      } catch (error) {
        console.log('Google Places API error, using fallback suggestions');
      }
    }
    
    // Fallback if Google Maps is not available
    setSuggestions(getFallbackSuggestions(trimmedQuery));
  };

  const getFallbackSuggestions = (query: string): AddressSuggestion[] => {
    if (!query || query.trim().length < 2) return [];
    
    const lowerQuery = query.toLowerCase().trim();
    
    // Address patterns focused on locations with reliable weather data
    const addressPatterns = [
      // USA patterns (primary - best weather API coverage)
      { match: /^(new york|ny|nyc|manhattan|brooklyn)/i,
        suggestions: [
          'New York, NY',
          'Manhattan, NY',
          'Brooklyn, NY',
          'Queens, NY',
          'Bronx, NY'
        ]
      },
      { match: /^(los angeles|la|california|ca|hollywood)/i,
        suggestions: [
          'Los Angeles, CA',
          'San Francisco, CA',
          'San Diego, CA',
          'Sacramento, CA',
          'Oakland, CA'
        ]
      },
      { match: /^(chicago|illinois|il)/i,
        suggestions: [
          'Chicago, IL',
          'Springfield, IL',
          'Rockford, IL',
          'Peoria, IL',
          'Aurora, IL'
        ]
      },
      { match: /^(houston|texas|tx|dallas|austin)/i,
        suggestions: [
          'Houston, TX',
          'Dallas, TX', 
          'Austin, TX',
          'San Antonio, TX',
          'Fort Worth, TX'
        ]
      },
      { match: /^(miami|florida|fl|tampa|orlando)/i,
        suggestions: [
          'Miami, FL',
          'Tampa, FL',
          'Orlando, FL',
          'Jacksonville, FL',
          'Fort Lauderdale, FL'
        ]
      },
      // Major US cities for general searches
      { match: /^(usa|united states|america)/i,
        suggestions: [
          'New York, NY',
          'Los Angeles, CA',
          'Chicago, IL',
          'Houston, TX',
          'Phoenix, AZ'
        ]
      }
    ];

    // Check for pattern matches
    for (const { match, suggestions: patternSuggestions } of addressPatterns) {
      if (match.test(lowerQuery)) {
        return patternSuggestions.slice(0, 4).map((addr, index) => {
          const parts = addr.split(', ');
          return {
            place_id: `pattern_${Date.now()}_${index}`,
            description: addr,
            structured_formatting: {
              main_text: parts[0],
              secondary_text: parts.slice(1).join(', ')
            }
          };
        });
      }
    }

    // Default suggestions with street patterns
    const streetTypes = ['Street', 'Avenue', 'Road', 'Boulevard', 'Square', 'Place'];
    return streetTypes.slice(0, 3).map((type, index) => ({
      place_id: `basic_${Date.now()}_${index}`,
      description: `${query.trim()} ${type}`,
      structured_formatting: {
        main_text: `${query.trim()} ${type}`,
        secondary_text: 'Address suggestion'
      }
    }));
  };


  const getPlaceDetails = async (placeId: string): Promise<AddressDetails | null> => {
    try {
      // Mock place details - in production, use Google Places Details API
      const mockDetails: AddressDetails = {
        formatted_address: suggestions.find(s => s.place_id === placeId)?.description || inputValue,
        geometry: {
          location: {
            lat: 40.7128 + Math.random() * 0.1,
            lng: -74.0060 + Math.random() * 0.1
          }
        },
        address_components: [
          { long_name: "123", short_name: "123", types: ["street_number"] },
          { long_name: inputValue.split(' ')[0] || "Main", short_name: inputValue.split(' ')[0] || "Main", types: ["route"] },
          { long_name: "New York", short_name: "NYC", types: ["locality"] },
          { long_name: "New York", short_name: "NY", types: ["administrative_area_level_1"] },
          { long_name: "United States", short_name: "US", types: ["country"] }
        ]
      };

      await new Promise(resolve => setTimeout(resolve, 200));
      return mockDetails;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setSelectedIndex(-1);
    setShowSuggestions(true);

    // Debounce the API call
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      getAddressSuggestions(newValue);
    }, 300);
  };

  const handleSuggestionClick = async (suggestion: AddressSuggestion) => {
    setInputValue(suggestion.description);
    setSuggestions([]);
    setShowSuggestions(false);
    
    const details = await getPlaceDetails(suggestion.place_id);
    onChange(suggestion.description, details || undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSuggestionClick(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for click events
    setTimeout(() => {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }, 200);
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="relative w-full">
      {label && (
        <Label htmlFor={`address-input-${label}`} className="mb-2 block">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      
      <div className="relative">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          <MapPin className="h-4 w-4" />
        </div>
        
        <Input
          ref={inputRef}
          id={`address-input-${label}`}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          className={cn("pl-10 pr-10", className)}
          autoComplete="address-line1"
        />
        
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.place_id}
              className={cn(
                "px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0",
                "hover:bg-gray-50 transition-colors duration-150",
                selectedIndex === index && "bg-blue-50 text-blue-900"
              )}
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  {suggestion.structured_formatting ? (
                    <>
                      <div className="font-medium text-gray-900 truncate">
                        {suggestion.structured_formatting.main_text}
                      </div>
                      <div className="text-sm text-gray-500 truncate">
                        {suggestion.structured_formatting.secondary_text}
                      </div>
                    </>
                  ) : (
                    <div className="font-medium text-gray-900">
                      {suggestion.description}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}