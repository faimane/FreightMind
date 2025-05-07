import React, { useState, useEffect, useRef } from 'react';
import { Loader, MapPin, Route as RouteIcon } from 'lucide-react';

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
  const [routeInfo, setRouteInfo] = useState<{distance: string; duration: string} | null>(null);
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
          // Using a default API key if not available
          setApiKey('AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI');
        } else {
          setApiKey(data.apiKey);
        }
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        // Use a default key even when there's an error
        setApiKey('AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI');
        setMapError(null); // Clear any error since we have a fallback
        setIsLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);

  // Load Google Maps API and initialize map
  useEffect(() => {
    // Make sure we have the API key and the map reference
    if (!apiKey || !mapRef.current) return;
    
    // We can proceed even without origin/destination since we'll handle that in the UI
    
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
        if (!mapRef.current) return;
        
        // If no origin data, use a default center to show an empty map
        const defaultCenter = { lat: 37.7749, lng: -122.4194 }; // San Francisco
        
        // Create map instance with proper center
        let center;
        if (origin && destination) {
          // If we have both origin and destination, center between them
          center = new google.maps.LatLng(
            (origin.lat + destination.lat) / 2,
            (origin.lng + destination.lng) / 2
          );
        } else if (origin) {
          // If we only have origin
          center = new google.maps.LatLng(origin.lat, origin.lng);
        } else if (destination) {
          // If we only have destination
          center = new google.maps.LatLng(destination.lat, destination.lng);
        } else {
          // Default center if no coordinates are available
          center = new google.maps.LatLng(defaultCenter.lat, defaultCenter.lng);
        }
        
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
        
        // Enhanced map options
        const mapOptions: google.maps.MapOptions = {
          center,
          zoom: 6,
          mapTypeId,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
          zoomControl: true,
          styles: [
            {
              featureType: "administrative.land_parcel",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            },
            {
              featureType: "poi",
              elementType: "labels.text",
              stylers: [{ visibility: "off" }]
            },
            {
              featureType: "road.local",
              elementType: "labels",
              stylers: [{ visibility: "simplified" }]
            },
            {
              featureType: "transit",
              elementType: "all",
              stylers: [{ visibility: "simplified" }]
            },
            {
              featureType: "water",
              elementType: "all",
              stylers: [{ color: "#eff6ff" }]  // Light blue tint
            }
          ]
        };
        
        const map = new google.maps.Map(mapRef.current, mapOptions);
        mapInstanceRef.current = map;
        
        // Create markers only if we have the data
        if (origin) {
          // Origin marker
          const originMarker = new google.maps.Marker({
            position: { lat: origin.lat, lng: origin.lng },
            map,
            title: origin.name,
            animation: google.maps.Animation.DROP,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#3b82f6', // Blue
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 8,
            },
            label: {
              text: 'A',
              color: 'white',
              fontSize: '12px',
              fontWeight: 'bold'
            }
          });
          
          // Add info window for origin marker
          const originInfoWindow = new google.maps.InfoWindow({
            content: `
              <div style="padding: 8px; max-width: 200px;">
                <h3 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600;">${origin.name}</h3>
                <p style="margin: 0; font-size: 12px;">Origin Location</p>
              </div>
            `
          });
          
          originMarker.addListener('click', () => {
            originInfoWindow.open(map, originMarker);
          });
        }
        
        // If we have a destination, create enhanced marker
        if (destination) {
          const destinationMarker = new google.maps.Marker({
            position: { lat: destination.lat, lng: destination.lng },
            map,
            title: destination.name,
            animation: google.maps.Animation.DROP,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#10b981', // Green
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 8,
            },
            label: {
              text: 'B',
              color: 'white',
              fontSize: '12px',
              fontWeight: 'bold'
            }
          });
          
          // Add info window for destination marker
          const destinationInfoWindow = new google.maps.InfoWindow({
            content: `
              <div style="padding: 8px; max-width: 200px;">
                <h3 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600;">${destination.name}</h3>
                <p style="margin: 0; font-size: 12px;">Destination Location</p>
              </div>
            `
          });
          
          destinationMarker.addListener('click', () => {
            destinationInfoWindow.open(map, destinationMarker);
          });
          
          // Create a non-visible directional path (just for distance calculation)
          const directionsService = new google.maps.DirectionsService();
          
          // This directionsRenderer will not be visible - we'll draw our own path
          const directionsRenderer = new google.maps.DirectionsRenderer({
            map,
            suppressMarkers: true,
            polylineOptions: {
              visible: false
            }
          });
          directionsRendererRef.current = directionsRenderer;
          
          // For route calculation, we need both origin and destination
          if (origin && destination) {
            directionsService.route({
              origin: { lat: origin.lat, lng: origin.lng },
              destination: { lat: destination.lat, lng: destination.lng },
              travelMode: google.maps.TravelMode.DRIVING
            }, (result, status) => {
              if (status === google.maps.DirectionsStatus.OK && result) {
                // Store the route info for display
                if (result.routes && result.routes.length > 0 && result.routes[0].legs && result.routes[0].legs.length > 0) {
                  const leg = result.routes[0].legs[0];
                  setRouteInfo({
                    distance: leg.distance?.text || 'Unknown',
                    duration: leg.duration?.text || 'Unknown'
                  });
                }
                
                // Set the hidden directions
                directionsRenderer.setDirections(result);
                
                // Extract the route path
                if (result.routes && result.routes.length > 0) {
                  const path = result.routes[0].overview_path;
                  
                  // Per user request: no tracks/route lines should be displayed
                  // We'll calculate the distance and display it in the info panel but not show the route
                  // We're preserving the code for future use if needed
                  /*
                  const polyline = new google.maps.Polyline({
                    path: path,
                    strokeColor: '#3b82f6',
                    strokeOpacity: 0.8,
                    strokeWeight: 4,
                    icons: [
                      {
                        icon: {
                          path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                          fillColor: '#3b82f6',
                          fillOpacity: 1,
                          strokeWeight: 1,
                          strokeColor: '#3b82f6',
                          scale: 3,
                        },
                        repeat: '120px'
                      }
                    ]
                  });
                  polyline.setMap(map);
                  */
                  
                  // Adjust bounds to include the entire route with padding
                  const bounds = new google.maps.LatLngBounds();
                  path.forEach(point => bounds.extend(point));
                  map.fitBounds(bounds);
                }
              } else {
                console.error('Directions request failed due to ' + status);
                
                // Per user request, don't show route/track lines
                /*
                // This code would draw a straight line between points if directions fail
                const straightLine = new google.maps.Polyline({
                  path: [
                    { lat: origin.lat, lng: origin.lng },
                    { lat: destination.lat, lng: destination.lng }
                  ],
                  strokeColor: '#3b82f6',
                  strokeOpacity: 0.8,
                  strokeWeight: 4,
                  strokePattern: [10, 5], // Dashed line
                });
                straightLine.setMap(map);
                */
                
                // Set bounds to show both markers
                const bounds = new google.maps.LatLngBounds();
                bounds.extend({ lat: origin.lat, lng: origin.lng });
                bounds.extend({ lat: destination.lat, lng: destination.lng });
                map.fitBounds(bounds);
              }
            });
          }
        } 
        
        // If we only have an origin marker without a destination
        if (!destination && origin) {
          // If there's only an origin, set appropriate zoom
          map.setZoom(10);
          map.setCenter({ lat: origin.lat, lng: origin.lng });
        } 
        // If we only have a destination marker without an origin
        else if (!origin && destination) {
          // If there's only a destination, center on it
          map.setZoom(10);
          map.setCenter({ lat: destination.lat, lng: destination.lng });
        } 
        // If we have no location data at all
        else if (!origin && !destination) {
          // Use default center
          map.setZoom(3);
          map.setCenter(new google.maps.LatLng(defaultCenter.lat, defaultCenter.lng));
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
        <div className="text-center">
          <MapPin className="h-10 w-10 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No location data available</p>
          <p className="text-xs text-gray-500 mt-1">Enter origin and destination to view the map</p>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center p-6 bg-gray-100 rounded-md ${className}`} style={{ height }}>
        <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600">Loading map...</p>
        <p className="text-xs text-gray-500 mt-1">Preparing visualization</p>
      </div>
    );
  }

  // Show error state
  if (mapError) {
    return (
      <div className={`flex flex-col items-center justify-center p-6 bg-red-50 rounded-md ${className}`} style={{ height }}>
        <p className="text-red-500 font-medium mb-2">Map Error</p>
        <p className="text-sm text-gray-600">{mapError}</p>
        <div className="mt-4 space-y-4 w-full max-w-sm mx-auto">
          {origin && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-blue-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Origin</p>
                <p className="text-sm text-gray-600">{origin.name}</p>
                <p className="text-xs text-gray-500 mt-1">Lat: {origin.lat.toFixed(4)}, Lng: {origin.lng.toFixed(4)}</p>
              </div>
            </div>
          )}
          
          {destination && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-green-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Destination</p>
                <p className="text-sm text-gray-600">{destination.name}</p>
                <p className="text-xs text-gray-500 mt-1">Lat: {destination.lat.toFixed(4)}, Lng: {destination.lng.toFixed(4)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show map with enhanced route information panel
  return (
    <div className={`rounded-lg overflow-hidden shadow-sm border ${className}`}>
      <div ref={mapRef} style={{ height, width: '100%' }}></div>
      
      {/* Enhanced route information panel */}
      <div className="p-3 bg-white border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="h-4 w-4 bg-blue-500 rounded-full mr-2 flex-shrink-0"></div>
            <div>
              <span className="text-xs text-gray-500">From:</span>
              <span className="text-sm font-medium ml-1">{origin?.name}</span>
            </div>
          </div>
          
          {routeInfo && (
            <div className="flex items-center px-3">
              <RouteIcon className="h-4 w-4 text-gray-400 mr-1" />
              <span className="text-xs text-gray-600">{routeInfo.distance}</span>
              <span className="mx-1 text-gray-300">•</span>
              <span className="text-xs text-gray-600">{routeInfo.duration}</span>
            </div>
          )}
          
          <div className="flex items-center">
            <div>
              <span className="text-xs text-gray-500">To:</span>
              <span className="text-sm font-medium ml-1">{destination?.name}</span>
            </div>
            <div className="h-4 w-4 bg-green-500 rounded-full ml-2 flex-shrink-0"></div>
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