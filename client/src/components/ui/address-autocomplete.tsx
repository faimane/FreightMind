import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, X, CheckCircle, MapPin, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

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
  const autocompleteInstance = useRef<google.maps.places.Autocomplete | null>(null);
  
  // Fetch Google Maps API key
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key');
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('Google Maps API key is missing');
        }
        
        setApiKey(data.apiKey);
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        toast({
          title: "Error fetching Google Maps API",
          description: (error as Error).message,
          variant: "destructive",
        });
      }
    };
    
    fetchApiKey();
  }, [toast]);
  
  // Initialize Google Maps Autocomplete
  useEffect(() => {
    if (!apiKey || !autocompleteRef.current || autocompleteInstance.current) return;
    
    // Load the Google Maps JavaScript API
    const googleMapsScript = document.createElement('script');
    googleMapsScript.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    googleMapsScript.async = true;
    googleMapsScript.defer = true;
    
    // Initialize Autocomplete when script loads
    googleMapsScript.onload = () => {
      if (!autocompleteRef.current) return;
      
      // Initialize the autocomplete feature
      autocompleteInstance.current = new google.maps.places.Autocomplete(
        autocompleteRef.current,
        { types: ['address'] }
      );
      
      // Add listener for place selection
      autocompleteInstance.current.addListener('place_changed', () => {
        if (!autocompleteInstance.current) return;
        
        const place = autocompleteInstance.current.getPlace();
        
        if (!place.geometry) {
          // User entered the name of a place that was not suggested
          toast({
            title: "Invalid address",
            description: "Please select an address from the dropdown suggestions",
            variant: "destructive",
          });
          return;
        }
        
        // Format and set the address
        const addressComponents = place.address_components;
        const formattedAddress = place.formatted_address || '';
        setValue(formattedAddress);
        setIsValid(true);
        
        // Extract useful address components
        const addressData = {
          formattedAddress,
          lat: place.geometry.location?.lat(),
          lng: place.geometry.location?.lng(),
          placeId: place.place_id,
          components: addressComponents?.reduce((acc: any, component) => {
            component.types.forEach(type => {
              acc[type] = component.long_name;
              if (type === 'country') {
                acc.countryCode = component.short_name;
              }
            });
            return acc;
          }, {})
        };
        
        setGeocodedAddress(addressData);
        
        // Call onSelect and onChange callbacks if provided
        if (onSelect) onSelect(formattedAddress, addressData);
        if (onChange) onChange(formattedAddress, true, addressData);
      });
    };
    
    // Add the script to the document
    document.head.appendChild(googleMapsScript);
    
    return () => {
      // Clean up the script when component unmounts
      document.head.removeChild(googleMapsScript);
    };
  }, [apiKey, onChange, onSelect, toast]);
  
  // Validate address with our backend geocoding service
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
      const response = await apiRequest('GET', `/api/locations?query=${encodeURIComponent(value)}`);
      
      if (!response.ok) {
        throw new Error('Failed to validate address');
      }
      
      const locationData = await response.json();
      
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
        <div className="relative flex-1">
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