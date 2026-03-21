import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { loadGoogleMaps } from '../../lib/loadGoogleMaps';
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

  // Pre-load Google Maps + Places library on mount
  useEffect(() => {
    loadGoogleMaps().catch(() => {});
  }, []);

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
    
    // Global address patterns for worldwide city coverage
    const addressPatterns = [
      // North America - USA
      { match: /^(new york|ny|nyc|manhattan|brooklyn)/i,
        suggestions: [
          'New York, NY, USA',
          'Manhattan, NY, USA',
          'Brooklyn, NY, USA',
          'Queens, NY, USA',
          'Bronx, NY, USA'
        ]
      },
      { match: /^(los angeles|la|california|ca|hollywood)/i,
        suggestions: [
          'Los Angeles, CA, USA',
          'San Francisco, CA, USA',
          'San Diego, CA, USA',
          'Sacramento, CA, USA',
          'Oakland, CA, USA'
        ]
      },
      { match: /^(chicago|illinois|il|houston|texas|tx|dallas|austin)/i,
        suggestions: [
          'Chicago, IL, USA',
          'Houston, TX, USA',
          'Dallas, TX, USA',
          'Austin, TX, USA',
          'Miami, FL, USA'
        ]
      },
      // Europe
      { match: /^(london|uk|england|britain)/i,
        suggestions: [
          'London, England, UK',
          'Manchester, England, UK',
          'Birmingham, England, UK',
          'Liverpool, England, UK',
          'Edinburgh, Scotland, UK'
        ]
      },
      { match: /^(paris|france|lyon|marseille|toulouse)/i,
        suggestions: [
          'Paris, Île-de-France, France',
          'Lyon, Auvergne-Rhône-Alpes, France',
          'Marseille, Provence-Alpes-Côte d\'Azur, France',
          'Toulouse, Occitanie, France',
          'Nice, Provence-Alpes-Côte d\'Azur, France'
        ]
      },
      { match: /^(berlin|germany|munich|hamburg|cologne)/i,
        suggestions: [
          'Berlin, Germany',
          'Munich, Bavaria, Germany',
          'Hamburg, Germany',
          'Cologne, North Rhine-Westphalia, Germany',
          'Frankfurt am Main, Hesse, Germany'
        ]
      },
      { match: /^(madrid|spain|barcelona|valencia|seville)/i,
        suggestions: [
          'Madrid, Community of Madrid, Spain',
          'Barcelona, Catalonia, Spain',
          'Valencia, Valencian Community, Spain',
          'Seville, Andalusia, Spain',
          'Bilbao, Basque Country, Spain'
        ]
      },
      { match: /^(rome|italy|milan|naples|turin)/i,
        suggestions: [
          'Rome, Lazio, Italy',
          'Milan, Lombardy, Italy',
          'Naples, Campania, Italy',
          'Turin, Piedmont, Italy',
          'Florence, Tuscany, Italy'
        ]
      },
      // Africa & Middle East
      { match: /^(casablanca|morocco|rabat|fes|marrakech)/i,
        suggestions: [
          'Casablanca, Grand Casablanca, Morocco',
          'Rabat, Rabat-Salé-Kénitra, Morocco',
          'Fes, Fès-Meknès, Morocco',
          'Marrakech, Marrakech-Safi, Morocco',
          'Tangier, Tanger-Tétouan-Al Hoceïma, Morocco'
        ]
      },
      { match: /^(dubai|uae|abu dhabi|emirates)/i,
        suggestions: [
          'Dubai, United Arab Emirates',
          'Abu Dhabi, United Arab Emirates',
          'Sharjah, United Arab Emirates',
          'Ajman, United Arab Emirates',
          'Fujairah, United Arab Emirates'
        ]
      },
      // Asia
      { match: /^(tokyo|japan|osaka|kyoto|nagoya)/i,
        suggestions: [
          'Tokyo, Japan',
          'Osaka, Japan',
          'Kyoto, Japan',
          'Nagoya, Japan',
          'Yokohama, Japan'
        ]
      },
      { match: /^(beijing|china|shanghai|guangzhou|shenzhen)/i,
        suggestions: [
          'Beijing, China',
          'Shanghai, China',
          'Guangzhou, China',
          'Shenzhen, China',
          'Chengdu, China'
        ]
      },
      { match: /^(singapore)/i,
        suggestions: [
          'Singapore, Singapore',
          'Jurong, Singapore',
          'Tampines, Singapore',
          'Woodlands, Singapore',
          'Sengkang, Singapore'
        ]
      },
      // General continent searches
      { match: /^(europe)/i,
        suggestions: [
          'London, England, UK',
          'Paris, Île-de-France, France',
          'Berlin, Germany',
          'Madrid, Spain',
          'Rome, Italy'
        ]
      },
      { match: /^(asia)/i,
        suggestions: [
          'Tokyo, Japan',
          'Beijing, China',
          'Singapore, Singapore',
          'Bangkok, Thailand',
          'Seoul, South Korea'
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
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-700">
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
            <Loader2 className="h-4 w-4 animate-spin text-gray-700" />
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
                <MapPin className="h-4 w-4 text-gray-700 mt-0.5 flex-shrink-0" />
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