import React, { useState, useEffect, useRef } from "react";
import { Map, Loader2, Navigation, Plane, Ship, Truck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  fetchGoogleMapsApiKey, 
  loadGoogleMapsApi, 
  createMarker,
  addCurrentLocationMarker,
  addLocationControl
} from '@/lib/googleMapsUtils';
import { useGoogleMapsApi } from "@/hooks/use-google-maps";

interface SingleShipmentMapProps {
  origin: string;
  destination: string;
  title?: string;
  shipmentStatus?: string;
  shipmentType?: string;
  enableDeviceTracking?: boolean;
  className?: string;
}

export default function SingleShipmentMap({
  origin,
  destination,
  title = "Shipment Route",
  shipmentStatus = "in_transit",
  shipmentType = "",
  enableDeviceTracking = true,
  className = ""
}: SingleShipmentMapProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
  } | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const locationTrackerRef = useRef<any>(null);

  const [locationTrackingActive, setLocationTrackingActive] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function initializeMap() {
      if (!mapRef.current) return;

      try {
        setIsLoading(true);
        // Fetch API key
        const apiKey = await fetchGoogleMapsApiKey();
        
        // Load Google Maps API with all necessary libraries
        await loadGoogleMapsApi(apiKey, ['places', 'marker', 'geometry', 'directions']);
        
        // Create map if it doesn't exist yet
        if (!mapInstanceRef.current && mapRef.current) {
          const map = new google.maps.Map(mapRef.current, {
            center: { lat: 40, lng: -95 }, // Default center (USA)
            zoom: 4,
            mapTypeId: google.maps.MapTypeId.ROADMAP,
            fullscreenControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            zoomControl: true,
          });
          
          mapInstanceRef.current = map;
          
          // Add device location tracking if enabled
          if (enableDeviceTracking) {
            locationTrackerRef.current = addCurrentLocationMarker(
              map, 
              {
                markerIcon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: '#f87171',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                },
                showAccuracyRadius: true,
                animateCenterChanges: false
              },
              (position) => {
                console.log("Location updated:", position);
              }
            );
            
            // Add a location control button to the map
            addLocationControl(map, {
              locationTracker: locationTrackerRef.current
            });
          }
        }
        
        // Geocode addresses and show route
        if (isMounted) {
          await showShipmentRoute(origin, destination);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error initializing map:", error);
        if (isMounted) {
          setMapError("Failed to initialize map. Please try again later.");
          setIsLoading(false);
        }
      }
    }
    
    initializeMap();
    
    // Clean up on unmount
    return () => {
      isMounted = false;
      clearMapElements();
      
      // Stop location tracking if active
      if (locationTrackerRef.current) {
        locationTrackerRef.current.stopTracking();
      }
    };
  }, [origin, destination, shipmentType, shipmentStatus, enableDeviceTracking]);

  async function showShipmentRoute(origin: string, destination: string) {
    if (!mapInstanceRef.current) return;
    
    const map = mapInstanceRef.current;
    
    try {
      // Clear any existing markers and routes
      clearMapElements();
      
      // Geocode origin and destination
      const originCoords = await geocodeAddress(origin);
      const destinationCoords = await geocodeAddress(destination);
      
      if (!originCoords || !destinationCoords) {
        throw new Error("Could not determine coordinates for origin or destination");
      }
      
      // Add markers for origin and destination
      const originMarker = createMarker(
        map,
        originCoords,
        { 
          title: `Origin: ${origin}`, 
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: '#3b82f6',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            scale: 8
          },
          label: 'A' 
        }
      );
      
      const destinationMarker = createMarker(
        map,
        destinationCoords,
        { 
          title: `Destination: ${destination}`, 
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: '#10b981',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            scale: 8
          },
          label: 'B' 
        }
      );
      
      // Store markers for later cleanup
      markersRef.current = [originMarker as google.maps.Marker, destinationMarker as google.maps.Marker];
      
      // Create info windows for the markers
      const originInfo = new google.maps.InfoWindow({
        content: `<div style="padding: 8px;"><strong>Origin:</strong> ${origin}</div>`
      });
      
      const destinationInfo = new google.maps.InfoWindow({
        content: `<div style="padding: 8px;"><strong>Destination:</strong> ${destination}</div>`
      });
      
      // Add click listeners to show info windows
      originMarker.addListener('click', () => {
        originInfo.open(map, originMarker as google.maps.Marker);
      });
      
      destinationMarker.addListener('click', () => {
        destinationInfo.open(map, destinationMarker as google.maps.Marker);
      });
      
      // Call the Directions API to get the route
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        map,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#3b82f6',
          strokeOpacity: 0.8,
          strokeWeight: 4
        }
      });
      
      directionsRendererRef.current = directionsRenderer;
      
      console.log("Requesting directions from", originCoords, "to", destinationCoords);
      
      // Try multiple travel modes if driving doesn't work
      const tryRouteModes = async () => {
        const modes = [
          google.maps.TravelMode.DRIVING,
          google.maps.TravelMode.WALKING,
          google.maps.TravelMode.TRANSIT
        ];
        
        for (const mode of modes) {
          try {
            const result = await new Promise<google.maps.DirectionsResult | null>((resolve, reject) => {
              directionsService.route({
                origin: originCoords,
                destination: destinationCoords,
                travelMode: mode
              }, (result, status) => {
                if (status === google.maps.DirectionsStatus.OK && result) {
                  resolve(result);
                } else if (status === google.maps.DirectionsStatus.ZERO_RESULTS) {
                  resolve(null); // No results but not an error
                } else {
                  reject(new Error(`Directions request failed: ${status}`));
                }
              });
            });
            
            if (result) {
              directionsRenderer.setDirections(result);
              
              if (result.routes.length > 0 && result.routes[0].legs.length > 0) {
                const leg = result.routes[0].legs[0];
                setRouteInfo({
                  distance: leg.distance?.text || 'Unknown',
                  duration: leg.duration?.text || 'Unknown'
                });
                return true; // Success
              }
            }
          } catch (error) {
            console.error("Error requesting directions:", error);
          }
        }
        
        return false; // All modes failed
      };
      
      // Try all travel modes, fall back to simple line if needed
      tryRouteModes().then(success => {
        if (!success) {
          console.info("Creating fallback route visualization");
          createFallbackRoute(originCoords, destinationCoords);
        }
      });
    } catch (error) {
      console.error("Error showing shipment route:", error);
      setMapError("Could not display route information. Please try again later.");
    }
  }

  function createFallbackRoute(
    origin: google.maps.LatLngLiteral, 
    destination: google.maps.LatLngLiteral
  ) {
    if (!mapInstanceRef.current) return;
    
    const map = mapInstanceRef.current;
    
    try {
      console.log("Creating fallback route visualization");
      
      // Clean up any existing polyline
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
      
      // Calculate distance using the Haversine formula
      const R = 6371; // Earth's radius in km
      const dLat = (destination.lat - origin.lat) * Math.PI / 180;
      const dLon = (destination.lng - origin.lng) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c; // Distance in km
      
      // For maritime or airfreight shipments, create a curved arc
      const shipmentStatusStr = shipmentStatus.toLowerCase();
      const shipmentTypeStr = shipmentType.toLowerCase();
      // Check if this is a maritime or airfreight shipment based on shipment type/status
      // and origin/destination addresses
      const isMaritime = shipmentStatusStr.includes('maritime') || 
                         shipmentTypeStr.includes('maritime');
      const isAirfreight = shipmentStatusStr.includes('air') || 
                          shipmentTypeStr.includes('air');
      
      // Generate path points - curved for maritime/air, straight for others
      let pathPoints: google.maps.LatLngLiteral[];
      
      if (isMaritime || isAirfreight) {
        // Create a curved path with multiple points
        const numPoints = 20;
        pathPoints = [];
        
        // Calculate midpoint with offset to create curve
        const midLat = (origin.lat + destination.lat) / 2;
        const midLng = (origin.lng + destination.lng) / 2;
        
        // Calculate perpendicular offset for curve
        const offsetFactor = isAirfreight ? 0.2 : 0.1; // Higher arc for air
        const dx = destination.lng - origin.lng;
        const dy = destination.lat - origin.lat;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Perpendicular vector
        const perpX = -dy / dist * dist * offsetFactor;
        const perpY = dx / dist * dist * offsetFactor;
        
        // Control point for quadratic curve
        const ctrlLat = midLat + perpY;
        const ctrlLng = midLng + perpX;
        
        // Generate arc points using quadratic Bezier interpolation
        for (let i = 0; i <= numPoints; i++) {
          const t = i / numPoints;
          // Quadratic Bezier formula: (1-t)²P₀ + 2(1-t)tP₁ + t²P₂
          const lat = Math.pow(1-t, 2) * origin.lat + 
                     2 * (1-t) * t * ctrlLat + 
                     Math.pow(t, 2) * destination.lat;
          const lng = Math.pow(1-t, 2) * origin.lng + 
                     2 * (1-t) * t * ctrlLng + 
                     Math.pow(t, 2) * destination.lng;
          pathPoints.push({ lat, lng });
        }
        
        // Add icons for origin/destination based on transportation mode
        const iconUrl = isAirfreight ? 
          "https://maps.google.com/mapfiles/ms/icons/plane.png" :
          "https://maps.google.com/mapfiles/ms/icons/ferry.png";
          
        // Add a symbol to indicate direction of travel
        const lineSymbol = {
          path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 3,
          strokeColor: isAirfreight ? "#9c59b6" : "#3498db"
        };
          
        // Create the polyline with special styling for maritime/air
        polylineRef.current = new google.maps.Polyline({
          path: pathPoints,
          geodesic: true,
          strokeColor: isAirfreight ? '#9c59b6' : '#3498db', // Purple for air, blue for maritime
          strokeOpacity: 0.7,
          strokeWeight: 3,
          icons: [{
            icon: lineSymbol,
            offset: '50%',
            repeat: '100px'
          }],
          map
        });
      } else {
        // Standard straight line for road shipments
        pathPoints = [origin, destination];
        
        // Create a direct polyline
        polylineRef.current = new google.maps.Polyline({
          path: pathPoints,
          geodesic: true,
          strokeColor: '#3b82f6',
          strokeOpacity: 0.8,
          strokeWeight: 4,
          map
        });
      }
      
      // Create bounds for the route and include all points
      const bounds = new google.maps.LatLngBounds();
      pathPoints.forEach(point => bounds.extend(point));
      
      // Fit the map to the bounds with padding
      map.fitBounds(bounds, { 
        top: 50, 
        right: 50, 
        bottom: 50, 
        left: 50 
      });
      
      // Determine speed based on shipment type (rough estimates)
      let avgSpeed: number;
      if (isAirfreight) {
        avgSpeed = 800; // km/h for air
      } else if (isMaritime) {
        avgSpeed = 30; // km/h for sea
      } else {
        avgSpeed = 60; // km/h for ground
      }
      
      // Estimate travel time based on transport mode
      const travelTimeHours = distance / avgSpeed;
      let durationText: string;
      
      if (travelTimeHours < 1) {
        durationText = `~${Math.round(travelTimeHours * 60)} mins`;
      } else if (travelTimeHours < 24) {
        durationText = `~${Math.round(travelTimeHours * 10) / 10} hours`;
      } else {
        durationText = `~${Math.round(travelTimeHours / 24)} days`;
      }
      
      // Set route info
      setRouteInfo({
        distance: `~${Math.round(distance)} km`,
        duration: durationText
      });
    } catch (error) {
      console.error("Error creating fallback route:", error);
    }
  }

  async function geocodeAddress(address: string): Promise<google.maps.LatLngLiteral | null> {
    // If address is empty or just whitespace, return null
    if (!address || !address.trim()) {
      console.warn("Empty address provided for geocoding");
      return null;
    }
    
    // Handle certain address formats that we know will cause issues
    // Check if the address appears to be maritime (contains sea or ocean references)
    const maritimeTerms = ["sea", "ocean", "gulf", "strait", "maritime", "offshore"];
    const hasMaritime = maritimeTerms.some(term => address.toLowerCase().includes(term));
    
    // For maritime addresses, use a special approach to get the general area
    if (hasMaritime) {
      console.log("Maritime address detected, using backend geocoding for region");
      // Try to extract country or major location from the address
      const parts = address.split(/,|;|-/);
      const lastPart = parts[parts.length - 1].trim();
      
      // Use backend geocoding service which uses caching and handles errors better
      try {
        const fallbackResponse = await fetch(`/api/maps/geocode?address=${encodeURIComponent(lastPart)}`);
        
        if (!fallbackResponse.ok) {
          throw new Error(`Backend geocoding error: ${fallbackResponse.status}`);
        }
        
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData.geometry && fallbackData.geometry.location) {
          const { lat, lng } = fallbackData.geometry.location;
          console.log(`Successfully geocoded maritime region "${lastPart}" with backend service`);
          return { lat, lng };
        } else {
          throw new Error("Backend geocoding returned invalid coordinates");
        }
      } catch (error) {
        console.warn("Error getting coordinates for maritime address:", error);
        setMapError(`Could not find maritime location. Please try a different address format.`);
        return null;
      }
    }
    
    try {
      // First, try to use the Geocoding API directly through Google Maps
      if (google && google.maps && google.maps.Geocoder) {
        const geocoder = new google.maps.Geocoder();
        
        try {
          // Create a promise wrapper around the geocoder
          const result = await new Promise<google.maps.GeocoderResult[] | null>((resolve, reject) => {
            geocoder.geocode({ address }, (results, status) => {
              if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
                resolve(results);
              } else if (status === google.maps.GeocoderStatus.ZERO_RESULTS) {
                resolve(null); // No error, just no results
              } else {
                reject(new Error(`Geocoding failed: ${status}`));
              }
            });
          });
          
          if (result && result.length > 0) {
            const location = result[0].geometry.location;
            return { lat: location.lat(), lng: location.lng() };
          }
        } catch (geoCodingError) {
          console.warn("Error with Google Maps Geocoder, falling back to API:", geoCodingError);
          // Fall through to the API method below
        }
      }
      
      // Try our backend geocoding service which uses caching
      try {
        console.log(`Using backend geocoding service for address`);
        const fallbackResponse = await fetch(`/api/maps/geocode?address=${encodeURIComponent(address)}`);
        
        if (!fallbackResponse.ok) {
          throw new Error(`Backend geocoding error: ${fallbackResponse.status}`);
        }
        
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData.geometry && fallbackData.geometry.location) {
          const { lat, lng } = fallbackData.geometry.location;
          console.log(`Successfully geocoded address with backend service`);
          return { lat, lng };
        } else {
          throw new Error("Backend geocoding returned invalid coordinates");
        }
      } catch (backendError) {
        console.warn("Backend geocoding failed:", backendError);
        
        // Final fallback - try direct Google Maps API
        try {
          // Add a cache buster to avoid potential caching issues
          const cacheBuster = new Date().getTime();
          const apiKey = await fetchGoogleMapsApiKey();
          
          // Use Google's Geocoding API directly
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}&_=${cacheBuster}`
          );
          
          if (!response.ok) {
            throw new Error(`Geocoding API error: ${response.status}`);
          }
          
          const data = await response.json();
          
          if (data.status === "OK" && data.results && data.results.length > 0) {
            const { lat, lng } = data.results[0].geometry.location;
            return { lat, lng };
          } else {
            // Don't expose potentially sensitive address information in warnings
            console.warn(`Geocoding failed: ${data.status}`);
            
            // For user-friendly feedback
            if (data.status === "ZERO_RESULTS") {
              setMapError(`Could not find location: "${address}". Please check the address and try again.`);
            } else {
              setMapError(`Geocoding error: ${data.status}`);
            }
            return null;
          }
        } catch (directApiError) {
          console.error("All geocoding methods failed:", directApiError);
          setMapError("Could not find coordinates for the address. Please check your internet connection and try again.");
          return null;
        }
      }
    } catch (error) {
      console.error(`Error geocoding address:`, error);
      setMapError("Could not convert address to coordinates. Please check your internet connection and try again.");
      return null;
    }
  }

  function clearMapElements() {
    // Clear markers
    markersRef.current.forEach(marker => {
      marker.setMap(null);
    });
    markersRef.current = [];
    
    // Clear polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
    
    // Clear directions renderer
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
    }
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className={`bg-gray-100 rounded-md flex items-center justify-center ${className} min-h-[300px]`}>
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-muted-foreground">Loading shipment map...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (mapError) {
    return (
      <div className={`${className} min-h-[200px]`}>
        <Alert variant="destructive">
          <AlertTitle>Error loading map</AlertTitle>
          <AlertDescription>{mapError}</AlertDescription>
        </Alert>
        
        <div className="mt-4 border p-4 rounded-md">
          <div className="mb-2 font-medium">{title}</div>
          <div className="text-sm space-y-1">
            <div><span className="text-muted-foreground">From:</span> {origin}</div>
            <div><span className="text-muted-foreground">To:</span> {destination}</div>
            <div className="mt-2">
              <Badge variant={shipmentStatus === 'delivered' ? 'outline' : 'default'} 
                className={shipmentStatus === 'delivered' ? 'text-green-600 bg-green-50' : ''}>
                {shipmentStatus}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Function to toggle location tracking
  const toggleLocationTracking = () => {
    if (locationTrackerRef.current) {
      if (locationTrackerRef.current.isTracking()) {
        locationTrackerRef.current.stopTracking();
        setLocationTrackingActive(false);
      } else {
        locationTrackerRef.current.startTracking();
        setLocationTrackingActive(true);
      }
    }
  };

  // Show the map
  return (
    <div className={`${className}`}>
      <div className="relative">
        <div ref={mapRef} className="w-full h-[300px] rounded-md overflow-hidden" />
        
        {enableDeviceTracking && (
          <div className="absolute bottom-3 right-3 z-10">
            <Button 
              size="sm" 
              variant={locationTrackingActive ? "default" : "outline"}
              className="flex items-center gap-1"
              onClick={toggleLocationTracking}
            >
              <Navigation className="h-4 w-4" />
              {locationTrackingActive ? "Tracking On" : "Track my location"}
            </Button>
          </div>
        )}
      </div>
      
      {routeInfo && (
        <div className="bg-muted/20 p-3 mt-3 rounded-md flex justify-between items-center text-sm">
          <div>
            <span className="font-medium mr-1">Distance:</span>
            {routeInfo.distance}
          </div>
          <div>
            <span className="font-medium mr-1">Est. Time:</span>
            {routeInfo.duration}
          </div>
        </div>
      )}
      
      <div className="mt-3 text-sm text-muted-foreground">
        <p>Click on markers to see details. Use the location button to track your position relative to this shipment.</p>
      </div>
    </div>
  );
}