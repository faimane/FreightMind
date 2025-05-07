import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

// Single loader instance shared across component instances
const loaderPromise: { 
  instance: Loader | null;
  loading: boolean;
  promise: Promise<typeof google> | null;
} = {
  instance: null,
  loading: false,
  promise: null
};

interface LatLng {
  lat: number;
  lng: number;
}

interface MapMarker {
  position: LatLng;
  title: string;
  icon?: string | google.maps.Icon;
  label?: string | {
    text: string;
    color: string;
  };
}

interface MapRoute {
  origin: LatLng;
  destination: LatLng;
  status: string;
  waypoints?: LatLng[];
}

interface GoogleMapsProps {
  markers?: MapMarker[];
  routes?: MapRoute[];
  center?: LatLng;
  zoom?: number;
  className?: string;
  onMapLoaded?: (map: google.maps.Map) => void;
}

const defaultCenter = { lat: 37.7749, lng: -122.4194 }; // San Francisco

export default function GoogleMaps({
  markers = [],
  routes = [],
  center = defaultCenter,
  zoom = 4,
  className = "",
  onMapLoaded
}: GoogleMapsProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const directionsRef = useRef<{
    service: google.maps.DirectionsService | null;
    renderers: google.maps.DirectionsRenderer[];
  }>({ service: null, renderers: [] });
  
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load Google Maps API (shared across component instances)
  useEffect(() => {
    async function loadMapsApi() {
      // If already loading or loaded, use the existing promise
      if (loaderPromise.loading && loaderPromise.promise) {
        try {
          await loaderPromise.promise;
          setIsLoaded(true);
        } catch (err) {
          console.error("Failed to load Google Maps API:", err);
          setError("Failed to load Google Maps API. Please try refreshing the page.");
        }
        return;
      }
      
      // If not loading, start the loading process
      loaderPromise.loading = true;
      
      try {
        console.log("Fetching Google Maps API key from server...");
        // Fetch API key from server
        const response = await fetch('/api/config/maps');
        
        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.googleMapsApiKey) {
          throw new Error("No Google Maps API key available");
        }
        
        console.log("Successfully received Google Maps API key");
        
        // Create loader with API key from server
        loaderPromise.instance = new Loader({
          apiKey: data.googleMapsApiKey,
          version: "weekly",
          libraries: ["places", "geometry", "marker"]
        });
        
        // Store the promise to be reused
        loaderPromise.promise = loaderPromise.instance.load();
        
        // Load Google Maps API
        await loaderPromise.promise;
        console.log("Google Maps API loaded successfully");
        setIsLoaded(true);
      } catch (err: any) {
        console.error("Error loading Google Maps:", err);
        setError(err.message || "Failed to load Google Maps. Please check your API key.");
        loaderPromise.loading = false;
        loaderPromise.promise = null;
      }
    }
    
    loadMapsApi();
    
    // Cleanup function
    return () => {
      // Clear markers and directions on unmount
      clearMapElements();
    };
  }, []);

  // Clear map elements when component unmounts or updates
  const clearMapElements = () => {
    // Clear markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    
    // Clear directions renderers
    directionsRef.current.renderers.forEach(renderer => renderer.setMap(null));
    directionsRef.current.renderers = [];
  };

  // Initialize map when API is loaded and ref is ready
  useEffect(() => {
    if (isLoaded && mapRef.current && !mapInstanceRef.current) {
      try {
        const map = new google.maps.Map(mapRef.current, {
          center,
          zoom,
          mapId: 'DEMO_MAP_ID', // Optional: for advanced markers
          mapTypeControl: false,
          fullscreenControl: false,
          streetViewControl: false,
          zoomControl: true,
        });
        
        mapInstanceRef.current = map;
        directionsRef.current.service = new google.maps.DirectionsService();
        
        if (onMapLoaded) {
          onMapLoaded(map);
        }
      } catch (err) {
        console.error("Error initializing map", err);
        setError("Failed to initialize map.");
      }
    }
  }, [isLoaded, center, zoom, onMapLoaded]);

  // Update markers when they change
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return;
    
    const map = mapInstanceRef.current;
    
    // Clear existing markers
    clearMapElements();
    
    // Add new markers
    try {
      markers.forEach(marker => {
        try {
          const newMarker = new google.maps.Marker({
            position: marker.position,
            map,
            title: marker.title,
            icon: marker.icon,
            label: marker.label
          });
          
          markersRef.current.push(newMarker);
        } catch (err) {
          console.error(`Error adding marker for ${marker.title}:`, err);
        }
      });
    } catch (err) {
      console.error("Error updating markers:", err);
    }
  }, [isLoaded, markers]);

  // Add routes when they change
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || !directionsRef.current.service) return;
    
    const map = mapInstanceRef.current;
    const directionsService = directionsRef.current.service;
    
    // Clear existing directions renderers
    directionsRef.current.renderers.forEach(renderer => renderer.setMap(null));
    directionsRef.current.renderers = [];
    
    // Add routes
    routes.forEach((route, index) => {
      try {
        const directionsRenderer = new google.maps.DirectionsRenderer({
          suppressMarkers: true, // We'll handle markers separately
          polylineOptions: {
            strokeColor: 
              route.status === 'in_transit' ? '#3b82f6' : 
              route.status === 'delivered' ? '#10b981' : 
              route.status === 'delayed' ? '#f59e0b' : 
              '#9ca3af',
            strokeWeight: 4,
            strokeOpacity: 0.8,
          }
        });
        
        directionsRenderer.setMap(map);
        directionsRef.current.renderers.push(directionsRenderer);
        
        // Convert waypoints if any
        const waypointsRequest = route.waypoints?.map(latLng => ({
          location: new google.maps.LatLng(latLng.lat, latLng.lng),
          stopover: true
        })) || [];
        
        directionsService.route({
          origin: new google.maps.LatLng(route.origin.lat, route.origin.lng),
          destination: new google.maps.LatLng(route.destination.lat, route.destination.lng),
          waypoints: waypointsRequest,
          travelMode: google.maps.TravelMode.DRIVING,
        }, (result, status) => {
          if (status === 'OK' && result) {
            directionsRenderer.setDirections(result);
          } else {
            // Handle different status codes with appropriate messages
            if (status === 'ZERO_RESULTS') {
              console.info(`Route ${index}: No route found between locations, using direct line.`);
            } else if (status === 'NOT_FOUND') {
              console.warn(`Route ${index}: One or more locations not found.`);
            } else if (status === 'MAX_WAYPOINTS_EXCEEDED') {
              console.warn(`Route ${index}: Too many waypoints provided.`);
            } else if (status === 'INVALID_REQUEST') {
              console.error(`Route ${index}: Invalid request parameters.`);
            } else {
              console.error(`Route ${index}: Directions request failed:`, status);
            }
            
            // If directions fail, show a simple direct line instead
            const path = [
              new google.maps.LatLng(route.origin.lat, route.origin.lng),
              ...(route.waypoints?.map(wp => new google.maps.LatLng(wp.lat, wp.lng)) || []),
              new google.maps.LatLng(route.destination.lat, route.destination.lng)
            ];
            
            const fallbackLine = new google.maps.Polyline({
              path,
              geodesic: true,
              strokeColor: 
                route.status === 'in_transit' ? '#3b82f6' : 
                route.status === 'delivered' ? '#10b981' : 
                route.status === 'delayed' ? '#f59e0b' : 
                '#9ca3af',
              strokeOpacity: 0.8,
              strokeWeight: 4,
              map
            });
          }
        });
      } catch (err) {
        console.error(`Error adding route ${index}:`, err);
      }
    });
    
    // Return cleanup function
    return () => {
      directionsRef.current.renderers.forEach(renderer => {
        try {
          renderer.setMap(null);
        } catch (err) {
          console.error("Error clearing direction renderer:", err);
        }
      });
    };
  }, [isLoaded, routes]);

  // Render error state
  if (error) {
    return (
      <div className={`flex items-center justify-center bg-red-50 border border-red-200 rounded-md p-4 ${className}`}>
        <div className="text-red-600">
          <p className="font-medium">{error}</p>
          <p className="text-sm mt-1">Please check your Google Maps API key configuration.</p>
        </div>
      </div>
    );
  }

  // Render loading or map
  return (
    <div className={`relative ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-md">
          <div className="text-gray-500">Loading map...</div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full rounded-md"></div>
    </div>
  );
}