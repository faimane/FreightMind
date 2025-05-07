import React, { useMemo } from 'react';
import GoogleMaps from './google-maps';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
}

interface ShipmentMapProps {
  shipments: Shipment[];
  className?: string;
}

// Function to convert addresses to rough lat/lng
// In a real app, you'd use a proper geocoding API for this
const geocodeAddress = (address: string | null, index: number): { lat: number, lng: number } => {
  // Validate input to prevent errors
  if (!address) {
    // Return default coordinates (US center) if address is missing
    return { 
      lat: 39.8283 + (index * 0.01), 
      lng: -98.5795 - (index * 0.01) 
    };
  }
  
  try {
    // This is a very simplified deterministic geocoding function
    // It produces consistent coordinates based on the address string
    // Generate a hash from the address
    const hash = address.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Use the hash to produce a latitude between 25 and 49 (roughly US latitude range)
    const lat = 25 + (hash % 24) + (index * 0.05);
    
    // Use the hash to produce a longitude between -65 and -125 (roughly US longitude range)
    const lng = -65 - (hash % 60) - (index * 0.05);
    
    return { lat, lng };
  } catch (error) {
    console.warn(`Error geocoding address: ${address}`, error);
    // Fallback to default coordinates with slight offset based on index
    return { 
      lat: 39.8283 + (index * 0.01), 
      lng: -98.5795 - (index * 0.01) 
    };
  }
};

export default function ShipmentMap({ shipments = [], className = "" }: ShipmentMapProps) {
  // If no shipments or undefined, show empty state
  if (!shipments || shipments.length === 0) {
    return (
      <div className={`h-[230px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display
        </div>
      </div>
    );
  }
  
  // Generate simple markers and routes without Google Maps specifics
  const shipmentData = useMemo(() => {
    const markers: Array<{
      position: { lat: number, lng: number };
      title: string;
      label?: string;
      icon?: string;
    }> = [];
    
    const routes: Array<{
      origin: { lat: number, lng: number };
      destination: { lat: number, lng: number };
      status: string;
      waypoints?: Array<{ lat: number, lng: number }>;
    }> = [];
    
    // Process each shipment
    for (let i = 0; i < shipments.length; i++) {
      const shipment = shipments[i];
      
      // Generate origin and destination coordinates
      const origin = geocodeAddress(shipment.origin, i);
      const destination = geocodeAddress(shipment.destination, i + 100); // Offset to make destination different
      
      // Add origin marker
      markers.push({
        position: origin,
        title: `Origin: ${shipment.origin}`,
        label: 'A'
      });
      
      // Add destination marker
      markers.push({
        position: destination,
        title: `Destination: ${shipment.destination}`,
        label: 'B'
      });
      
      // Add route between them
      routes.push({
        origin,
        destination,
        status: shipment.status
      });
      
      // If it's an in-transit shipment, add a vehicle marker
      if (shipment.status === 'in_transit') {
        // Calculate a position along the route (60% of the way)
        const vehiclePos = {
          lat: origin.lat + (destination.lat - origin.lat) * 0.6,
          lng: origin.lng + (destination.lng - origin.lng) * 0.6,
        };
        
        markers.push({
          position: vehiclePos,
          title: `Shipment #${shipment.trackingNumber} in transit`,
          // Simple strings prevent type issues with google.maps objects
          icon: 'https://maps.google.com/mapfiles/kml/shapes/truck.png'
        });
      }
      
      // If it's a delayed shipment, add a warning marker
      if (shipment.status === 'delayed') {
        // Calculate a position along the route (40% of the way)
        const delayPos = {
          lat: origin.lat + (destination.lat - origin.lat) * 0.4,
          lng: origin.lng + (destination.lng - origin.lng) * 0.4,
        };
        
        markers.push({
          position: delayPos,
          title: `Shipment #${shipment.trackingNumber} delayed`,
          icon: 'https://maps.google.com/mapfiles/kml/shapes/caution.png'
        });
      }
    }
    
    return { markers, routes };
  }, [shipments]);
  
  // Destructure the memo result
  const { markers, routes } = shipmentData;
  
  // Calculate center point from all markers
  const center = useMemo(() => {
    if (markers.length === 0) return { lat: 37.7749, lng: -122.4194 }; // Default to San Francisco
    
    const totalLat = markers.reduce((sum, marker) => sum + marker.position.lat, 0);
    const totalLng = markers.reduce((sum, marker) => sum + marker.position.lng, 0);
    
    return {
      lat: totalLat / markers.length,
      lng: totalLng / markers.length
    };
  }, [markers]);
  
  return (
    <GoogleMaps
      className={`min-h-[300px] ${className}`}
      markers={markers}
      routes={routes}
      center={center}
      zoom={4}
    />
  );
}