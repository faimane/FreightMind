import { useState, useEffect, useCallback, useRef } from "react";
import { GoogleMap, useJsApiLoader, Marker, DirectionsService, DirectionsRenderer } from "@react-google-maps/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, Map } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";

interface ShipmentForMap {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
}

interface MultiShipmentMapGoogleProps {
  shipments: ShipmentForMap[];
  className?: string;
  title?: string;
  description?: string;
  centered?: boolean;
}

const containerStyle = {
  width: '100%',
  height: '500px'
};

const defaultOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
};

export default function MultiShipmentMapGoogle({ 
  shipments, 
  className, 
  title = "Shipment Routes", 
  description = "Interactive map showing all active shipment routes",
  centered = true 
}: MultiShipmentMapGoogleProps) {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [selectedShipmentIndex, setSelectedShipmentIndex] = useState<number>(0);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  const [center, setCenter] = useState<{lat: number, lng: number}>({ lat: 39.8283, lng: -98.5795 }); // Center of US
  const [shipmentCoords, setShipmentCoords] = useState<Array<{
    trackingNumber: string;
    origin: {lat: number, lng: number};
    destination: {lat: number, lng: number};
  }>>([]);
  
  // Fetch Google Maps API key from the server
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('Google Maps API key is missing');
        }
        
        setApiKey(data.apiKey);
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        setMapError((error as Error).message);
        setIsLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);
  
  // Geocode all shipment addresses
  useEffect(() => {
    if (!apiKey || shipments.length === 0) return;
    
    const fetchAllShipmentCoordinates = async () => {
      setIsLoading(true);
      
      try {
        const shipmentCoordsPromises = shipments.map(async (shipment) => {
          // Fetch route data for this shipment
          const originResponse = await apiRequest('GET', `/api/locations?query=${encodeURIComponent(shipment.origin)}`);
          const destinationResponse = await apiRequest('GET', `/api/locations?query=${encodeURIComponent(shipment.destination)}`);
          
          if (!originResponse.ok || !destinationResponse.ok) {
            throw new Error(`Failed to geocode addresses for shipment ${shipment.trackingNumber}`);
          }
          
          const originData = await originResponse.json();
          const destinationData = await destinationResponse.json();
          
          return {
            trackingNumber: shipment.trackingNumber,
            origin: { lat: originData.lat, lng: originData.lng },
            destination: { lat: destinationData.lat, lng: destinationData.lng }
          };
        });
        
        const coords = await Promise.all(shipmentCoordsPromises);
        setShipmentCoords(coords);
        
        // If we have coordinates, get directions for the first shipment
        if (coords.length > 0) {
          // Set center point between origin and destination of first shipment
          const centerLat = (coords[0].origin.lat + coords[0].destination.lat) / 2;
          const centerLng = (coords[0].origin.lng + coords[0].destination.lng) / 2;
          setCenter({ lat: centerLat, lng: centerLng });
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching coordinates:', error);
        setMapError('Failed to load shipment routes. Please try again later.');
        setIsLoading(false);
      }
    };
    
    fetchAllShipmentCoordinates();
  }, [apiKey, shipments]);
  
  // Request directions
  const requestDirections = useCallback((origin: {lat: number, lng: number}, destination: {lat: number, lng: number}) => {
    if (!origin || !destination) return;
    
    const directionsService = new google.maps.DirectionsService();
    
    directionsService.route(
      {
        origin: origin,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
          setDirectionsError(null);
        } else {
          setDirectionsError(`Directions request failed: ${status}`);
          console.error('Directions request failed:', status);
        }
      }
    );
  }, []);
  
  // Handle shipment selection change
  const handleShipmentChange = (value: string) => {
    const index = parseInt(value);
    setSelectedShipmentIndex(index);
    
    if (shipmentCoords[index]) {
      const { origin, destination } = shipmentCoords[index];
      
      // Request new directions
      requestDirections(origin, destination);
      
      // Update map center
      const centerLat = (origin.lat + destination.lat) / 2;
      const centerLng = (origin.lng + destination.lng) / 2;
      setCenter({ lat: centerLat, lng: centerLng });
    }
  };
  
  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_transit':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'delayed':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Use a default API key if not available
  const mapsApiKey = apiKey || 'AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI';
  
  // Only initialize once with the same API key
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: mapsApiKey,
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const onMapLoad = (map: google.maps.Map) => {
    mapRef.current = map;

    // When map loads and we have coordinates, initialize directions
    if (shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex]) {
      const { origin, destination } = shipmentCoords[selectedShipmentIndex];
      requestDirections(origin, destination);
    }
  };
  
  if (!apiKey) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="p-4">
          <Skeleton className={cn("w-full rounded-md", centered ? "mx-auto" : "", {
            "h-80": !className?.includes("h-")
          })} />
        </CardContent>
      </Card>
    );
  }
  
  if (mapError) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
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
  
  if (shipments.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Map className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No shipments available</h3>
            <p className="text-sm text-muted-foreground">
              There are no active shipments to display on the map.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          
          {shipments.length > 1 && (
            <Select
              value={selectedShipmentIndex.toString()}
              onValueChange={handleShipmentChange}
            >
              <SelectTrigger className="w-full md:w-[250px]">
                <SelectValue placeholder="Select a shipment" />
              </SelectTrigger>
              <SelectContent>
                {shipments.map((shipment, index) => (
                  <SelectItem key={shipment.trackingNumber} value={index.toString()}>
                    <div className="flex items-center justify-between w-full">
                      <span>#{shipment.trackingNumber}</span>
                      <Badge className={cn("ml-2", getStatusBadgeClass(shipment.status))}>
                        {shipment.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading || !isLoaded ? (
          <div className="h-[500px] flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading map...</p>
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={5}
            options={defaultOptions}
            onLoad={onMapLoad}
          >
            {shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex] && (
              <>
                <Marker
                  position={shipmentCoords[selectedShipmentIndex].origin}
                  label={{ text: "A", color: "white" }}
                />
                <Marker
                  position={shipmentCoords[selectedShipmentIndex].destination}
                  label={{ text: "B", color: "white" }}
                />
              </>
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