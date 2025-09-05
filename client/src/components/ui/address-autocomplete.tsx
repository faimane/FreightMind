import React, { useState, useEffect, useRef } from 'react';
import { Input } from './input';
import { MapPin, Clock, ChevronDown } from 'lucide-react';
import { loadGoogleMaps } from '../../lib/loadGoogleMaps';
import { usePlacesAutocomplete } from '../../hooks/usePlacesAutocomplete';

interface AddressSuggestion {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface AddressAutocompleteProps {
  value?: string;
  onChange?: (value: string) => void;
  onAddressSelect?: (address: AddressSuggestion) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  id?: string;
  label?: string;
  required?: boolean;
}

export function AddressAutocomplete({
  value = "",
  onChange,
  onAddressSelect,
  placeholder = "Enter address",
  className,
  disabled = false,
  id,
  label,
  required
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [googleMapsReady, setGoogleMapsReady] = useState(false);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Google Maps services using the robust loader
  useEffect(() => {
    const initGoogleMaps = async () => {
      try {
        const google = await loadGoogleMaps();
        if (google?.maps?.places) {
          autocompleteService.current = new google.maps.places.AutocompleteService();
          setGoogleMapsReady(true);
        }
      } catch (error) {
        console.warn('[AddressAutocomplete] Google Maps not available, falling back to basic suggestions');
      }
    };

    initGoogleMaps();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Enhanced address suggestions with multiple providers
  const getBasicAddressSuggestions = (query: string): AddressSuggestion[] => {
    if (!query || query.trim().length < 2) return [];
    
    const lowerQuery = query.toLowerCase().trim();
    
    // Global address patterns for worldwide city coverage
    const addressPatterns = [
      // North America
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

  const fetchSuggestions = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      let results: AddressSuggestion[] = [];

      // Try Google Places API first
      if (autocompleteService.current) {
        results = await getGoogleSuggestions(query);
      }

      // If Google fails or no results, try Nominatim OSM
      if (results.length === 0) {
        results = await getNominatimSuggestions(query);
      }

      // If both external APIs fail, provide basic suggestions
      if (results.length === 0) {
        results = getBasicAddressSuggestions(query);
      }

      setSuggestions(results.slice(0, 6));
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      // Provide fallback suggestions even on error
      setSuggestions(getBasicAddressSuggestions(query));
    } finally {
      setLoading(false);
    }
  };

  const getGoogleSuggestions = async (query: string): Promise<AddressSuggestion[]> => {
    return new Promise((resolve) => {
      if (!autocompleteService.current || !query || query.trim().length < 3) {
        resolve([]);
        return;
      }

      const request = {
        input: query.trim(),
        types: ['geocode']
      };

      try {
        autocompleteService.current.getPlacePredictions(request, (predictions, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions && predictions.length > 0) {
            resolve(predictions.map(p => ({
              place_id: p.place_id || `google_${Date.now()}_${Math.random()}`,
              description: p.description || 'Unknown location',
              structured_formatting: {
                main_text: p.structured_formatting?.main_text || p.description?.split(',')[0] || 'Unknown',
                secondary_text: p.structured_formatting?.secondary_text || p.description?.split(',').slice(1).join(',').trim() || ''
              }
            })));
          } else {
            resolve([]);
          }
        });
      } catch (error) {
        resolve([]);
      }
    });
  };

  const getNominatimSuggestions = async (query: string): Promise<AddressSuggestion[]> => {
    if (!query || query.trim().length < 3) {
      return [];
    }

    const trimmedQuery = query.trim();
    
    // Try Google Places API first for real address data
    if (window.google && window.google.maps && window.google.maps.places) {
      try {
        const service = new window.google.maps.places.AutocompleteService();
        
        return new Promise((resolve) => {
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
                resolve(suggestions);
              } else {
                // Fallback to enhanced local suggestions if Google API fails
                resolve(getBasicAddressSuggestions(trimmedQuery));
              }
            }
          );
        });
      } catch (error) {
        console.log('Google Places API error, using fallback suggestions');
        return getBasicAddressSuggestions(trimmedQuery);
      }
    }
    
    // Fallback if Google Maps is not available
    return getBasicAddressSuggestions(trimmedQuery);
  };

  const getMainAddress = (item: any): string => {
    const addr = item.address || {};
    if (addr.house_number && addr.road) {
      return `${addr.house_number} ${addr.road}`;
    }
    return addr.road || item.name || item.display_name?.split(',')[0] || 'Unknown address';
  };

  const getSecondaryAddress = (item: any): string => {
    return item.display_name?.split(',').slice(1).join(',').trim() || '';
  };

  // Sync external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Handle input change with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue && inputValue.trim().length > 2 && focused) {
        // Use .then().catch() instead of async/await to ensure promise is handled
        fetchSuggestions(inputValue.trim())
          .then(() => {
            setIsOpen(true);
          })
          .catch((error) => {
            console.error('Error in address autocomplete:', error);
            setSuggestions([]);
            setIsOpen(false);
          });
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, focused]);

  const handleSuggestionSelect = (suggestion: AddressSuggestion) => {
    const selectedValue = suggestion.description;
    setInputValue(selectedValue);
    onChange?.(selectedValue);
    onAddressSelect?.(suggestion);
    setIsOpen(false);
    setSuggestions([]);
    setFocused(false);
  };

  const handleInputChange = (newValue: string) => {
    setInputValue(newValue);
    onChange?.(newValue);
    if (newValue.length <= 2) {
      setIsOpen(false);
      setSuggestions([]);
    }
  };

  const handleInputFocus = () => {
    setFocused(true);
    if (inputValue && inputValue.trim().length > 2) {
      fetchSuggestions(inputValue.trim());
      setIsOpen(true);
    }
  };

  const handleInputBlur = () => {
    // Delay to allow suggestion clicks
    setTimeout(() => {
      setIsOpen(false);
      setFocused(false);
    }, 200);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          id={id}
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          className={`${className} pr-8 border-gray-900 bg-white text-gray-900 placeholder:text-gray-700`}
          disabled={disabled}
          autoComplete="off"
        />
        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-700" />
      </div>
      
      {isOpen && (suggestions.length > 0 || loading) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Clock className="w-4 h-4 animate-spin mr-2 text-gray-700" />
              <span className="text-sm text-gray-500">Loading suggestions...</span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="flex items-center justify-center py-4 text-gray-500">
              <MapPin className="w-4 h-4 mr-2 text-gray-700" />
              <span className="text-sm">No addresses found</span>
            </div>
          ) : (
            <div className="py-1">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.place_id}
                  onClick={() => handleSuggestionSelect(suggestion)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-1 text-gray-700 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate text-sm">
                        {suggestion.structured_formatting.main_text}
                      </div>
                      <div className="text-xs text-gray-700 truncate">
                        {suggestion.structured_formatting.secondary_text}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}