import React, { useState, useEffect, useRef } from 'react';
import { Input } from './input';
import { MapPin, Clock, ChevronDown } from 'lucide-react';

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
}

export function AddressAutocomplete({
  value = "",
  onChange,
  onAddressSelect,
  placeholder = "Enter address",
  className,
  disabled = false,
  id
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize Google Maps services
  useEffect(() => {
    if (window.google && window.google.maps) {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();
    }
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
    
    // Enhanced international address patterns with real locations
    const addressPatterns = [
      // Morocco patterns
      { match: /^(fes|fez|casa|casablanca|rabat|marrakech|marrakesh|agadir|tangier|tanger|morocco|maroc)/i, 
        suggestions: [
          'Casablanca, Grand Casablanca, Morocco',
          'Rabat, Rabat-Salé-Kénitra, Morocco', 
          'Fes, Fès-Meknès, Morocco',
          'Marrakech, Marrakech-Safi, Morocco',
          'Agadir, Souss-Massa, Morocco',
          'Tangier, Tanger-Tétouan-Al Hoceïma, Morocco'
        ]
      },
      // France patterns
      { match: /^(paris|lyon|marseille|toulouse|nice|france)/i,
        suggestions: [
          'Paris, Île-de-France, France',
          'Lyon, Auvergne-Rhône-Alpes, France',
          'Marseille, Provence-Alpes-Côte d\'Azur, France',
          'Toulouse, Occitanie, France',
          'Nice, Provence-Alpes-Côte d\'Azur, France'
        ]
      },
      // USA patterns
      { match: /^(new york|los angeles|chicago|houston|phoenix|usa|united states)/i,
        suggestions: [
          'New York, NY, USA',
          'Los Angeles, CA, USA',
          'Chicago, IL, USA',
          'Houston, TX, USA',
          'Phoenix, AZ, USA'
        ]
      },
      // UK patterns
      { match: /^(london|manchester|birmingham|liverpool|uk|england|britain)/i,
        suggestions: [
          'London, England, UK',
          'Manchester, England, UK',
          'Birmingham, England, UK',
          'Liverpool, England, UK',
          'Edinburgh, Scotland, UK'
        ]
      },
      // Spain patterns
      { match: /^(madrid|barcelona|valencia|seville|spain|españa)/i,
        suggestions: [
          'Madrid, Community of Madrid, Spain',
          'Barcelona, Catalonia, Spain',
          'Valencia, Valencian Community, Spain',
          'Seville, Andalusia, Spain'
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
    
    try {
      // Create a promise that handles all potential rejections
      const fetchPromise = new Promise<AddressSuggestion[]>((resolve) => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          controller.abort();
          resolve(getBasicAddressSuggestions(trimmedQuery));
        }, 3000);

        // Wrap fetch in its own try-catch and handle rejections immediately
        fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(trimmedQuery)}&addressdetails=1&limit=8&countrycodes=&dedupe=1`,
          {
            method: 'GET',
            headers: {
              'User-Agent': 'FreightMind-Logistics/1.0 (logistics@freightmind.com)',
              'Accept': 'application/json',
              'Accept-Language': 'en,fr,ar'
            },
            signal: controller.signal,
            mode: 'cors'
          }
        ).then(async (response) => {
          clearTimeout(timeoutId);

          if (!response.ok) {
            resolve(getBasicAddressSuggestions(trimmedQuery));
            return;
          }

          try {
            const data = await response.json();
            
            if (!Array.isArray(data) || data.length === 0) {
              resolve(getBasicAddressSuggestions(trimmedQuery));
              return;
            }

            // Enhanced mapping with better address formatting
            const suggestions = data.map((item: any, index: number) => {
              const address = item.address || {};
              const displayName = item.display_name || 'Unknown location';
              
              // Create more meaningful main text
              let mainText = '';
              if (address.house_number && address.road) {
                mainText = `${address.house_number} ${address.road}`;
              } else if (address.road) {
                mainText = address.road;
              } else if (address.suburb || address.neighbourhood) {
                mainText = address.suburb || address.neighbourhood;
              } else if (address.city || address.town || address.village) {
                mainText = address.city || address.town || address.village;
              } else {
                mainText = displayName.split(',')[0] || 'Location';
              }

              // Create secondary text with location hierarchy
              const locationParts = [];
              if (address.city && mainText !== address.city) locationParts.push(address.city);
              if (address.state) locationParts.push(address.state);
              if (address.country && locationParts.length < 2) locationParts.push(address.country);
              
              return {
                place_id: item.place_id?.toString() || `osm_${Date.now()}_${index}`,
                description: displayName,
                structured_formatting: {
                  main_text: mainText,
                  secondary_text: locationParts.join(', ') || displayName.split(',').slice(1).join(',').trim()
                }
              };
            });

            resolve(suggestions.slice(0, 6));
          } catch (jsonError) {
            resolve(getBasicAddressSuggestions(trimmedQuery));
          }
        }).catch((fetchError) => {
          // Handle all fetch rejections including network errors, CORS, timeouts
          clearTimeout(timeoutId);
          resolve(getBasicAddressSuggestions(trimmedQuery));
        });
      });

      return await fetchPromise;
    } catch (error) {
      // Final fallback - this should never be reached due to promise structure above
      return getBasicAddressSuggestions(trimmedQuery);
    }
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
          className={`${className} pr-8`}
          disabled={disabled}
          autoComplete="off"
        />
        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
      </div>
      
      {isOpen && (suggestions.length > 0 || loading) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Clock className="w-4 h-4 animate-spin mr-2 text-gray-400" />
              <span className="text-sm text-gray-500">Loading suggestions...</span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="flex items-center justify-center py-4 text-gray-500">
              <MapPin className="w-4 h-4 mr-2" />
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
                    <MapPin className="w-4 h-4 mt-1 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate text-sm">
                        {suggestion.structured_formatting.main_text}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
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