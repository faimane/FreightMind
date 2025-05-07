import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, X, CheckCircle, MapPin, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  getPlaceAutocomplete, 
  generatePlacesSessionToken,
  getCoordinatesFromAddress,
  getAddressFromCoordinates
} from "@/lib/googleMapsUtils";

// Type definitions for the component
interface GoogleAddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

interface GooglePlaceResult {
  formatted_address?: string;
  address_components?: GoogleAddressComponent[];
  geometry?: {
    location?: {
      lat(): number;
      lng(): number;
    }
  };
  place_id?: string;
}

// Use the globally defined Google Maps types from types/google-maps.d.ts

interface AddressAutocompleteProps {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
  onChange?: (value: string, isValid: boolean, data?: any) => void;
  onSelect?: (address: string, data: any) => void;
  disabled?: boolean;
  error?: string;
}

export default function AddressAutocomplete({
  label,
  placeholder = "Enter an address",
  defaultValue = "",
  required = false,
  className,
  onChange,
  onSelect,
  disabled = false,
  error,
}: AddressAutocompleteProps) {
  const [value, setValue] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [geocodedAddress, setGeocodedAddress] = useState<any | null>(null);
  const { toast } = useToast();
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteInstance = useRef<any>(null);
  
  // State for the dropdown suggestions
  const [suggestions, setSuggestions] = useState<Array<{
    description: string;
    place_id: string;
    structured_formatting?: {
      main_text: string;
      secondary_text: string;
    };
  }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sessionToken, setSessionToken] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Generate a session token for places API when component mounts
  useEffect(() => {
    setSessionToken(generatePlacesSessionToken());
  }, []);
  
  // Fetch suggestions when input changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      // Don't fetch suggestions if input is empty or too short
      if (!value || value.trim().length < 3) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      
      try {
        // Use our cached API instead of direct Google Maps API
        const suggestions = await getPlaceAutocomplete(value, sessionToken);
        setSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } catch (error) {
        console.error('Error fetching address suggestions:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };
    
    // Debounce the API call to avoid excessive requests
    const debounceTimer = setTimeout(fetchSuggestions, 300);
    
    return () => clearTimeout(debounceTimer);
  }, [value, sessionToken]);
  
  // Handle suggestion selection
  const handleSelectSuggestion = async (suggestion: { description: string, place_id: string }) => {
    setValue(suggestion.description);
    setShowSuggestions(false);
    
    try {
      setIsLoading(true);
      
      // Get detailed address information using our cached geocoding service
      const coordinates = await getCoordinatesFromAddress(suggestion.description);
      
      if (coordinates) {
        const addressData = {
          formattedAddress: suggestion.description,
          lat: coordinates.lat,
          lng: coordinates.lng,
          placeId: suggestion.place_id
        };
        
        setIsValid(true);
        setGeocodedAddress(addressData);
        
        // Call onSelect and onChange callbacks if provided
        if (onSelect) onSelect(suggestion.description, addressData);
        if (onChange) onChange(suggestion.description, true, addressData);
      } else {
        throw new Error('Failed to get coordinates for the selected address');
      }
    } catch (error) {
      console.error('Error selecting suggestion:', error);
      toast({
        title: "Error selecting address",
        description: (error as Error).message || "Failed to get address details",
        variant: "destructive",
      });
      setIsValid(false);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Close suggestions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Validate address with our cached geocoding service
  const validateAddress = async () => {
    if (!value.trim()) {
      toast({
        title: "Address required",
        description: "Please enter an address to validate",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Use our optimized cached geocoding API
      const coordinates = await getCoordinatesFromAddress(value);
      
      if (!coordinates) {
        throw new Error('Failed to validate address. Address not found.');
      }
      
      // Get formatted address from coordinates
      const geocodeResult = await getAddressFromCoordinates(coordinates);
      
      // Create the location data object
      const locationData = {
        formattedAddress: geocodeResult || value,
        lat: coordinates.lat,
        lng: coordinates.lng,
        // Extract address components if available
        city: geocodeResult?.split(',')[0] || '',
        state: geocodeResult?.split(',')[1]?.trim() || '',
        country: geocodeResult?.split(',')[2]?.trim() || '',
        postalCode: geocodeResult?.match(/\d{5}(?:-\d{4})?/)?.join('') || ''
      };
      
      setValue(locationData.formattedAddress);
      setIsValid(true);
      setGeocodedAddress(locationData);
      
      if (onChange) onChange(locationData.formattedAddress, true, locationData);
      if (onSelect) onSelect(locationData.formattedAddress, locationData);
      
      toast({
        title: "Address validated",
        description: "The address has been successfully validated",
      });
    } catch (error) {
      console.error('Error validating address:', error);
      setIsValid(false);
      
      toast({
        title: "Validation failed",
        description: (error as Error).message || "Failed to validate address. Please try again.",
        variant: "destructive",
      });
      
      if (onChange) onChange(value, false);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    
    // Mark as invalid if value changes after being valid
    if (isValid && newValue !== geocodedAddress?.formattedAddress) {
      setIsValid(false);
      setGeocodedAddress(null);
    }
    
    if (onChange) onChange(newValue, isValid);
  };
  
  // Clear the input
  const handleClear = () => {
    setValue('');
    setIsValid(false);
    setGeocodedAddress(null);
    
    if (onChange) onChange('', false);
  };
  
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      
      <div className="flex space-x-2">
        <div className="relative flex-1" ref={dropdownRef}>
          <Input
            ref={autocompleteRef}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            className={cn(
              "pr-10",
              error ? "border-red-500 focus-visible:ring-red-500" : "",
              isValid ? "border-green-500 focus-visible:ring-green-500" : ""
            )}
          />
          
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={disabled || isLoading}
            >
              <X className="h-4 w-4" />
            </button>
          )}
          
          {/* Suggestions dropdown */}
          {showSuggestions && (
            <div className="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg border border-gray-200 max-h-60 overflow-auto">
              <ul className="py-1">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion.place_id}
                    className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleSelectSuggestion(suggestion)}
                  >
                    {suggestion.structured_formatting ? (
                      <>
                        <div className="font-medium">{suggestion.structured_formatting.main_text}</div>
                        <div className="text-gray-500">{suggestion.structured_formatting.secondary_text}</div>
                      </>
                    ) : (
                      <div>{suggestion.description}</div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        <Button
          type="button"
          onClick={validateAddress}
          disabled={disabled || isLoading || !value.trim()}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <MapPin className="h-4 w-4 mr-2" />
          )}
          Validate
        </Button>
      </div>
      
      {error && (
        <div className="flex items-center mt-1 text-red-500 text-sm">
          <AlertTriangle className="h-4 w-4 mr-1" />
          <span>{error}</span>
        </div>
      )}
      
      {isValid && geocodedAddress && (
        <div className="mt-2">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center">
            <CheckCircle className="h-3 w-3 mr-1" />
            <span>Validated Address</span>
          </Badge>
          <p className="text-xs text-gray-500 mt-1">
            {geocodedAddress.city}, {geocodedAddress.state}, {geocodedAddress.country} {geocodedAddress.postalCode}
          </p>
        </div>
      )}
    </div>
  );
}