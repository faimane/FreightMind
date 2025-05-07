import React, { useEffect, useState, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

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

// Cache Google Maps loader to avoid multiple instances
let loaderInstance: Loader | null = null;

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
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load Google Maps API
  useEffect(() => {
    if (!loaderInstance) {
      // We'll fetch the API key from our server to avoid exposing it in client-side code
      fetch('/api/config/maps')
        .then(response => response.json())
        .then(data => {
          if (!data.googleMapsApiKey) {
            console.error("No Google Maps API key provided by server");
            setError("No Google Maps API key available");
            return;
          }
          
          console.log("Successfully received Google Maps API key from server");
          
          // Create loader with API key from server
          loaderInstance = new Loader({
            apiKey: data.googleMapsApiKey,
            version: "weekly",
            libraries: ["places", "geometry", "marker"]
          });
          
          // Load Google Maps API
          return loaderInstance.load();
        })
        .then(google => {
          if (google) setIsLoaded(true);
        })
        .catch(err => {
          console.error("Error fetching Google Maps API key or loading API:", err);
          setError("Failed to load Google Maps API");
        });
    }
  }, []);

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
    if (isLoaded && mapInstanceRef.current) {
      const map = mapInstanceRef.current;
      
      // Clear existing markers (in a real app, you'd track and update them)
      // For simplicity, we're recreating them
      
      // Add new markers
      markers.forEach(marker => {
        try {
          new google.maps.Marker({
            position: marker.position,
            map,
            title: marker.title,
            icon: marker.icon,
            label: marker.label
          });
        } catch (err) {
          console.error("Error adding marker", err);
        }
      });
    }
  }, [isLoaded, markers]);

  // Add routes when they change
  useEffect(() => {
    if (isLoaded && mapInstanceRef.current) {
      const map = mapInstanceRef.current;
      
      // Add routes
      routes.forEach(route => {
        try {
          const directionsService = new google.maps.DirectionsService();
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
              console.error("Directions request failed:", status);
              
              // If directions fail, at least show a line
              const path = [
                new google.maps.LatLng(route.origin.lat, route.origin.lng),
                ...(route.waypoints?.map(wp => new google.maps.LatLng(wp.lat, wp.lng)) || []),
                new google.maps.LatLng(route.destination.lat, route.destination.lng)
              ];
              
              new google.maps.Polyline({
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
          console.error("Error adding route", err);
        }
      });
    }
  }, [isLoaded, routes]);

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

  return (
    <div className={`relative ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-gray-500">Loading map...</div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full rounded-md"></div>
    </div>
  );
}