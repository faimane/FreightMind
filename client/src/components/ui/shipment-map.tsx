import { useState, useEffect, useRef, useMemo } from "react";
import { GoogleMap, useJsApiLoader, Marker, DirectionsService, DirectionsRenderer } from "@react-google-maps/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";

interface ShipmentMapProps {
  origin: string;
  destination: string;
  className?: string;
  title?: string;
  centered?: boolean;
}

const containerStyle = {
  width: '100%',
  height: '350px'
};

const defaultOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
};

export default function ShipmentMap({ 
  origin, 
  destination, 
  className, 
  title = "Shipment Route", 
  centered = true 
}: ShipmentMapProps) {
  // Define all state hooks at the beginning to maintain consistent order
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  const [originCoords, setOriginCoords] = useState<{lat: number, lng: number} | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<{lat: number, lng: number} | null>(null);
  const [center, setCenter] = useState<{lat: number, lng: number} | null>(null);
  
  // Define refs
  const mapRef = useRef<google.maps.Map | null>(null);
  
  // Use Google Maps API key from environment variables via API
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string | null>(null);
  
  // Fetch API key from the server
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key');
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('Google Maps API key is not available');
        }
        setGoogleMapsApiKey(data.apiKey);
      } catch (err) {
        console.error('Error fetching API key:', err);
        setMapError('Failed to load map: API key not available. Please check environment variables.');
      }
    };
    
    fetchApiKey();
  }, []);
  
  // Google Maps API loading - using a consistent key
  const mapsApiKey = googleMapsApiKey || 'AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI';
  
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: mapsApiKey,
    googleMapsClientId: undefined,
  });

  // Map loading callback
  const onMapLoad = (map: google.maps.Map) => {
    mapRef.current = map;
  };
  
  // Geocode the origin and destination
  useEffect(() => {
    // We can proceed even without the fetched API key since we have a fallback
    if (!origin || !destination || !isLoaded) return;
    
    const fetchRouteData = async () => {
      try {
        setIsLoading(true);
        const response = await apiRequest('GET', `/api/routes?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch route data');
        }
        
        const data = await response.json();
        
        // Set coordinates for the markers
        setOriginCoords({
          lat: data.origin.lat,
          lng: data.origin.lng
        });
        
        setDestinationCoords({
          lat: data.destination.lat,
          lng: data.destination.lng
        });
        
        // Calculate center point between origin and destination
        const centerLat = (data.origin.lat + data.destination.lat) / 2;
        const centerLng = (data.origin.lng + data.destination.lng) / 2;
        setCenter({ lat: centerLat, lng: centerLng });
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching route data:', error);
        setMapError((error as Error).message);
        setIsLoading(false);
      }
    };
    
    fetchRouteData();
  }, [origin, destination, isLoaded]);
  
  // Handle directions request
  const directionsCallback = (
    result: google.maps.DirectionsResult | null,
    status: google.maps.DirectionsStatus
  ) => {
    if (status === google.maps.DirectionsStatus.OK && result) {
      setDirections(result);
      setDirectionsError(null);
    } else {
      setDirectionsError(`Directions request failed: ${status}`);
      console.error('Directions request failed:', status);
    }
  };
  
  // Render loading state
  if (loadError || !isLoaded) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Route from {origin} to {destination}</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <Skeleton className={cn("w-full rounded-md", centered ? "mx-auto" : "", {
            "h-80": !className?.includes("h-")
          })} />
        </CardContent>
      </Card>
    );
  }
  
  // Render error state
  if (mapError) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Route from {origin} to {destination}</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{mapError}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Route from {origin} to {destination}</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="h-[350px] flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading map...</p>
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center || undefined}
            zoom={5}
            options={defaultOptions}
            onLoad={onMapLoad}
          >
            {originCoords && <Marker 
              position={originCoords} 
              label={{ text: "A", color: "white" }}
            />}
            
            {destinationCoords && <Marker 
              position={destinationCoords} 
              label={{ text: "B", color: "white" }}
            />}
            
            {originCoords && destinationCoords && !directions && (
              <DirectionsService
                options={{
                  destination: destinationCoords,
                  origin: originCoords,
                  travelMode: google.maps.TravelMode.DRIVING
                }}
                callback={directionsCallback}
              />
            )}
            
            {directions && (
              <DirectionsRenderer
                options={{
                  directions: directions,
                  suppressMarkers: true // We're using our own markers
                }}
              />
            )}
          </GoogleMap>
        )}
        
        {directionsError && (
          <Alert variant="destructive" className="mt-4 mx-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{directionsError}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}