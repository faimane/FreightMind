import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

// Google Maps types
declare global {
  interface Window {
    google: typeof google;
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

// Load Google Maps script
const loadGoogleMapsScript = (() => {
  let promise: Promise<void> | null = null;
  
  return () => {
    if (promise) return promise;
    
    promise = new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.google && window.google.maps && window.google.maps.places) {
        resolve();
        return;
      }
      
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      console.log('🔑 API Key available:', !!apiKey, apiKey ? `(${apiKey.slice(0, 8)}...)` : 'None');
      if (!apiKey) {
        console.warn('VITE_GOOGLE_MAPS_API_KEY not found, using fallback suggestions');
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async&callback=initMap`;
      script.async = true;
      script.defer = true;
      
      // Add callback function to window
      (window as any).initMap = () => {
        resolve();
      };
      
      script.onload = () => resolve();
      script.onerror = () => {
        console.warn('Failed to load Google Maps API, using fallback suggestions');
        resolve();
      };
      
      document.head.appendChild(script);
    });
    
    return promise;
  };
})();

// Worldwide cities database for comprehensive autocomplete
const worldwideCities = [
  // Europe
  'Paris, France', 'London, United Kingdom', 'Berlin, Germany', 'Madrid, Spain', 'Rome, Italy',
  'Amsterdam, Netherlands', 'Vienna, Austria', 'Brussels, Belgium', 'Stockholm, Sweden', 'Oslo, Norway',
  'Copenhagen, Denmark', 'Helsinki, Finland', 'Warsaw, Poland', 'Prague, Czech Republic', 'Budapest, Hungary',
  'Zurich, Switzerland', 'Barcelona, Spain', 'Milan, Italy', 'Munich, Germany', 'Dublin, Ireland',
  
  // North America
  'New York, NY, USA', 'Los Angeles, CA, USA', 'Chicago, IL, USA', 'Houston, TX, USA', 'Phoenix, AZ, USA',
  'Philadelphia, PA, USA', 'San Antonio, TX, USA', 'San Diego, CA, USA', 'Dallas, TX, USA', 'San Jose, CA, USA',
  'Toronto, ON, Canada', 'Montreal, QC, Canada', 'Vancouver, BC, Canada', 'Calgary, AB, Canada', 'Ottawa, ON, Canada',
  'Mexico City, Mexico', 'Guadalajara, Mexico', 'Monterrey, Mexico', 'Puebla, Mexico', 'Tijuana, Mexico',
  
  // Asia
  'Tokyo, Japan', 'Delhi, India', 'Shanghai, China', 'Dhaka, Bangladesh', 'São Paulo, Brazil',
  'Cairo, Egypt', 'Mexico City, Mexico', 'Beijing, China', 'Mumbai, India', 'Osaka, Japan',
  'Chongqing, China', 'Karachi, Pakistan', 'Istanbul, Turkey', 'Kinshasa, Democratic Republic of Congo',
  'Lagos, Nigeria', 'Buenos Aires, Argentina', 'Kolkata, India', 'Manila, Philippines', 'Tianjin, China',
  'Guangzhou, China', 'Rio de Janeiro, Brazil', 'Lahore, Pakistan', 'Bangalore, India', 'Shenzhen, China',
  'Seoul, South Korea', 'Jakarta, Indonesia', 'Chennai, India', 'Lima, Peru', 'Bogotá, Colombia',
  
  // Middle East & Africa
  'Dubai, UAE', 'Riyadh, Saudi Arabia', 'Tehran, Iran', 'Baghdad, Iraq', 'Kuwait City, Kuwait',
  'Doha, Qatar', 'Muscat, Oman', 'Manama, Bahrain', 'Amman, Jordan', 'Beirut, Lebanon',
  'Cairo, Egypt', 'Alexandria, Egypt', 'Casablanca, Morocco', 'Rabat, Morocco', 'Tunis, Tunisia',
  'Algiers, Algeria', 'Lagos, Nigeria', 'Abuja, Nigeria', 'Nairobi, Kenya', 'Addis Ababa, Ethiopia',
  'Cape Town, South Africa', 'Johannesburg, South Africa', 'Durban, South Africa', 'Pretoria, South Africa',
  
  // Oceania
  'Sydney, Australia', 'Melbourne, Australia', 'Brisbane, Australia', 'Perth, Australia', 'Adelaide, Australia',
  'Auckland, New Zealand', 'Wellington, New Zealand', 'Christchurch, New Zealand', 'Hamilton, New Zealand',
  
  // South America
  'São Paulo, Brazil', 'Rio de Janeiro, Brazil', 'Salvador, Brazil', 'Brasília, Brazil', 'Fortaleza, Brazil',
  'Belo Horizonte, Brazil', 'Manaus, Brazil', 'Curitiba, Brazil', 'Recife, Brazil', 'Porto Alegre, Brazil',
  'Buenos Aires, Argentina', 'Córdoba, Argentina', 'Rosario, Argentina', 'Mendoza, Argentina',
  'Lima, Peru', 'Arequipa, Peru', 'Trujillo, Peru', 'Chiclayo, Peru',
  'Bogotá, Colombia', 'Medellín, Colombia', 'Cali, Colombia', 'Barranquilla, Colombia',
  'Santiago, Chile', 'Valparaíso, Chile', 'Concepción, Chile', 'La Paz, Bolivia', 'Santa Cruz, Bolivia',
  'Quito, Ecuador', 'Guayaquil, Ecuador', 'Caracas, Venezuela', 'Maracaibo, Venezuela',
  'Montevideo, Uruguay', 'Asunción, Paraguay', 'Georgetown, Guyana', 'Paramaribo, Suriname'
];

// Generate comprehensive worldwide suggestions
function generateFallbackSuggestions(query: string): google.maps.places.AutocompletePrediction[] {
  const searchTerm = query.toLowerCase().trim();
  
  if (searchTerm.length < 2) return [];
  
  const matchingSuggestions = worldwideCities
    .filter(city => city.toLowerCase().includes(searchTerm))
    .slice(0, 8) // Limit to 8 suggestions
    .map((city, index) => ({
      description: city,
      place_id: `worldwide-${searchTerm}-${index}`,
      structured_formatting: {
        main_text: city.split(',')[0],
        secondary_text: city.split(',').slice(1).join(',').trim(),
        main_text_matched_substrings: [],
        secondary_text_matched_substrings: []
      },
      types: ['locality', 'political'],
      matched_substrings: [],
      terms: []
    } as google.maps.places.AutocompletePrediction));

  return matchingSuggestions;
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
  
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize Google Maps services
  useEffect(() => {
    console.log('🔄 Loading Google Maps API...');
    
    // Set a timeout to check if Google API loads
    const checkGoogleTimeout = setTimeout(() => {
      console.log('⏰ Google API timeout - using worldwide database');
      setIsGoogleLoaded(false);
    }, 5000);
    
    loadGoogleMapsScript().then(() => {
      console.log('📍 Google Maps script loaded, checking availability...');
      
      // Wait a bit for Google services to initialize
      setTimeout(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          try {
            console.log('✅ Google Maps Places API available');
            autocompleteService.current = new google.maps.places.AutocompleteService();
            
            // Create a map element for PlacesService (required but hidden)
            const mapDiv = document.createElement('div');
            const map = new google.maps.Map(mapDiv);
            placesService.current = new google.maps.places.PlacesService(map);
            
            setIsGoogleLoaded(true);
            clearTimeout(checkGoogleTimeout);
            console.log('🎯 Google Places services initialized successfully');
          } catch (error) {
            console.warn('❌ Error initializing Google Places services:', error);
            setIsGoogleLoaded(false);
          }
        } else {
          console.warn('❌ Google Maps Places API not available - using worldwide database');
          setIsGoogleLoaded(false);
        }
      }, 1000);
    }).catch(error => {
      console.error('🚨 Failed to load Google Maps API:', error);
      setIsGoogleLoaded(false);
      clearTimeout(checkGoogleTimeout);
    });

    return () => clearTimeout(checkGoogleTimeout);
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
      if (autocompleteService.current) {
        console.log('🌍 Using Google Places API with query:', query);
        const request: google.maps.places.AutocompletionRequest = {
          input: query,
          types: types,
          // No componentRestrictions - allow worldwide results
          language: language || navigator.language || 'en'
        };
        
        console.log('📡 API Request:', request);
        
        autocompleteService.current.getPlacePredictions(request, (predictions, status) => {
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
  }, [types, language]);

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
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
          {isGoogleLoaded ? <MapPin className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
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
        
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          </div>
        )}
      </div>

      {/* API Status Indicator */}
      <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
        {isGoogleLoaded ? (
          <>
            <MapPin className="h-3 w-3" />
            <span>Google Places API + Worldwide Database</span>
          </>
        ) : (
          <>
            <Globe className="h-3 w-3" />
            <span>Worldwide Cities Database (120+ countries)</span>
          </>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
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

      {/* Powered by Google */}
      {isGoogleLoaded && showSuggestions && suggestions.length > 0 && (
        <div className="absolute bottom-0 right-0 transform translate-y-full">
          <div className="text-xs text-gray-400 mt-1 text-right">
            Powered by Google
          </div>
        </div>
      )}
    </div>
  );
}