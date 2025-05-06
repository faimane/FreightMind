import React, { useState, useEffect, useRef } from 'react';
import { Loader } from 'lucide-react';

interface GoogleMapComponentProps {
  origin: { lat: number; lng: number; name: string } | null;
  destination: { lat: number; lng: number; name: string } | null;
  className?: string;
  height?: string;
  mapType?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
}

export function GoogleMapComponent({ 
  origin, 
  destination, 
  className, 
  height = '400px',
  mapType = 'roadmap'
}: GoogleMapComponentProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [apiKey, setApiKey] = useState<string>('');
  const [mapError, setMapError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);

  // Fetch Google Maps API key from the server
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key', {
          credentials: 'include'
        });
        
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
        setMapError((error as Error).message);
        setIsLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);

  // Load Google Maps API and initialize map
  useEffect(() => {
    if (!apiKey || !origin || !mapRef.current) return;
    
    setIsLoading(true);
    
    // Function to load Google Maps API
    const loadGoogleMapsApi = () => {
      // Check if API is already loaded
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }
      
      // Create script element to load Google Maps API
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&callback=initGoogleMap`;
      script.async = true;
      script.defer = true;
      
      // Define callback function
      window.initGoogleMap = () => {
        initializeMap();
      };
      
      // Handle errors in loading the script
      script.onerror = () => {
        setMapError('Failed to load Google Maps API');
        setIsLoading(false);
      };
      
      document.head.appendChild(script);
    };
    
    // Initialize map once API is loaded
    const initializeMap = () => {
      try {
        if (!origin || !mapRef.current) return;
        
        // Create map instance
        const center = destination 
          ? new google.maps.LatLng((origin.lat + destination.lat) / 2, (origin.lng + destination.lng) / 2)
          : new google.maps.LatLng(origin.lat, origin.lng);
        
        // Set map type according to the prop
        let mapTypeId;
        switch (mapType) {
          case 'satellite':
            mapTypeId = google.maps.MapTypeId.SATELLITE;
            break;
          case 'hybrid':
            mapTypeId = google.maps.MapTypeId.HYBRID;
            break;
          case 'terrain':
            mapTypeId = google.maps.MapTypeId.TERRAIN;
            break;
          default:
            mapTypeId = google.maps.MapTypeId.ROADMAP;
        }
        
        const mapOptions: google.maps.MapOptions = {
          center,
          zoom: 6,
          mapTypeId,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
          zoomControl: true
        };
        
        const map = new google.maps.Map(mapRef.current, mapOptions);
        mapInstanceRef.current = map;
        
        // Create origin marker
        new google.maps.Marker({
          position: { lat: origin.lat, lng: origin.lng },
          map,
          title: origin.name,
          label: { text: 'A', color: 'white' },
          animation: google.maps.Animation.DROP
        });
        
        // If we have a destination, create marker and calculate route
        if (destination) {
          new google.maps.Marker({
            position: { lat: destination.lat, lng: destination.lng },
            map,
            title: destination.name,
            label: { text: 'B', color: 'white' },
            animation: google.maps.Animation.DROP
          });
          
          // Calculate and display route
          const directionsService = new google.maps.DirectionsService();
          const directionsRenderer = new google.maps.DirectionsRenderer({
            map,
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: '#3b82f6',
              strokeWeight: 5
            }
          });
          directionsRendererRef.current = directionsRenderer;
          
          directionsService.route({
            origin: { lat: origin.lat, lng: origin.lng },
            destination: { lat: destination.lat, lng: destination.lng },
            travelMode: google.maps.TravelMode.DRIVING
          }, (result, status) => {
            if (status === google.maps.DirectionsStatus.OK && result) {
              directionsRenderer.setDirections(result);
            } else {
              console.error('Directions request failed due to ' + status);
            }
          });
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('Error initializing map');
        setIsLoading(false);
      }
    };
    
    loadGoogleMapsApi();
    
    // Cleanup
    return () => {
      if (window.google && window.google.maps && directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
      }
    };
  }, [apiKey, origin, destination, mapType]);

  // If we don't have origin or destination, show placeholder
  if (!origin && !destination) {
    return (
      <div className={`flex items-center justify-center p-6 bg-gray-100 rounded-md ${className}`} style={{ height }}>
        No location data to display
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center p-6 bg-gray-100 rounded-md ${className}`} style={{ height }}>
        <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600">Loading map...</p>
      </div>
    );
  }

  // Show error state
  if (mapError) {
    return (
      <div className={`flex flex-col items-center justify-center p-6 bg-red-50 rounded-md ${className}`} style={{ height }}>
        <p className="text-red-500 font-medium mb-2">Map Error</p>
        <p className="text-sm text-gray-600">{mapError}</p>
        <div className="mt-4 space-y-4 w-full">
          {origin && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-blue-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Origin</p>
                <p className="text-sm text-gray-600">{origin.name}</p>
              </div>
            </div>
          )}
          
          {destination && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-green-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Destination</p>
                <p className="text-sm text-gray-600">{destination.name}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show map
  return (
    <div className={`rounded-lg overflow-hidden ${className}`}>
      <div ref={mapRef} style={{ height, width: '100%' }}></div>
      
      {/* Route information panel */}
      <div className="p-3 bg-white border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500">From:</span>
            <span className="text-sm font-medium ml-1">{origin?.name}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500">To:</span>
            <span className="text-sm font-medium ml-1">{destination?.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Add Google Maps types to the global Window interface
declare global {
  interface Window {
    google: typeof google;
    initGoogleMap: () => void;
  }
}