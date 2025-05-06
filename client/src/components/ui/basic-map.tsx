import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, MapPin } from 'lucide-react';

type Shipment = {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
};

type LatLng = { lat: number; lng: number; name: string };

interface BasicMapProps {
  shipments: Shipment[];
  className?: string;
  title?: string;
}

// Simplified map coordinates for common cities
const cityCoordinates: Record<string, LatLng> = {
  'New York': { lat: 40.7128, lng: -74.0060, name: 'New York' },
  'Los Angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles' },
  'Chicago': { lat: 41.8781, lng: -87.6298, name: 'Chicago' },
  'Houston': { lat: 29.7604, lng: -95.3698, name: 'Houston' },
  'Phoenix': { lat: 33.4484, lng: -112.0740, name: 'Phoenix' },
  'Philadelphia': { lat: 39.9526, lng: -75.1652, name: 'Philadelphia' },
  'San Antonio': { lat: 29.4241, lng: -98.4936, name: 'San Antonio' },
  'San Diego': { lat: 32.7157, lng: -117.1611, name: 'San Diego' },
  'Dallas': { lat: 32.7767, lng: -96.7970, name: 'Dallas' },
  'San Francisco': { lat: 37.7749, lng: -122.4194, name: 'San Francisco' },
  'Austin': { lat: 30.2672, lng: -97.7431, name: 'Austin' },
  'Seattle': { lat: 47.6062, lng: -122.3321, name: 'Seattle' },
  'Denver': { lat: 39.7392, lng: -104.9903, name: 'Denver' },
  'Boston': { lat: 42.3601, lng: -71.0589, name: 'Boston' },
  'Atlanta': { lat: 33.7490, lng: -84.3880, name: 'Atlanta' },
  'Miami': { lat: 25.7617, lng: -80.1918, name: 'Miami' },
};

export default function BasicMap({ shipments, className = "", title = "Shipment Map" }: BasicMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Get coordinates for a city name
  const getCoordinates = (cityName: string): LatLng => {
    // Try to find the city in our predefined coordinates
    for (const key in cityCoordinates) {
      if (cityName.includes(key)) {
        return cityCoordinates[key];
      }
    }
    
    // If we don't have coordinates, return default (center of US)
    console.warn(`No coordinates found for ${cityName}, using default`);
    return { lat: 39.8283, lng: -98.5795, name: cityName.split(',')[0] };
  };
  
  useEffect(() => {
    // Don't try to load map if there are no shipments
    if (shipments.length === 0 || !mapRef.current) {
      setLoading(false);
      return;
    }
    
    // Fetch Google Maps API key
    const getApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key');
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        return data.apiKey;
      } catch (err) {
        console.error('Error fetching API key:', err);
        setError('Failed to load map: API key error');
        setLoading(false);
        return null;
      }
    };
    
    // Create a direct implementation, avoid callbacks
    const initMap = (apiKey: string) => {
      // Load the Google Maps API directly
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
      script.onload = () => {
        try {
          if (!mapRef.current || !window.google) {
            throw new Error('Map initialization failed');
          }
          
          // Create the map
          const mapOptions = {
            center: { lat: 39.8283, lng: -98.5795 }, // Center of US
            zoom: 4,
            mapTypeId: 'roadmap',
            fullscreenControl: false,
            mapTypeControl: false,
            streetViewControl: false,
            zoomControl: true,
          };
          
          // @ts-ignore - Google Maps types
          const map = new window.google.maps.Map(mapRef.current, mapOptions);
          
          // Create bounds to fit all markers
          // @ts-ignore - Google Maps types
          const bounds = new window.google.maps.LatLngBounds();
          
          // Add markers for each shipment
          shipments.forEach((shipment) => {
            const origin = getCoordinates(shipment.origin);
            const destination = getCoordinates(shipment.destination);
            
            // Origin marker
            // @ts-ignore - Google Maps types
            const originMarker = new window.google.maps.Marker({
              position: { lat: origin.lat, lng: origin.lng },
              map,
              title: `Origin: ${origin.name}`,
              // @ts-ignore - Google Maps types
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                fillColor: '#3b82f6', // Blue
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
            });
            
            // Destination marker
            // @ts-ignore - Google Maps types
            const destinationMarker = new window.google.maps.Marker({
              position: { lat: destination.lat, lng: destination.lng },
              map,
              title: `Destination: ${destination.name}`,
              // @ts-ignore - Google Maps types
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                fillColor: '#ef4444', // Red
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
            });
            
            // Add info windows
            // @ts-ignore - Google Maps types
            const originInfo = new window.google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                  <p style="margin: 0; font-size: 12px;">Origin: ${origin.name}</p>
                  <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                </div>
              `
            });
            
            // @ts-ignore - Google Maps types
            const destinationInfo = new window.google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                  <p style="margin: 0; font-size: 12px;">Destination: ${destination.name}</p>
                  <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                </div>
              `
            });
            
            // Add click listeners
            originMarker.addListener('click', () => {
              originInfo.open(map, originMarker);
            });
            
            destinationMarker.addListener('click', () => {
              destinationInfo.open(map, destinationMarker);
            });
            
            // Extend bounds to include both markers
            bounds.extend({ lat: origin.lat, lng: origin.lng });
            bounds.extend({ lat: destination.lat, lng: destination.lng });
          });
          
          // Fit map to bounds
          if (!bounds.isEmpty()) {
            map.fitBounds(bounds);
            
            // Add a small zoom out to give context
            // @ts-ignore - Google Maps types
            window.google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
              const zoom = map.getZoom();
              if (zoom && zoom > 2) map.setZoom(zoom - 1);
            });
          }
          
          setLoading(false);
        } catch (err) {
          console.error('Error initializing map:', err);
          setError('Map initialization error');
          setLoading(false);
        }
      };
      
      script.onerror = () => {
        console.error('Failed to load Google Maps API');
        setError('Failed to load Google Maps API');
        setLoading(false);
      };
      
      document.head.appendChild(script);
    };
    
    // Execute the map loading
    getApiKey().then(apiKey => {
      if (apiKey) {
        initMap(apiKey);
      }
    });
    
    // Cleanup
    return () => {
      const script = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
      if (script) {
        script.remove();
      }
    };
  }, [shipments]);
  
  if (shipments.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
            No shipments to display on the map
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] flex flex-col items-center justify-center">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600">Loading map...</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] flex flex-col items-center justify-center p-6 bg-red-50">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-blue-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div ref={mapRef} className="h-[350px] w-full border-t"></div>
      </CardContent>
    </Card>
  );
}