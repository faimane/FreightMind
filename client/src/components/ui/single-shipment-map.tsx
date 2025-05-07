import React, { useState, useEffect, useRef } from "react";
import { Map, Loader2, Navigation } from "lucide-react";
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

interface SingleShipmentMapProps {
  origin: string;
  destination: string;
  title?: string;
  shipmentStatus?: string;
  enableDeviceTracking?: boolean;
  className?: string;
}

export default function SingleShipmentMap({
  origin,
  destination,
  title = "Shipment Route",
  shipmentStatus = "in_transit",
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
            locationTrackerRef.current = addCurrentLocationMarker(map, {
              followUser: false,
              markerTitle: 'Your location',
              markerColor: '#f87171',
              onLocationChange: (position) => {
                console.log("Location updated:", position);
              }
            });
            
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
  }, [origin, destination, enableDeviceTracking]);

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
        { title: `Origin: ${origin}`, color: '#3b82f6', label: 'A' }
      );
      
      const destinationMarker = createMarker(
        map,
        destinationCoords,
        { title: `Destination: ${destination}`, color: '#10b981', label: 'B' }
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
      
      directionsService.route({
        origin: originCoords,
        destination: destinationCoords,
        travelMode: google.maps.TravelMode.DRIVING
      }, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          directionsRenderer.setDirections(result);
          
          if (result.routes.length > 0 && result.routes[0].legs.length > 0) {
            const leg = result.routes[0].legs[0];
            setRouteInfo({
              distance: leg.distance?.text || 'Unknown',
              duration: leg.duration?.text || 'Unknown'
            });
          }
        } else {
          console.info(`Directions request failed. Status: ${status}`);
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
      
      // Create a direct polyline
      polylineRef.current = new google.maps.Polyline({
        path: [origin, destination],
        geodesic: true,
        strokeColor: '#3b82f6',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map
      });
      
      // Create bounds for the route
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(origin);
      bounds.extend(destination);
      
      // Fit the map to the bounds with padding
      map.fitBounds(bounds, { 
        top: 50, 
        right: 50, 
        bottom: 50, 
        left: 50 
      });
      
      // Estimate travel time (very rough estimate)
      const travelTimeEstimate = Math.round(distance / 50 * 60); // Rough estimate (50 km/h average speed)
      
      // Set route info
      setRouteInfo({
        distance: `~${Math.round(distance)} km`,
        duration: `~${travelTimeEstimate} mins`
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
      
      // Fallback to REST API if the direct method fails or isn't available
      const apiKey = await fetchGoogleMapsApiKey();
      
      // Add a cache buster to avoid potential caching issues
      const cacheBuster = new Date().getTime();
      
      // Use Google's Geocoding API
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