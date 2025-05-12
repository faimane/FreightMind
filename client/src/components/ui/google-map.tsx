import React, { useState, useEffect, useRef } from 'react';
import { Loader, MapPin, Route as RouteIcon } from 'lucide-react';

interface GoogleMapComponentProps {
  origin: { lat: number; lng: number; name: string } | null;
  destination: { lat: number; lng: number; name: string } | null;
  waypoints?: { lat: number; lng: number; name: string }[];
  className?: string;
  height?: string;
  mapType?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
}

export function GoogleMapComponent({ 
  origin, 
  destination, 
  waypoints = [],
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
        const response = await fetch('/api/config/maps', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        // Check for either property name for compatibility
        const key = data.googleMapsApiKey || data.apiKey;
        
        if (!key) {
          console.error('No Google Maps API key provided by the server');
          setMapError('Map configuration is incomplete. Please contact support.');
          setIsLoading(false);
        } else {
          setApiKey(key);
        }
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        setMapError('Unable to load map configuration. Please try again later.');
        setIsLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);

  // Load Google Maps API and initialize map
  useEffect(() => {
    // Make sure we have the API key and the map reference
    if (!apiKey || !mapRef.current) return;
    
    setIsLoading(true);
    
    // Function to load Google Maps API
    const loadGoogleMapsApi = () => {
      // Check if API is already loaded
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }
      
      // Create script element to load Google Maps API with marker library
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry,marker&callback=initGoogleMap`;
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
        
        // Default center location if no coordinates are provided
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
        
        // Map options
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
        
        // Add markers if we have coordinates - using the newer AdvancedMarkerElement API
        if (origin && window.google.maps.marker) {
          try {
            // Origin marker using AdvancedMarkerElement
            const originPin = document.createElement('div');
            originPin.innerHTML = `
              <div style="background-color: #3b82f6; color: white; border-radius: 50%; width: 24px; height: 24px; 
                          display: flex; align-items: center; justify-content: center; border: 2px solid white;
                          font-size: 12px; font-weight: bold;">A</div>
            `;
            
            const originMarker = new google.maps.marker.AdvancedMarkerElement({
              position: { lat: origin.lat, lng: origin.lng },
              map,
              title: origin.name,
              content: originPin,
            });
            
            // Info window setup
            const originInfoWindow = new google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <h3 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600;">${origin.name}</h3>
                  <p style="margin: 0; font-size: 12px;">Origin Location</p>
                </div>
              `
            });
            
            // Event listener for marker click
            originMarker.addListener('click', () => {
              originInfoWindow.open({
                anchor: originMarker,
                map
              });
            });
          } catch (error) {
            // Fallback to regular Marker if Advanced Markers are not available
            console.warn("Advanced Markers not available, using standard markers", error);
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
        }
        
        // Add destination marker if available
        if (destination && window.google.maps.marker) {
          try {
            // Destination marker using AdvancedMarkerElement
            const destinationPin = document.createElement('div');
            destinationPin.innerHTML = `
              <div style="background-color: #10b981; color: white; border-radius: 50%; width: 24px; height: 24px; 
                          display: flex; align-items: center; justify-content: center; border: 2px solid white;
                          font-size: 12px; font-weight: bold;">B</div>
            `;
            
            const destinationMarker = new google.maps.marker.AdvancedMarkerElement({
              position: { lat: destination.lat, lng: destination.lng },
              map,
              title: destination.name,
              content: destinationPin,
            });
            
            // Info window setup
            const destinationInfoWindow = new google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <h3 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600;">${destination.name}</h3>
                  <p style="margin: 0; font-size: 12px;">Destination Location</p>
                </div>
              `
            });
            
            // Event listener for marker click
            destinationMarker.addListener('click', () => {
              destinationInfoWindow.open({
                anchor: destinationMarker,
                map
              });
            });
          } catch (error) {
            // Fallback to regular Marker if Advanced Markers are not available
            console.warn("Advanced Markers not available, using standard markers", error);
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
          }
        }
        
        // Calculate route if we have both origin and destination
        if (origin && destination) {
          const directionsService = new google.maps.DirectionsService();
          const directionsRenderer = new google.maps.DirectionsRenderer({
            map,
            suppressMarkers: true,
            polylineOptions: {
              visible: false
            }
          });
          directionsRendererRef.current = directionsRenderer;
          
          // Prepare waypoints for Google Maps API if available
          const waypointsForDirections = waypoints.map(wp => ({
            location: new google.maps.LatLng(wp.lat, wp.lng),
            stopover: false // Set to false to create a smooth route without stopping
          }));

          directionsService.route({
            origin: { lat: origin.lat, lng: origin.lng },
            destination: { lat: destination.lat, lng: destination.lng },
            waypoints: waypointsForDirections,
            optimizeWaypoints: false, // Don't optimize to maintain the order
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
                
                // Adjust bounds to include the entire route
                const bounds = new google.maps.LatLngBounds();
                path.forEach(point => bounds.extend(point));
                map.fitBounds(bounds);
              }
            } else {
              console.error('Directions request failed due to ' + status);
              
              // Set bounds to show both markers
              const bounds = new google.maps.LatLngBounds();
              bounds.extend({ lat: origin.lat, lng: origin.lng });
              bounds.extend({ lat: destination.lat, lng: destination.lng });
              map.fitBounds(bounds);
            }
          });
        } 
        // Adjust map view based on available points
        else if (origin) {
          // If there's only an origin, center and zoom
          map.setZoom(10);
          map.setCenter({ lat: origin.lat, lng: origin.lng });
        } 
        else if (destination) {
          // If there's only a destination, center and zoom
          map.setZoom(10);
          map.setCenter({ lat: destination.lat, lng: destination.lng });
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
  }, [apiKey, origin, destination, waypoints, mapType]);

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
// Global types are defined in client/src/types/google-maps.d.ts