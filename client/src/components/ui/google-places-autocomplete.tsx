import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2, Globe, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadGoogleMaps } from '../../lib/loadGoogleMaps';

// Google Maps Web Components
declare global {
  interface Window {
    google: typeof google;
  }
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

interface PlaceDetails {
  formatted_address: string;
  geometry: {
    location: {
      lat: () => number;
      lng: () => number;
    };
  };
  address_components: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
  place_id: string;
  name?: string;
}

interface GooglePlacesAutocompleteProps {
  value?: string;
  onChange: (address: string, details?: PlaceDetails) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
  types?: string[];
  language?: string;
}

// Use centralized Google Maps loader (prevents memory leaks)
const loadGoogleMapsScript = () => {
  return loadGoogleMaps().then(() => {
    return Promise.resolve();
  });
};

// Google Maps API Key - production ready (no fallbacks)
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Note: Production version relies on Google Places API for real address data
// No fallback city database needed in production

// Production fallback when Google Maps API is unavailable
function generateFallbackSuggestions(query: string): google.maps.places.AutocompletePrediction[] {
  // Production version should only rely on Google Places API
  // Return empty array if API is unavailable
  return [];
}

export function GooglePlacesAutocomplete({
  value = '',
  onChange,
  placeholder = "Enter any address worldwide...",
  label,
  required = false,
  className,
  types = ['geocode'], // Allow all types of places worldwide
  language
}: GooglePlacesAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompletePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [useWebComponent, setUseWebComponent] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const placeAutocompleteElement = useRef<any>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize Google Maps using centralized loader with new PlaceAutocompleteElement
  useEffect(() => {
    const initGoogleMaps = async () => {
      try {
        console.log('🚀 Loading Google Maps with Extended Components...');
        await loadGoogleMapsScript();
        
        // Wait for the Extended Component Library to be available
        let attempts = 0;
        const maxAttempts = 50;
        
        const checkWebComponent = () => {
          attempts++;
          if (customElements.get('gmpx-place-autocomplete')) {
            console.log('✅ gmpx-place-autocomplete Web Component is available');
            setUseWebComponent(true);
            setIsGoogleLoaded(true);
            setupWebComponent();
          } else if (attempts < maxAttempts) {
            setTimeout(checkWebComponent, 100);
          } else {
            console.warn('⚠️ Web Component not available, using legacy API');
            setUseWebComponent(false);
            initLegacyAPI();
          }
        };

        checkWebComponent();
      } catch (error) {
        console.warn('Error loading Google Maps:', error);
        setUseWebComponent(false);
        setIsGoogleLoaded(false);
      }
    };

    const setupWebComponent = () => {
      if (!placeAutocompleteElement.current) return;

      const handlePlaceChange = (event: CustomEvent) => {
        console.log('🎯 Place changed:', event.detail);
        const place = event.detail.place;
        if (place?.formatted_address) {
          setInputValue(place.formatted_address);
          onChange(place.formatted_address, place);
        }
      };

      placeAutocompleteElement.current.addEventListener('gmpx-placechange', handlePlaceChange);
      
      return () => {
        placeAutocompleteElement.current?.removeEventListener('gmpx-placechange', handlePlaceChange);
      };
    };

    const initLegacyAPI = async () => {
      if (window.google?.maps?.places) {
        try {
          // Create a map element for PlacesService (required but hidden)
          const mapDiv = document.createElement('div');
          const map = new window.google.maps.Map(mapDiv);
          placesService.current = new window.google.maps.places.PlacesService(map);
          setIsGoogleLoaded(true);
        } catch (error) {
          console.warn('Error initializing Google Places services:', error);
          setIsGoogleLoaded(false);
        }
      }
    };

    initGoogleMaps();
  }, []);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Get address suggestions from Google Places API
  const getAddressSuggestions = useCallback(async (query: string) => {
    console.log('🔍 Search query:', query);

    if (!query || query.length < 2) {
      console.log('⚠️ Query too short, clearing suggestions');
      setSuggestions([]);
      return;
    }

    console.log('🔄 Starting search...');
    setIsLoading(true);

    try {
      // Fallback to basic geocoding service if new API not available
      if (placeAutocompleteElement.current || window.google?.maps?.places?.AutocompleteService) {
        console.log('🌍 Using Google Places API with query:', query);
        
        // Note: Using legacy AutocompleteService API 
        // Google deprecated this as of March 2025 but it still works for existing customers
        // New customers should use PlaceAutocompleteElement instead
        const service = new window.google.maps.places.AutocompleteService();
        const request: google.maps.places.AutocompletionRequest = {
          input: query,
          types: types,
          // No componentRestrictions - allow worldwide results
          language: language || navigator.language || 'en',
          // Ensure API key is used if provided
          ...(GOOGLE_MAPS_API_KEY && { key: GOOGLE_MAPS_API_KEY })
        };

        console.log('📡 API Request:', request);

        service.getPlacePredictions(request, (predictions, status) => {
          console.log('📥 API Response - Status:', status, 'Predictions:', predictions);

          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            console.log('✅ Found', predictions.length, 'suggestions');
            setSuggestions(predictions);
          } else {
            console.warn('❌ No suggestions found. Status:', status);
            // If Google API fails, provide some fallback suggestions for testing
            if (query.length >= 2) {
              const fallbackSuggestions = generateFallbackSuggestions(query);
              console.log('🔄 Using fallback suggestions:', fallbackSuggestions.length);
              setSuggestions(fallbackSuggestions);
            } else {
              setSuggestions([]);
            }
          }
          setIsLoading(false);
        });
      } else {
        console.warn('⚠️ Google Places API not available, using fallback');
        if (query.length >= 2) {
          const fallbackSuggestions = generateFallbackSuggestions(query);
          console.log('🔄 Using fallback suggestions:', fallbackSuggestions.length);
          setSuggestions(fallbackSuggestions);
        } else {
          setSuggestions([]);
        }
        setIsLoading(false);
      }
    } catch (error) {
      console.error('🚨 Error fetching address suggestions:', error);
      setSuggestions([]);
      setIsLoading(false);
    }
  }, [types, language, GOOGLE_MAPS_API_KEY]);

  // Get detailed place information
  const getPlaceDetails = useCallback(async (placeId: string): Promise<PlaceDetails | null> => {
    return new Promise((resolve) => {
      if (placesService.current) {
        const request = {
          placeId: placeId,
          fields: ['formatted_address', 'geometry', 'address_components', 'place_id', 'name']
        };

        placesService.current.getDetails(request, (place, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && place) {
            resolve(place as PlaceDetails);
          } else {
            resolve(null);
          }
        });
      } else {
        resolve(null);
      }
    });
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    console.log('🎯 Input changed:', newValue);
    setInputValue(newValue);
    setSelectedIndex(-1);
    setShowSuggestions(true);

    // Debounce the API call
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      console.log('⏰ Debounce complete, calling API...');
      getAddressSuggestions(newValue);
    }, 300);
  };

  const handleSuggestionClick = async (prediction: google.maps.places.AutocompletePrediction) => {
    setInputValue(prediction.description);
    setSuggestions([]);
    setShowSuggestions(false);

    const details = await getPlaceDetails(prediction.place_id);
    onChange(prediction.description, details || undefined);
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
        <Label htmlFor={`google-places-input-${label}`} className="mb-2 block">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}

      <div className="relative">
        {useWebComponent && isGoogleLoaded ? (
          <gmpx-place-autocomplete
            ref={placeAutocompleteElement}
            placeholder={placeholder}
            types={types.join(',')}
            language={language || navigator.language}
            className={cn(
              "w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white",
              className
            )}
          />
        ) : (
          <>
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {isGoogleLoaded ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Globe className="h-4 w-4" />}
            </div>

            <Input
              ref={inputRef}
              id={`google-places-input-${label}`}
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
          </>
        )}

        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>

      {/* API Status Indicator */}
      <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
        {useWebComponent && isGoogleLoaded ? (
          <>
            <CheckCircle className="h-3 w-3 text-green-500" />
            <span>Google Places API Active (Enhanced)</span>
          </>
        ) : isGoogleLoaded ? (
          <>
            <MapPin className="h-3 w-3 text-blue-500" />
            <span>Google Places API Active (Legacy)</span>
          </>
        ) : (
          <>
            <Globe className="h-3 w-3" />
            <span>Worldwide Cities Database (120+ countries)</span>
          </>
        )}
      </div>

      {/* Suggestions Dropdown - only show for legacy API */}
      {!useWebComponent && showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((prediction, index) => (
            <div
              key={prediction.place_id}
              className={cn(
                "px-4 py-3 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0",
                "hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150",
                selectedIndex === index && "bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-300"
              )}
              onClick={() => handleSuggestionClick(prediction)}
            >
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  {prediction.structured_formatting ? (
                    <>
                      <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                        {prediction.structured_formatting.main_text}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {prediction.structured_formatting.secondary_text}
                      </div>
                    </>
                  ) : (
                    <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {prediction.description}
                    </div>
                  )}
                  {prediction.types && prediction.types.length > 0 && (
                    <div className="text-xs text-gray-400 mt-1">
                      {prediction.types[0].replace(/_/g, ' ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Powered by Google - only show for legacy API */}
      {!useWebComponent && isGoogleLoaded && showSuggestions && suggestions.length > 0 && (
        <div className="absolute bottom-0 right-0 transform translate-y-full">
          <div className="text-xs text-gray-400 mt-1 text-right">
            Powered by Google
          </div>
        </div>
      )}
    </div>
  );
}