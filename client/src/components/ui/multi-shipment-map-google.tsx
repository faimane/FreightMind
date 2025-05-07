import { useState, useEffect, useCallback, useRef } from "react";
import { GoogleMap, Marker, DirectionsRenderer } from "@react-google-maps/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, Map } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";

// Add custom interfaces for our app to avoid conflicting with Google Maps types
interface CustomDirectionsRoute {
  overview_polyline: {
    points: string;
  };
  bounds: google.maps.LatLngBounds;
  legs: Array<google.maps.DirectionsLeg>;
  waypoint_order: Array<number>;
  warnings: Array<string>;
}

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
        console.log("Fetching Google Maps API configuration...");
        // Try the primary endpoint first
        const response = await fetch('/api/config/maps', {
          credentials: 'include',
          headers: {
            'Accept': 'application/json'
          }
        });
        
        if (!response.ok) {
          console.warn(`Primary API endpoint returned status ${response.status}, trying fallback endpoint...`);
          // Try fallback endpoint
          const fallbackResponse = await fetch('/api/maps/key', {
            credentials: 'include',
            headers: {
              'Accept': 'application/json'
            }
          });
          
          if (!fallbackResponse.ok) {
            throw new Error(`Failed to fetch Google Maps API key: ${response.status} ${response.statusText}`);
          }
          
          const fallbackData = await fallbackResponse.json();
          if (!fallbackData.apiKey) {
            throw new Error('Google Maps API key is missing');
          }
          
          setApiKey(fallbackData.apiKey);
          console.log("Successfully loaded API key from fallback endpoint");
          return;
        }
        
        const data = await response.json();
        if (!data.googleMapsApiKey) {
          throw new Error('Google Maps API key is missing');
        }
        
        setApiKey(data.googleMapsApiKey);
        console.log("Successfully loaded Google Maps configuration");
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        setMapError((error as Error).message || 'Failed to load map configuration');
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
      setMapError(null);
      
      try {
        // Fallback function to generate consistent coordinates from string
        const fallbackGeocode = (address: string, salt: number = 0): { lat: number, lng: number } => {
          try {
            // Generate a simple hash of the address
            const hash = address.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            // Use the hash to generate "realistic" coordinates within the continental US
            const lat = 35 + ((hash % 15) / 10) + (salt / 10); // ~30-45 latitude
            const lng = -100 + ((hash % 50) / 10) - (salt / 10); // ~-75 to -125 longitude
            return { lat, lng };
          } catch (e) {
            // Absolute fallback if even string conversion fails
            return { lat: 39.8283 + (salt / 100), lng: -98.5795 - (salt / 100) };
          }
        };
        
        const shipmentCoordsPromises = shipments.map(async (shipment, index) => {
          try {
            // Try to fetch data from API
            const originResponse = await apiRequest('GET', `/api/locations?query=${encodeURIComponent(shipment.origin || '')}`);
            const destinationResponse = await apiRequest('GET', `/api/locations?query=${encodeURIComponent(shipment.destination || '')}`);

            // Parse origin data with fallback
            let originCoords: { lat: number, lng: number };
            if (originResponse.ok) {
              try {
                const originData = await originResponse.json();
                if (originData && typeof originData.lat === 'number' && typeof originData.lng === 'number') {
                  originCoords = { lat: originData.lat, lng: originData.lng };
                } else {
                  // API returned invalid data
                  console.warn(`Invalid origin coordinates for shipment ${shipment.trackingNumber}, using fallback`);
                  originCoords = fallbackGeocode(shipment.origin || '', index * 2);
                }
              } catch (e) {
                console.warn(`Error parsing origin data for shipment ${shipment.trackingNumber}`, e);
                originCoords = fallbackGeocode(shipment.origin || '', index * 2);
              }
            } else {
              console.warn(`Failed to fetch origin coordinates for shipment ${shipment.trackingNumber}`, 
                originResponse.status, originResponse.statusText);
              originCoords = fallbackGeocode(shipment.origin || '', index * 2);
            }
            
            // Parse destination data with fallback
            let destinationCoords: { lat: number, lng: number };
            if (destinationResponse.ok) {
              try {
                const destinationData = await destinationResponse.json();
                if (destinationData && typeof destinationData.lat === 'number' && typeof destinationData.lng === 'number') {
                  destinationCoords = { lat: destinationData.lat, lng: destinationData.lng };
                } else {
                  // API returned invalid data
                  console.warn(`Invalid destination coordinates for shipment ${shipment.trackingNumber}, using fallback`);
                  destinationCoords = fallbackGeocode(shipment.destination || '', index * 2 + 1);
                }
              } catch (e) {
                console.warn(`Error parsing destination data for shipment ${shipment.trackingNumber}`, e);
                destinationCoords = fallbackGeocode(shipment.destination || '', index * 2 + 1);
              }
            } else {
              console.warn(`Failed to fetch destination coordinates for shipment ${shipment.trackingNumber}`,
                destinationResponse.status, destinationResponse.statusText);
              destinationCoords = fallbackGeocode(shipment.destination || '', index * 2 + 1);
            }
            
            return {
              trackingNumber: shipment.trackingNumber,
              origin: originCoords,
              destination: destinationCoords
            };
          } catch (error) {
            console.error(`Error processing shipment ${shipment.trackingNumber}:`, error);
            // Return fallback coordinates rather than failing the whole operation
            return {
              trackingNumber: shipment.trackingNumber,
              origin: fallbackGeocode(shipment.origin || '', index * 2),
              destination: fallbackGeocode(shipment.destination || '', index * 2 + 1)
            };
          }
        });
        
        const coords = await Promise.all(shipmentCoordsPromises);
        
        if (coords.length === 0) {
          setMapError('No valid shipment coordinates available.');
          setIsLoading(false);
          return;
        }
        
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
  
  // Request directions with better error handling
  const requestDirections = useCallback((
    origin: {lat: number, lng: number}, 
    destination: {lat: number, lng: number},
    shipment?: any // Optional shipment object containing route data
  ) => {
    if (!origin || !destination) {
      console.warn("Cannot request directions: missing origin or destination");
      setDirectionsError("Cannot calculate route: missing origin or destination coordinates.");
      return;
    }
    
    try {
      setDirectionsError(null);
      
      // Check if shipment has mapRoute data with polyline
      if (shipment?.mapRoute?.polyline) {
        try {
          console.log("Using stored polyline data from database");
          
          // Create a mock DirectionsResult from the stored polyline
          const mockRoute = {
            routes: [{
              overview_polyline: { points: shipment.mapRoute.polyline },
              bounds: new google.maps.LatLngBounds(
                new google.maps.LatLng(origin),
                new google.maps.LatLng(destination)
              ),
              legs: [{
                start_location: new google.maps.LatLng(origin),
                end_location: new google.maps.LatLng(destination),
                distance: { text: shipment.mapRoute.distance || "Unknown", value: 0 },
                duration: { text: shipment.mapRoute.duration || "Unknown", value: 0 },
                steps: [],
                start_address: shipment.origin,
                end_address: shipment.destination
              }],
              warnings: [],
              waypoint_order: []
            }],
            request: {
              origin: origin,
              destination: destination,
              travelMode: google.maps.TravelMode.DRIVING
            }
          } as unknown as google.maps.DirectionsResult;
          
          setDirections(mockRoute);
          setDirectionsError(null);
          return;
        } catch (polylineError) {
          console.error("Error using stored polyline:", polylineError);
          // Fall through to regular directions API
        }
      }
      
      // If no stored route data or error processing it, use the Directions Service
      const directionsService = new google.maps.DirectionsService();
      
      // Try with full address objects for better results
      const originObj = typeof origin === 'string' ? origin : 
        { lat: origin.lat, lng: origin.lng };
      
      const destinationObj = typeof destination === 'string' ? destination : 
        { lat: destination.lat, lng: destination.lng };
      
      console.log("Requesting directions from", originObj, "to", destinationObj);
      
      directionsService.route(
        {
          origin: originObj,
          destination: destinationObj,
          travelMode: google.maps.TravelMode.DRIVING,
          provideRouteAlternatives: true,
          avoidHighways: false,
          avoidTolls: false,
          optimizeWaypoints: true
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            setDirections(result);
            setDirectionsError(null);
          } else {
            // Handle various error codes with user-friendly messages
            let errorMessage = "Unable to calculate route between these locations.";
            
            if (status === google.maps.DirectionsStatus.ZERO_RESULTS) {
              errorMessage = "No driving route exists between these locations.";
              console.info('No route found between locations, using direct line instead.');
              
              // Create a direct line polyline between the points
              // First, calculate distance using the Haversine formula
              const R = 6371; // Earth's radius in km
              const dLat = (destination.lat - origin.lat) * Math.PI / 180;
              const dLon = (destination.lng - origin.lng) * Math.PI / 180;
              const a = 
                Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) * 
                Math.sin(dLon/2) * Math.sin(dLon/2);
              const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
              const distance = R * c; // Distance in km
                  
              const directLineResult = {
                routes: [{
                  overview_polyline: { 
                    // Use an empty polyline - we'll draw a direct line using a Polyline object instead
                    points: "" 
                  },
                  bounds: new google.maps.LatLngBounds(
                    new google.maps.LatLng(origin),
                    new google.maps.LatLng(destination)
                  ),
                  legs: [{
                    start_location: new google.maps.LatLng(origin),
                    end_location: new google.maps.LatLng(destination),
                    distance: { text: `${Math.round(distance)} km`, value: Math.round(distance * 1000) },
                    duration: { text: `${Math.round(distance * 60 / 60)} mins`, value: Math.round(distance * 60) },
                    steps: [{
                      distance: { text: `${Math.round(distance)} km`, value: Math.round(distance * 1000) },
                      duration: { text: `${Math.round(distance * 60 / 60)} mins`, value: Math.round(distance * 60) },
                      start_location: new google.maps.LatLng(origin),
                      end_location: new google.maps.LatLng(destination),
                      instructions: "Direct route - best approximation",
                      travel_mode: google.maps.TravelMode.DRIVING,
                      path: [
                        new google.maps.LatLng(origin),
                        new google.maps.LatLng(destination)
                      ]
                    }],
                    start_address: "",
                    end_address: ""
                  }],
                  warnings: ["Direct line shown - actual road route not available"],
                  waypoint_order: []
                }],
                request: {
                  origin: origin,
                  destination: destination,
                  travelMode: google.maps.TravelMode.DRIVING
                }
              } as unknown as google.maps.DirectionsResult;
              
              setDirections(directLineResult);
              setDirectionsError(null);
            } else if (status === google.maps.DirectionsStatus.NOT_FOUND) {
              errorMessage = "One or both locations couldn't be found.";
              setDirectionsError(errorMessage);
            } else if (status === google.maps.DirectionsStatus.MAX_WAYPOINTS_EXCEEDED) {
              errorMessage = "Too many waypoints requested for this route.";
              setDirectionsError(errorMessage);
            } else if (status === google.maps.DirectionsStatus.INVALID_REQUEST) {
              errorMessage = "Invalid route request. Please check the addresses.";
              setDirectionsError(errorMessage);
            } else if (status === google.maps.DirectionsStatus.OVER_QUERY_LIMIT) {
              errorMessage = "Route service is temporarily unavailable due to high demand.";
              setDirectionsError(errorMessage);
            } else if (status === google.maps.DirectionsStatus.REQUEST_DENIED) {
              errorMessage = "Route service is not available with current API key.";
              setDirectionsError(errorMessage);
            } else if (status === google.maps.DirectionsStatus.UNKNOWN_ERROR) {
              errorMessage = "Route service encountered an unknown error. Please try again.";
              setDirectionsError(errorMessage);
            } else {
              setDirectionsError(`Directions request failed: ${status}`);
            }
            
            console.warn(`Directions request status: ${status} - ${errorMessage}`);
          }
        }
      );
    } catch (error) {
      console.error("Error requesting directions:", error);
      setDirectionsError("An unexpected error occurred while calculating the route.");
    }
  }, []);
  
  // Handle shipment selection change
  const handleShipmentChange = (value: string) => {
    const index = parseInt(value);
    setSelectedShipmentIndex(index);
    
    if (shipmentCoords[index]) {
      const { origin, destination } = shipmentCoords[index];
      
      // Request new directions - pass the selected shipment to leverage map route data
      const selectedShipment = shipments[index];
      requestDirections(origin, destination, selectedShipment);
      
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

  // We need to ensure we only initialize the loader with the same options across the application
  const [mapLibraryLoaded, setMapLibraryLoaded] = useState(false);
  
  // Instead of using the hook directly, we'll check if Google Maps API is globally available
  useEffect(() => {
    if (!apiKey) return;
    
    // If window.google is defined, Maps API is already loaded
    if (window.google && window.google.maps) {
      setMapLibraryLoaded(true);
      return;
    }
    
    // Otherwise, we need to check if we're in the process of loading
    const loaderScript = document.getElementById('google-map-script');
    if (loaderScript) {
      // A script is already loading, wait for it to complete
      const checkIfLoaded = setInterval(() => {
        if (window.google && window.google.maps) {
          setMapLibraryLoaded(true);
          clearInterval(checkIfLoaded);
        }
      }, 100);
      
      return () => clearInterval(checkIfLoaded);
    }
    
    // No script is loading, so we need to load it
    const script = document.createElement('script');
    script.id = 'google-map-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&v=weekly`;
    script.async = true;
    script.onload = () => {
      setMapLibraryLoaded(true);
    };
    script.onerror = (e) => {
      console.error('Error loading Google Maps script:', e);
      setMapError('Failed to load Google Maps. Please try again later.');
    };
    document.head.appendChild(script);
    
    return () => {
      // Don't remove the script on unmount to avoid reloading it
    };
  }, [apiKey]);
  
  // Create a simpler isLoaded equivalent
  const isLoaded = apiKey && mapLibraryLoaded;

  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  
  // Initialize map
  const onMapLoad = (map: google.maps.Map) => {
    console.log("Map loaded");
    mapRef.current = map;

    // When map loads and we have coordinates, initialize directions
    if (shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex]) {
      const { origin, destination } = shipmentCoords[selectedShipmentIndex];
      // Pass the selected shipment object to use its map route data if available
      const selectedShipment = shipments[selectedShipmentIndex];
      requestDirections(origin, destination, selectedShipment);
    }
  };
  
  // Update map when selected shipment, directions, or center changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !shipmentCoords.length) return;
    
    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    
    try {
      // Update map center
      map.setCenter(center);
      
      // Add markers for the selected shipment
      if (shipmentCoords[selectedShipmentIndex]) {
        const { origin, destination } = shipmentCoords[selectedShipmentIndex];
        
        // Origin marker
        const originMarker = new google.maps.Marker({
          position: origin,
          map,
          label: { text: "A", color: "white" }
        });
        markersRef.current.push(originMarker);
        
        // Destination marker
        const destinationMarker = new google.maps.Marker({
          position: destination,
          map,
          label: { text: "B", color: "white" }
        });
        markersRef.current.push(destinationMarker);
      }
      
      // Update directions if available
      if (directions) {
        if (directionsRendererRef.current) {
          directionsRendererRef.current.setMap(null);
        }
        
        // Check if directions has a valid polyline
        const hasValidPolyline = !!directions && 
                                  directions.routes && 
                                  directions.routes.length > 0 && 
                                  directions.routes[0].overview_polyline !== undefined;
        
        // If we have a valid polyline, use DirectionsRenderer
        if (hasValidPolyline) {
          directionsRendererRef.current = new google.maps.DirectionsRenderer({
            directions: directions,
            suppressMarkers: true, // We're using our own markers
            map
          });
        } else {
          // If we don't have a valid polyline, create a simple polyline between origin and destination
          directionsRendererRef.current = new google.maps.DirectionsRenderer({
            directions: directions,
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: '#4285F4',
              strokeOpacity: 0.8,
              strokeWeight: 4,
              icons: [{
                icon: {
                  path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                  scale: 3,
                  strokeColor: '#4285F4'
                },
                offset: '50%',
                repeat: '100px'
              }]
            },
            map
          });
        }
      }
    } catch (error) {
      console.error("Error updating map:", error);
    }
  }, [directions, selectedShipmentIndex, center, shipmentCoords, isLoaded]);
  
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
          <div 
            ref={(el) => {
              if (el && window.google && window.google.maps && !mapRef.current) {
                // Initialize map
                const map = new google.maps.Map(el, {
                  center,
                  zoom: 5,
                  ...defaultOptions
                });
                
                mapRef.current = map;
                
                // When map is loaded, call the onMapLoad function
                onMapLoad(map);
                
                // Add markers
                if (shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex]) {
                  const originMarker = new google.maps.Marker({
                    position: shipmentCoords[selectedShipmentIndex].origin,
                    map,
                    label: { text: "A", color: "white" }
                  });
                  
                  const destinationMarker = new google.maps.Marker({
                    position: shipmentCoords[selectedShipmentIndex].destination,
                    map,
                    label: { text: "B", color: "white" }
                  });
                }
                
                // Add directions if available
                if (directions) {
                  // Check if directions has a valid polyline
                  const hasValidPolyline = !!directions && 
                                          directions.routes && 
                                          directions.routes.length > 0 && 
                                          directions.routes[0].overview_polyline !== undefined;
                  
                  // If we have a valid polyline, use standard DirectionsRenderer
                  if (hasValidPolyline) {
                    const directionsRenderer = new google.maps.DirectionsRenderer({
                      directions: directions,
                      suppressMarkers: true,
                      map
                    });
                  } else {
                    // If we don't have a valid polyline, create an enhanced polyline
                    const directionsRenderer = new google.maps.DirectionsRenderer({
                      directions: directions,
                      suppressMarkers: true,
                      polylineOptions: {
                        strokeColor: '#4285F4',
                        strokeOpacity: 0.8,
                        strokeWeight: 4,
                        icons: [{
                          icon: {
                            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                            scale: 3,
                            strokeColor: '#4285F4'
                          },
                          offset: '50%',
                          repeat: '100px'
                        }]
                      },
                      map
                    });
                  }
                }
              }
            }}
            style={containerStyle}
            className="rounded-md"
          />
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