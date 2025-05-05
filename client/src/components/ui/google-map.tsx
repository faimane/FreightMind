import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { useQuery } from '@tanstack/react-query';

const containerStyle = {
  width: '100%',
  height: '400px'
};

const defaultCenter = {
  lat: 39.8283,
  lng: -98.5795 // Center of the US
};

// Keep this array static to avoid reloading issues
const libraries = ['maps'];

interface GoogleMapComponentProps {
  origin: { lat: number; lng: number; name: string } | null;
  destination: { lat: number; lng: number; name: string } | null;
  className?: string;
  height?: string;
}

export function GoogleMapComponent({ 
  origin, 
  destination, 
  className, 
  height = '400px' 
}: GoogleMapComponentProps) {
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  
  // Fetch the API key from the server
  const { data, isLoading: isKeyLoading } = useQuery<{ apiKey: string }>({
    queryKey: ['/api/maps/key'],
    enabled: true
  });
  
  // Only load the Maps API once we have the key from the server
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: data?.apiKey || '',
    // Only include libraries if we have the key to prevent double-loading
    ...(data?.apiKey ? { libraries: ["maps"] } : {})
  });

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  React.useEffect(() => {
    if (isLoaded && origin && destination) {
      const directionsService = new google.maps.DirectionsService();
      
      directionsService.route(
        {
          origin: { lat: origin.lat, lng: origin.lng },
          destination: { lat: destination.lat, lng: destination.lng },
          travelMode: google.maps.TravelMode.DRIVING
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK) {
            setDirections(result);
          } else {
            console.error(`error fetching directions ${status}`);
          }
        }
      );
    }
  }, [isLoaded, origin, destination]);

  // Don't render the map until we have the API key and the API is loaded
  if (isKeyLoading || !data?.apiKey || !isLoaded) {
    return <div className="flex items-center justify-center p-6 bg-gray-100 rounded-md" style={{ height }}>Loading Maps...</div>;
  }

  return (
    <div className={`rounded-lg overflow-hidden ${className}`} style={{ height }}>
      <GoogleMap
        mapContainerStyle={{width: '100%', height: '100%'}}
        center={origin || defaultCenter}
        zoom={5}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true
        }}
      >
        {origin && <Marker position={{ lat: origin.lat, lng: origin.lng }} title={origin.name} />}
        {destination && <Marker position={{ lat: destination.lat, lng: destination.lng }} title={destination.name} />}
        
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: '#0066FF',
                strokeWeight: 4
              }
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}