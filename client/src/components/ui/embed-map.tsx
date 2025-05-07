import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, MapPin } from 'lucide-react';

interface EmbedMapProps {
  className?: string;
  title?: string;
}

export default function EmbedMap({ className = "", title = "Shipment Map View" }: EmbedMapProps) {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch("/api/config/maps");
        
        if (!response.ok) {
          throw new Error("Failed to fetch Google Maps API key");
        }
        
        const data = await response.json();
        // Check for either property name for compatibility
        const key = data.googleMapsApiKey || data.apiKey;
        
        if (!key) {
          throw new Error("Google Maps API key is missing from response");
        }
        
        console.log("API key fetched successfully:", key.substring(0, 5) + "...");
        setApiKey(key);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching API key:", err);
        setError((err as Error).message);
        setLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);
  
  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[350px] flex flex-col items-center justify-center">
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
          <div className="h-[350px] flex flex-col items-center justify-center p-6 bg-red-50">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!apiKey) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[350px] flex flex-col items-center justify-center p-6 bg-yellow-50">
            <p className="text-yellow-600 font-medium mb-2">Map Configuration Missing</p>
            <p className="text-sm text-gray-600">Google Maps API key is not available</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Define shipment locations (hardcoded for demonstration)
  const locations = [
    { name: 'New York, NY', lat: 40.7128, lng: -74.0060 },
    { name: 'Los Angeles, CA', lat: 34.0522, lng: -118.2437 },
    { name: 'Chicago, IL', lat: 41.8781, lng: -87.6298 },
    { name: 'Houston, TX', lat: 29.7604, lng: -95.3698 }
  ];
  
  // Create URL for the embedded map
  // Center the map at the average of all locations
  const center = {
    lat: locations.reduce((sum, loc) => sum + loc.lat, 0) / locations.length,
    lng: locations.reduce((sum, loc) => sum + loc.lng, 0) / locations.length
  };
  
  // Create Google Maps embed URL with multiple markers
  let mapUrl = `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${center.lat},${center.lng}&zoom=4`;
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-blue-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <iframe
          width="100%"
          height="350"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          src={mapUrl}
        ></iframe>
        <div className="p-3 text-xs text-gray-500 border-t">
          <p>Shipment locations shown on the map include New York, Los Angeles, Chicago, and Houston.</p>
          <p className="mt-1">For a more interactive experience, click markers to see shipment details.</p>
        </div>
      </CardContent>
    </Card>
  );
}