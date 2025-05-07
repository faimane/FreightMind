import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, DirectionsService, DirectionsRenderer } from '@react-google-maps/api';

interface LatLng {
  lat: number;
  lng: number;
}

interface MapMarker {
  position: LatLng;
  title: string;
  icon?: string;
  label?: string;
}

interface MapRoute {
  origin: LatLng;
  destination: LatLng;
  status: string;
  waypoints?: LatLng[];
}

interface ReactGoogleMapProps {
  markers?: MapMarker[];
  routes?: MapRoute[];
  center?: LatLng;
  zoom?: number;
  className?: string;
  onMapLoaded?: (map: google.maps.Map) => void;
}

const containerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = { lat: 37.7749, lng: -122.4194 }; // San Francisco

export default function ReactGoogleMap({
  markers = [],
  routes = [],
  center = defaultCenter,
  zoom = 4,
  className = "",
  onMapLoaded
}: ReactGoogleMapProps) {
  const [apiKey, setApiKey] = useState<string>('');
  const [directionsResponses, setDirectionsResponses] = useState<google.maps.DirectionsResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  // Fetch the API key from the server
  useEffect(() => {
    async function fetchApiKey() {
      try {
        console.log("Fetching Google Maps API key from server");
        const response = await fetch('/api/config/maps');
        
        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.googleMapsApiKey) {
          throw new Error("No Google Maps API key available");
        }
        
        setApiKey(data.googleMapsApiKey);
      } catch (err: any) {
        console.error("Error fetching Google Maps API key:", err);
        setError(err.message || "Failed to load Google Maps API key");
      }
    }
    
    fetchApiKey();
  }, []);

  // Calculate directions when routes or map changes
  useEffect(() => {
    if (!map || routes.length === 0) return;

    // Reset directions
    setDirectionsResponses([]);

    // Process each route
    routes.forEach((route, index) => {
      const directionsService = new google.maps.DirectionsService();
      
      directionsService.route({
        origin: new google.maps.LatLng(route.origin.lat, route.origin.lng),
        destination: new google.maps.LatLng(route.destination.lat, route.destination.lng),
        waypoints: route.waypoints?.map(wp => ({
          location: new google.maps.LatLng(wp.lat, wp.lng),
          stopover: true
        })) || [],
        travelMode: google.maps.TravelMode.DRIVING,
      }, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirectionsResponses(prev => [...prev, result]);
        } else {
          console.error(`Error fetching directions for route ${index}:`, status);
        }
      });
    });
  }, [map, routes]);

  const handleMapLoad = (map: google.maps.Map) => {
    setMap(map);
    if (onMapLoaded) {
      onMapLoaded(map);
    }
  };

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

  if (!apiKey) {
    return (
      <div className={`relative ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-md">
          <div className="text-gray-500">Loading map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className} min-h-[300px]`}>
      <LoadScript googleMapsApiKey={apiKey} libraries={["places", "geometry"]}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={zoom}
          options={{
            mapTypeControl: false,
            fullscreenControl: false,
            streetViewControl: false,
            zoomControl: true,
          }}
          onLoad={handleMapLoad}
        >
          {/* Render markers */}
          {markers.map((marker, index) => (
            <Marker
              key={`marker-${index}`}
              position={marker.position}
              title={marker.title}
              icon={marker.icon}
              label={marker.label}
            />
          ))}

          {/* Render directions */}
          {directionsResponses.map((response, index) => {
            const route = routes[index];
            return (
              <DirectionsRenderer
                key={`route-${index}`}
                directions={response}
                options={{
                  suppressMarkers: true, // We're handling markers separately
                  polylineOptions: {
                    strokeColor: 
                      route.status === 'in_transit' ? '#3b82f6' : 
                      route.status === 'delivered' ? '#10b981' : 
                      route.status === 'delayed' ? '#f59e0b' : 
                      '#9ca3af',
                    strokeWeight: 4,
                    strokeOpacity: 0.8,
                  }
                }}
              />
            );
          })}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}