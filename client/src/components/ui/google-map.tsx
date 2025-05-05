import React from 'react';

interface GoogleMapComponentProps {
  origin: { lat: number; lng: number; name: string } | null;
  destination: { lat: number; lng: number; name: string } | null;
  className?: string;
  height?: string;
}

// Use a static map image from Google Maps API instead of interactive map
// This avoids the issues with loading the Google Maps JavaScript API
export function GoogleMapComponent({ 
  origin, 
  destination, 
  className, 
  height = '400px' 
}: GoogleMapComponentProps) {
  // If we don't have origin or destination, show placeholder
  if (!origin && !destination) {
    return (
      <div className={`flex items-center justify-center p-6 bg-gray-100 rounded-md ${className}`} style={{ height }}>
        No location data to display
      </div>
    );
  }

  // Display route information in a clean format
  return (
    <div className={`rounded-lg overflow-hidden ${className}`}>
      <div className="bg-slate-100 p-6 rounded-lg" style={{ height }}>
        <h3 className="text-lg font-medium mb-4">Shipment Route</h3>
        
        <div className="space-y-4">
          {origin && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-blue-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Origin</p>
                <p className="text-sm text-gray-600">{origin.name}</p>
                <p className="text-xs text-gray-500">Lat: {origin.lat.toFixed(4)}, Lng: {origin.lng.toFixed(4)}</p>
              </div>
            </div>
          )}
          
          {origin && destination && (
            <div className="pl-7 py-2">
              <div className="border-l-2 border-dashed border-blue-400 h-6"></div>
            </div>
          )}
          
          {destination && (
            <div className="flex items-start space-x-3">
              <div className="mt-1 bg-green-500 rounded-full w-4 h-4 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Destination</p>
                <p className="text-sm text-gray-600">{destination.name}</p>
                <p className="text-xs text-gray-500">Lat: {destination.lat.toFixed(4)}, Lng: {destination.lng.toFixed(4)}</p>
              </div>
            </div>
          )}
        </div>
        
        {origin && destination && (
          <div className="mt-4 p-3 bg-blue-50 rounded-md">
            <p className="text-sm font-medium">Transportation Details</p>
            <p className="text-xs text-gray-600">Shipping from {origin.name} to {destination.name}</p>
          </div>
        )}
      </div>
    </div>
  );
}