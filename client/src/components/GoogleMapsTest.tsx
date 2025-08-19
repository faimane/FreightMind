import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GooglePlacesAutocomplete } from '@/components/ui/google-places-autocomplete';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { ModernPlacesAutocomplete } from '@/components/ui/modern-places-autocomplete';
import { Badge } from '@/components/ui/badge';
import { MapPin, CheckCircle, AlertCircle } from 'lucide-react';

export function GoogleMapsTest() {
  const [selectedAddresses, setSelectedAddresses] = useState({
    google: '',
    address: '',
    modern: ''
  });

  const [apiStatus, setApiStatus] = useState<{
    loaded: boolean;
    hasPlaces: boolean;
    hasAutocomplete: boolean;
  }>({
    loaded: false,
    hasPlaces: false,
    hasAutocomplete: false
  });

  React.useEffect(() => {
    const checkGoogleMaps = () => {
      const google = (window as any).google;
      setApiStatus({
        loaded: !!google?.maps,
        hasPlaces: !!google?.maps?.places,
        hasAutocomplete: !!google?.maps?.places?.AutocompleteService
      });
    };

    // Check immediately
    checkGoogleMaps();
    
    // Check again after a delay to account for async loading
    const timer = setTimeout(checkGoogleMaps, 2000);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Google Maps Autocomplete Test
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Test all three autocomplete components to verify Google Maps integration
        </p>
      </div>

      {/* API Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Google Maps API Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              {apiStatus.loaded ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Google Maps: {apiStatus.loaded ? 'Loaded' : 'Not Loaded'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {apiStatus.hasPlaces ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Places API: {apiStatus.hasPlaces ? 'Available' : 'Not Available'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {apiStatus.hasAutocomplete ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Autocomplete: {apiStatus.hasAutocomplete ? 'Ready' : 'Not Ready'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Components */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GooglePlacesAutocomplete */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">GooglePlacesAutocomplete</CardTitle>
            <Badge variant="default" className="w-fit">
              {selectedAddresses.google ? 'Address Selected' : 'No Selection'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <GooglePlacesAutocomplete
              value={selectedAddresses.google}
              onChange={(address) => {
                setSelectedAddresses(prev => ({ ...prev, google: address }));
              }}
              placeholder="Search for any address worldwide..."
              label="Worldwide Address Search"
            />
            {selectedAddresses.google && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                <p className="text-sm text-green-700 dark:text-green-300">
                  Selected: {selectedAddresses.google}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AddressAutocomplete */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AddressAutocomplete</CardTitle>
            <Badge variant="default" className="w-fit">
              {selectedAddresses.address ? 'Address Selected' : 'No Selection'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <AddressAutocomplete
              value={selectedAddresses.address}
              onChange={(address) => {
                setSelectedAddresses(prev => ({ ...prev, address }));
              }}
              placeholder="Enter shipping address..."
              label="Shipping Address"
            />
            {selectedAddresses.address && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Selected: {selectedAddresses.address}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ModernPlacesAutocomplete */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">ModernPlacesAutocomplete</CardTitle>
            <Badge variant="default" className="w-fit">
              {selectedAddresses.modern ? 'Address Selected' : 'No Selection'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <ModernPlacesAutocomplete
              value={selectedAddresses.modern}
              onChange={(address) => {
                setSelectedAddresses(prev => ({ ...prev, modern: address }));
              }}
              placeholder="Modern autocomplete search..."
              label="Modern Places Search"
            />
            {selectedAddresses.modern && (
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-md">
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Selected: {selectedAddresses.modern}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>• Type in any of the autocomplete fields to test Google Maps integration</p>
            <p>• If Google Maps is working, you should see real address suggestions</p>
            <p>• If Google Maps fails, fallback suggestions will be provided</p>
            <p>• Try typing: "New York", "London", "Paris", "Tokyo", or any city name</p>
            <p>• Check the API Status above to verify Google Maps is loaded correctly</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}