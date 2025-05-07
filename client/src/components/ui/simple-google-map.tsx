import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '400px'
};

interface SimpleGoogleMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{ position: { lat: number; lng: number }; title: string }>;
  className?: string;
}

export default function SimpleGoogleMap({
  center = { lat: -3.745, lng: -38.523 },
  zoom = 10,
  markers = [],
  className = ''
}: SimpleGoogleMapProps) {
  const [apiKey, setApiKey] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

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
    <div className={`${className}`}>
      <LoadScript googleMapsApiKey={apiKey}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={zoom}
        >
          {/* Default marker at center if no markers provided */}
          {markers.length === 0 ? (
            <Marker position={center} />
          ) : (
            // Render all provided markers
            markers.map((marker, index) => (
              <Marker 
                key={`marker-${index}`}
                position={marker.position}
                title={marker.title}
              />
            ))
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}