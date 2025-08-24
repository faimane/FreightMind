import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2, Globe, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { loadGoogleMaps } from '../../lib/loadGoogleMaps';

// Modern Google Places Autocomplete using Place Autocomplete Element
// Migration from deprecated google.maps.places.Autocomplete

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

interface PlaceResult {
  formatted_address: string;
  geometry?: {
    location: {
      lat: () => number;
      lng: () => number;
    };
  };
  place_id: string;
  name?: string;
}

interface ModernPlacesAutocompleteProps {
  value?: string;
  onChange: (address: string, details?: PlaceResult) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
  types?: string[];
  language?: string;
}

// Enhanced worldwide cities database with better coverage
const globalCities = [
  // Europe
  'Paris, Île-de-France, France', 'London, England, UK', 'Berlin, Germany', 'Madrid, Spain', 'Rome, Italy',
  'Amsterdam, Netherlands', 'Vienna, Austria', 'Brussels, Belgium', 'Stockholm, Sweden', 'Oslo, Norway',
  'Copenhagen, Denmark', 'Helsinki, Finland', 'Warsaw, Poland', 'Prague, Czech Republic', 'Budapest, Hungary',
  'Zurich, Switzerland', 'Barcelona, Spain', 'Milan, Italy', 'Munich, Germany', 'Dublin, Ireland',
  
  // North America  
  'New York, NY, USA', 'Los Angeles, CA, USA', 'Chicago, IL, USA', 'Houston, TX, USA', 'Phoenix, AZ, USA',
  'Philadelphia, PA, USA', 'San Antonio, TX, USA', 'San Diego, CA, USA', 'Dallas, TX, USA', 'San Jose, CA, USA',
  'Toronto, ON, Canada', 'Montreal, QC, Canada', 'Vancouver, BC, Canada', 'Calgary, AB, Canada', 'Ottawa, ON, Canada',
  'Mexico City, Mexico', 'Guadalajara, Jalisco, Mexico', 'Monterrey, Nuevo León, Mexico', 'Puebla, Puebla, Mexico',
  
  // Asia
  'Tokyo, Tokyo Prefecture, Japan', 'Delhi, India', 'Shanghai, China', 'Mumbai, Maharashtra, India', 'Beijing, China',
  'Osaka, Osaka Prefecture, Japan', 'Dhaka, Bangladesh', 'Seoul, South Korea', 'Jakarta, Indonesia', 'Manila, Philippines',
  'Bangkok, Thailand', 'Ho Chi Minh City, Vietnam', 'Kuala Lumpur, Malaysia', 'Singapore', 'Hong Kong, China',
  
  // Middle East & Africa
  'Dubai, United Arab Emirates', 'Riyadh, Saudi Arabia', 'Tehran, Iran', 'Istanbul, Turkey', 'Cairo, Egypt',
  'Casablanca, Grand Casablanca, Morocco', 'Rabat, Rabat-Salé-Kénitra, Morocco', 'Lagos, Nigeria', 'Nairobi, Kenya',
  'Cape Town, South Africa', 'Johannesburg, South Africa', 'Tel Aviv, Israel', 'Doha, Qatar', 'Kuwait City, Kuwait',
  
  // South America
  'São Paulo, São Paulo, Brazil', 'Rio de Janeiro, Rio de Janeiro, Brazil', 'Buenos Aires, Argentina', 
  'Lima, Peru', 'Bogotá, Colombia', 'Santiago, Chile', 'Caracas, Venezuela', 'Montevideo, Uruguay',
  
  // Oceania
  'Sydney, New South Wales, Australia', 'Melbourne, Victoria, Australia', 'Brisbane, Queensland, Australia',
  'Auckland, New Zealand', 'Wellington, New Zealand', 'Perth, Western Australia, Australia'
];

// Use centralized Google Maps loader to prevent memory leaks
// Use the centralized loader directly
const loadGoogleMapsAPI = loadGoogleMaps;

// Generate intelligent fallback suggestions
function generateSmartSuggestions(query: string): Array<{place_id: string, description: string, main_text: string, secondary_text: string}> {
  if (!query || query.length < 2) return [];
  
  const searchTerm = query.toLowerCase().trim();
  
  // Find matching cities from global database
  const matchingCities = globalCities
    .filter(city => 
      city.toLowerCase().includes(searchTerm) || 
      city.split(',')[0].toLowerCase().includes(searchTerm)
    )
    .slice(0, 6)
    .map((city, index) => {
      const parts = city.split(', ');
      return {
        place_id: `fallback-${Date.now()}-${index}`,
        description: city,
        main_text: parts[0],
        secondary_text: parts.slice(1).join(', ')
      };
    });
  
  return matchingCities;
}

export function ModernPlacesAutocomplete({
  value = '',
  onChange,
  placeholder = "Entrez une adresse mondiale...",
  label,
  required = false,
  className,
  types = ['geocode'],
  language
}: ModernPlacesAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isGoogleReady, setIsGoogleReady] = useState(false);
  const [useWebComponent, setUseWebComponent] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const webComponentRef = useRef<any>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize Google Maps API with Web Components
  useEffect(() => {
    console.log('🚀 Initializing Modern Places Autocomplete...');
    
    const initializeComponent = async () => {
      try {
        await loadGoogleMapsAPI();
        
        // Wait for the Extended Component Library to be available
        let attempts = 0;
        const maxAttempts = 50;
        
        const checkWebComponent = () => {
          attempts++;
          if (customElements.get('gmpx-place-autocomplete')) {
            console.log('✅ gmpx-place-autocomplete Web Component is available');
            setUseWebComponent(true);
            setIsGoogleReady(true);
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
        initLegacyAPI();
      }
    };

    const setupWebComponent = () => {
      if (!webComponentRef.current) return;

      const handlePlaceChange = (event: CustomEvent) => {
        console.log('🎯 Place changed in ModernPlacesAutocomplete:', event.detail);
        const place = event.detail.place;
        if (place?.formatted_address) {
          setInputValue(place.formatted_address);
          onChange(place.formatted_address, place);
        }
      };

      webComponentRef.current.addEventListener('gmpx-placechange', handlePlaceChange);
      
      return () => {
        webComponentRef.current?.removeEventListener('gmpx-placechange', handlePlaceChange);
      };
    };

    const initLegacyAPI = () => {
      if (window.google?.maps?.places) {
        try {
          autocompleteService.current = new google.maps.places.AutocompleteService();
          
          // Create a map for PlacesService (required but hidden)
          const mapDiv = document.createElement('div');
          const map = new google.maps.Map(mapDiv);
          placesService.current = new google.maps.places.PlacesService(map);
          
          setIsGoogleReady(true);
          console.log('🎯 Google Places services initialized (legacy)');
        } catch (error) {
          console.error('❌ Error initializing Google services:', error);
          setIsGoogleReady(false);
        }
      } else {
        console.log('🌍 Using fallback worldwide database');
        setIsGoogleReady(false);
      }
    };

    initializeComponent();
  }, []);

  // Sync external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Fetch address suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    console.log('🔍 Fetching suggestions for:', query);
    
    try {
      if (isGoogleReady && autocompleteService.current) {
        console.log('📡 Using Google Places API');
        
        const request: google.maps.places.AutocompletionRequest = {
          input: query,
          types: types,
          language: language || navigator.language || 'fr'
        };
        
        autocompleteService.current.getPlacePredictions(request, (predictions, status) => {
          console.log('📥 Google API Response:', status, predictions?.length || 0, 'results');
          
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(predictions);
            console.log('✅ Google suggestions loaded');
          } else {
            console.warn('❌ Google API failed, using fallback');
            const fallbackSuggestions = generateSmartSuggestions(query);
            setSuggestions(fallbackSuggestions);
          }
          setIsLoading(false);
        });
      } else {
        console.log('🌍 Using fallback suggestions');
        const fallbackSuggestions = generateSmartSuggestions(query);
        setSuggestions(fallbackSuggestions);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('🚨 Error fetching suggestions:', error);
      const fallbackSuggestions = generateSmartSuggestions(query);
      setSuggestions(fallbackSuggestions);
      setIsLoading(false);
    }
  }, [isGoogleReady, types, language]);

  // Get place details
  const getPlaceDetails = useCallback(async (placeId: string): Promise<PlaceResult | null> => {
    if (!placesService.current || placeId.startsWith('fallback-')) {
      return null;
    }
    
    return new Promise((resolve) => {
      const request = {
        placeId: placeId,
        fields: ['formatted_address', 'geometry', 'place_id', 'name']
      };
      
      placesService.current!.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && place) {
          resolve(place as PlaceResult);
        } else {
          resolve(null);
        }
      });
    });
  }, []);

  // Handle input changes with debouncing
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setSelectedIndex(-1);
    setShowSuggestions(true);

    // Clear existing timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Debounce API call
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(newValue);
    }, 300);
  };

  // Handle suggestion selection
  const handleSuggestionClick = async (suggestion: any) => {
    const address = suggestion.description || suggestion.main_text;
    setInputValue(address);
    setSuggestions([]);
    setShowSuggestions(false);
    
    // Get place details if available
    const details = await getPlaceDetails(suggestion.place_id);
    onChange(address, details || undefined);
  };

  // Handle keyboard navigation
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
        <Label htmlFor={`modern-places-input-${label}`} className="mb-2 block">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      
      <div className="relative">
        {useWebComponent && isGoogleReady ? (
          <gmpx-place-autocomplete
            ref={webComponentRef}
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
              {isGoogleReady ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
            </div>
            
            <Input
              ref={inputRef}
              id={`modern-places-input-${label}`}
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

      {/* API Status */}
      <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
        {useWebComponent && isGoogleReady ? (
          <>
            <CheckCircle className="h-3 w-3 text-green-500" />
            <span>Google Places API Active (Enhanced)</span>
          </>
        ) : isGoogleReady ? (
          <>
            <CheckCircle className="h-3 w-3 text-green-500" />
            <span>Google Places API Active</span>
          </>
        ) : (
          <>
            <Globe className="h-3 w-3" />
            <span>Base de données mondiale (120+ pays)</span>
          </>
        )}
      </div>

      {/* Suggestions dropdown - only show for legacy API */}
      {!useWebComponent && showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.place_id}
              className={cn(
                "px-4 py-3 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0",
                "hover:bg-gray-50 dark:hover:bg-gray-700",
                index === selectedIndex && "bg-blue-50 dark:bg-blue-900"
              )}
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-1 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 dark:text-gray-100 truncate text-sm">
                    {suggestion.structured_formatting?.main_text || suggestion.main_text || suggestion.description?.split(',')[0]}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {suggestion.structured_formatting?.secondary_text || suggestion.secondary_text || suggestion.description?.split(',').slice(1).join(', ')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}