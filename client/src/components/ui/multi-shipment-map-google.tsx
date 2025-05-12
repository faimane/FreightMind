import React, { useState, useEffect, useRef, useCallback } from "react";
import { Map, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface ShipmentForMap {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  mapRoute?: any;
}

interface ShipmentCoords {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
}

interface MultiShipmentMapGoogleProps {
  shipments: ShipmentForMap[];
  className?: string;
  title?: string;
  description?: string;
  centered?: boolean;
}

// Default map options
const defaultOptions = {
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
};

// Default container style
const containerStyle = {
  width: '100%',
  height: '500px',
};

export default function MultiShipmentMapGoogle({ 
  shipments = [], 
  className, 
  title = "Shipment Map",
  description = "View and track your shipments",
  centered = false,
}: MultiShipmentMapGoogleProps) {
  // State for API key
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  
  // State for shipment coordinates
  const [shipmentCoords, setShipmentCoords] = useState<ShipmentCoords[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State for directions
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  
  // Currently selected shipment
  const [selectedShipmentIndex, setSelectedShipmentIndex] = useState(0);
  
  // Map center
  const [center, setCenter] = useState({ lat: 40.7128, lng: -74.006 }); // Default to NYC

  // References
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<any[]>([]); // Use any[] to accommodate both Marker and AdvancedMarkerElement
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const animationIntervalRef = useRef<number | null>(null);

  // Fetch Google Maps API key
  useEffect(() => {
    async function fetchApiKey() {
      try {
        const response = await fetch('/api/config/maps');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch API key: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check for both property names for compatibility
        const key = data.googleMapsApiKey || data.apiKey;
        
        if (!key) {
          throw new Error("Google Maps API key is missing from response");
        }
        
        setApiKey(key);
      } catch (error) {
        console.error("Error fetching Google Maps API key:", error);
        setMapError("Unable to load map configuration. Please try again later.");
      }
    }

    fetchApiKey();
  }, []);

  // Geocode all shipment addresses when API key is available
  useEffect(() => {
    async function geocodeAddress(address: string): Promise<{ lat: number, lng: number } | null> {
      if (!address || !apiKey) return null;
      
      try {
        // First try to use the Geocoding API directly
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
        );
        
        if (!response.ok) {
          throw new Error(`Geocoding API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === "OK" && data.results && data.results.length > 0) {
          const { lat, lng } = data.results[0].geometry.location;
          return { lat, lng };
        } else {
          throw new Error(`Geocoding failed: ${data.status}`);
        }
      } catch (error) {
        console.warn(`Error geocoding address "${address}":`, error);
        
        // Fallback to our backend geocoding service
        try {
          const fallbackResponse = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
          
          if (!fallbackResponse.ok) {
            throw new Error(`Backend geocoding error: ${fallbackResponse.status}`);
          }
          
          const fallbackData = await fallbackResponse.json();
          
          if (fallbackData.lat && fallbackData.lng) {
            return { lat: fallbackData.lat, lng: fallbackData.lng };
          } else {
            throw new Error("Backend geocoding returned invalid coordinates");
          }
        } catch (fallbackError) {
          console.error("Fallback geocoding also failed:", fallbackError);
          
          // Final fallback - generate approximate coordinates
          // This is just to ensure something displays on the map
          // These won't be accurate but will allow the UI to function
          const hash = Array.from(address).reduce((hash, char) => {
            return ((hash << 5) - hash) + char.charCodeAt(0) | 0;
          }, 0);
          
          // Generate a somewhat random but consistent location based on address string
          const lat = 40 + (hash % 20) / 10;
          const lng = -100 + (hash % 50) / 10;
          
          console.warn(`Using generated fallback coordinates for "${address}": ${lat}, ${lng}`);
          return { lat, lng };
        }
      }
    }
    
    async function fetchAllShipmentCoordinates() {
      if (!apiKey || !shipments.length) {
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      
      try {
        const coordsPromises = shipments.map(async (shipment) => {
          const origin = await geocodeAddress(shipment.origin);
          const destination = await geocodeAddress(shipment.destination);
          
          if (!origin || !destination) {
            console.error(`Failed to geocode addresses for shipment ${shipment.trackingNumber}`);
            return null;
          }
          
          return { origin, destination };
        });
        
        const coords = await Promise.all(coordsPromises);
        const validCoords = coords.filter(Boolean) as ShipmentCoords[];
        
        setShipmentCoords(validCoords);
        
        if (validCoords.length > 0) {
          // Set initial center to the midpoint of the first shipment
          const { origin, destination } = validCoords[0];
          const initialCenter = {
            lat: (origin.lat + destination.lat) / 2,
            lng: (origin.lng + destination.lng) / 2
          };
          setCenter(initialCenter);
        }
      } catch (error) {
        console.error("Error fetching shipment coordinates:", error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchAllShipmentCoordinates();
  }, [apiKey, shipments]);
  
  // Forward declare createFallbackRoute to avoid reference error
  let createFallbackRoute: (origin: {lat: number, lng: number}, destination: {lat: number, lng: number}) => void;
  
  // Define createFallbackRoute implementation
  createFallbackRoute = useCallback((
    origin: {lat: number, lng: number}, 
    destination: {lat: number, lng: number}
  ) => {
    console.info("Creating fallback route visualization");
    
    try {
      // Clear any existing polyline
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
      
      // Clear any existing animation interval
      if (animationIntervalRef.current) {
        window.clearInterval(animationIntervalRef.current);
        animationIntervalRef.current = null;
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
      
      if (!mapInstanceRef.current) return;
      
      // Create a more visually appealing polyline with animations
      polylineRef.current = new google.maps.Polyline({
        path: [
          new google.maps.LatLng(origin),
          new google.maps.LatLng(destination)
        ],
        geodesic: true, // Follow the curvature of the earth
        strokeColor: '#3b82f6',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        icons: [{
          icon: {
            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 3,
            strokeColor: '#1d4ed8'
          },
          offset: '0',
          repeat: '80px'
        }],
        map: mapInstanceRef.current
      });
      
      // Animate the polyline symbols
      if (mapInstanceRef.current && polylineRef.current) {
        let count = 0;
        animationIntervalRef.current = window.setInterval(() => {
          if (polylineRef.current) {
            const icons = polylineRef.current.get('icons');
            if (icons && icons.length > 0) {
              icons[0].offset = (count / 2) + '%';
              polylineRef.current.set('icons', icons);
              count = (count + 1) % 200;
            }
          }
        }, 50);
        
        // Create bounds for the route
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(new google.maps.LatLng(origin));
        bounds.extend(new google.maps.LatLng(destination));
        
        // Add some padding to the bounds
        mapInstanceRef.current.fitBounds(bounds, {
          top: 50,
          right: 50,
          bottom: 50,
          left: 50
        });
      }
      
      // Clear any existing directions
      setDirections(null);
      
      // Create a more informative warning message with distance estimate
      const travelTimeEstimate = Math.round(distance / 50 * 60); // Rough estimate (50 km/h average speed)
      setDirectionsError(
        `Showing approximate direct route (${Math.round(distance)} km, ~${travelTimeEstimate} mins). ` +
        `Actual road routes may vary significantly.`
      );
    } catch (error) {
      console.error("Error creating fallback route:", error);
      setDirectionsError("Unable to create route visualization");
    }
  }, []);
  
  // Helper function to add markers to the map
  const addMapMarkers = useCallback((map: google.maps.Map, origin: {lat: number, lng: number}, destination: {lat: number, lng: number}) => {
    // Check if AdvancedMarkerElement is available (Google Maps JS API v3.52 and above)
    if (google.maps.marker && google.maps.marker.AdvancedMarkerElement) {
      // Create info window content
      const originInfoContent = `<div class="marker-info"><strong>Origin:</strong> ${shipments[selectedShipmentIndex]?.origin || "Unknown"}</div>`;
      const destinationInfoContent = `<div class="marker-info"><strong>Destination:</strong> ${shipments[selectedShipmentIndex]?.destination || "Unknown"}</div>`;
      
      // Create info windows
      const originInfo = new google.maps.InfoWindow({
        content: originInfoContent
      });
      
      const destinationInfo = new google.maps.InfoWindow({
        content: destinationInfoContent
      });
      
      // Create advanced origin marker
      const originPin = new google.maps.marker.PinElement({
        glyph: "A",
        glyphColor: "#ffffff",
        background: "#3b82f6",
        borderColor: "#1d4ed8",
        scale: 1.2
      });
      
      const originMarker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: origin,
        content: originPin.element,
        title: "Origin"
      });
      
      // Create advanced destination marker
      const destinationPin = new google.maps.marker.PinElement({
        glyph: "B",
        glyphColor: "#ffffff",
        background: "#10b981",
        borderColor: "#047857",
        scale: 1.2
      });
      
      const destinationMarker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: destination,
        content: destinationPin.element,
        title: "Destination"
      });
      
      // Store references for later cleanup
      markersRef.current.push(originMarker);
      markersRef.current.push(destinationMarker);
      
      // Add click event listeners to show info windows
      originMarker.addEventListener("click", () => {
        originInfo.open({
          anchor: originMarker,
          map
        });
      });
      
      destinationMarker.addEventListener("click", () => {
        destinationInfo.open({
          anchor: destinationMarker,
          map
        });
      });
    } else {
      // Display a warning that the modern marker API is not available
      console.warn("Google Maps AdvancedMarkerElement is not available. Using basic visualization instead.");
      
      // Create a very basic content div for fallback visuals
      const createMarkerElement = (label: string, color: string) => {
        const element = document.createElement('div');
        element.className = 'fallback-marker';
        element.style.width = '30px';
        element.style.height = '30px';
        element.style.borderRadius = '50%';
        element.style.backgroundColor = color;
        element.style.color = '#ffffff';
        element.style.textAlign = 'center';
        element.style.fontWeight = 'bold';
        element.style.fontSize = '14px';
        element.style.lineHeight = '30px';
        element.style.border = '2px solid white';
        element.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
        element.innerText = label;
        return element;
      };
      
      // Create origin element
      const originElement = createMarkerElement('A', '#3b82f6');
      const destinationElement = createMarkerElement('B', '#10b981');
      
      // Create a custom marker element with DOM element
      // A proper implementation that can be cleaned up correctly
      class CustomMarkerOverlay extends google.maps.OverlayView {
        private position: google.maps.LatLng;
        private element: HTMLElement;
        private containerDiv: HTMLElement | null = null;
        
        constructor(position: google.maps.LatLng, element: HTMLElement) {
          super();
          this.position = position;
          this.element = element;
          
          // Create a container div for the marker
          this.containerDiv = document.createElement('div');
          this.containerDiv.style.position = 'absolute';
          this.containerDiv.appendChild(element);
        }
        
        onAdd() {
          const panes = this.getPanes();
          if (panes && panes.overlayMouseTarget && this.containerDiv) {
            panes.overlayMouseTarget.appendChild(this.containerDiv);
          }
        }
        
        draw() {
          const projection = this.getProjection();
          if (projection && this.containerDiv) {
            const pos = projection.fromLatLngToDivPixel(this.position);
            if (pos) {
              this.containerDiv.style.left = (pos.x - 15) + 'px';
              this.containerDiv.style.top = (pos.y - 15) + 'px';
            }
          }
        }
        
        onRemove() {
          if (this.containerDiv && this.containerDiv.parentNode) {
            this.containerDiv.parentNode.removeChild(this.containerDiv);
            this.containerDiv = null;
          }
        }
      }
      
      // Create the custom overlays
      const originMarker = new CustomMarkerOverlay(
        new google.maps.LatLng(origin),
        originElement
      );
      
      const destinationMarker = new CustomMarkerOverlay(
        new google.maps.LatLng(destination),
        destinationElement
      );
      
      // Set them on the map
      originMarker.setMap(map);
      destinationMarker.setMap(map);
      
      // Store references for later cleanup
      markersRef.current.push(originMarker as any);
      markersRef.current.push(destinationMarker as any);
      
      // Create tooltip for origin (simple HTML popup)
      originElement.title = `Origin: ${shipments[selectedShipmentIndex]?.origin || "Unknown"}`;
      destinationElement.title = `Destination: ${shipments[selectedShipmentIndex]?.destination || "Unknown"}`;
    }
  }, [shipments, selectedShipmentIndex]);
  
  // Request directions
  const requestDirections = useCallback((
    origin: {lat: number, lng: number}, 
    destination: {lat: number, lng: number},
    shipment?: any // Optional shipment object containing route data
  ) => {
    if (!origin || !destination || !mapInstanceRef.current) {
      console.warn("Cannot request directions: missing required data");
      setDirectionsError("Cannot calculate route: missing required data.");
      return;
    }
    
    try {
      setDirectionsError(null);
      
      // Try to use stored polyline data if available from the database
      if (shipment?.mapRoute?.polyline) {
        try {
          console.log("Using stored polyline data from database");
          
          // Create a DirectionsResult from the stored polyline
          const storedRoute = {
            routes: [{
              overview_polyline: { points: shipment.mapRoute.polyline },
              bounds: new google.maps.LatLngBounds(
                new google.maps.LatLng(origin),
                new google.maps.LatLng(destination)
              ),
              legs: [{
                start_location: new google.maps.LatLng(origin),
                end_location: new google.maps.LatLng(destination),
                distance: { 
                  text: typeof shipment.mapRoute.distance === 'number' 
                    ? `${Math.round(shipment.mapRoute.distance)} km` 
                    : "Unknown distance", 
                  value: typeof shipment.mapRoute.distance === 'number'
                    ? Math.round(shipment.mapRoute.distance * 1000) 
                    : 0 
                },
                duration: { 
                  text: typeof shipment.mapRoute.duration === 'number'
                    ? `${Math.round(shipment.mapRoute.duration / 60)} mins` 
                    : "Unknown duration", 
                  value: typeof shipment.mapRoute.duration === 'number'
                    ? shipment.mapRoute.duration 
                    : 0 
                },
                steps: [],
                start_address: shipment.origin || "Origin",
                end_address: shipment.destination || "Destination"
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
          
          setDirections(storedRoute);
          setDirectionsError(null);
          return;
        } catch (polylineError) {
          console.error("Error using stored polyline data:", polylineError);
        }
      }
      
      // Use the Directions Service
      const directionsService = new google.maps.DirectionsService();
      
      const originObj = typeof origin === 'string' ? origin : { lat: origin.lat, lng: origin.lng };
      const destinationObj = typeof destination === 'string' ? destination : { lat: destination.lat, lng: destination.lng };
      
      console.log("Requesting directions from", originObj, "to", destinationObj);
      
      directionsService.route(
        {
          origin: originObj,
          destination: destinationObj,
          travelMode: google.maps.TravelMode.DRIVING,
          provideRouteAlternatives: true,
          avoidHighways: false,
          avoidTolls: false
        },
        (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            setDirections(result);
            setDirectionsError(null);
          } else {
            // Handle various error codes with user-friendly messages
            let errorMessage = "Unable to calculate route between these locations.";
            
            switch (status) {
              case google.maps.DirectionsStatus.ZERO_RESULTS:
                errorMessage = "No driving route exists between these locations";
                createFallbackRoute(origin, destination);
                break;
              
              case google.maps.DirectionsStatus.NOT_FOUND:
                errorMessage = "One or both locations couldn't be found";
                createFallbackRoute(origin, destination);
                break;
                
              case google.maps.DirectionsStatus.UNKNOWN_ERROR:
                errorMessage = "Route service encountered an unknown error";
                createFallbackRoute(origin, destination);
                break;
                
              case google.maps.DirectionsStatus.MAX_WAYPOINTS_EXCEEDED:
                errorMessage = "Too many waypoints requested for this route";
                setDirectionsError(errorMessage);
                break;
                
              case google.maps.DirectionsStatus.INVALID_REQUEST:
                errorMessage = "Invalid route request. Please check the addresses";
                setDirectionsError(errorMessage);
                break;
                
              case google.maps.DirectionsStatus.OVER_QUERY_LIMIT:
                errorMessage = "Route service is temporarily unavailable due to high demand";
                setDirectionsError(errorMessage);
                break;
                
              case google.maps.DirectionsStatus.REQUEST_DENIED:
                errorMessage = "Route service is not available with current API key";
                setDirectionsError(errorMessage);
                break;
                
              default:
                errorMessage = `Directions request failed: ${status}`;
                setDirectionsError(errorMessage);
                break;
            }
            
            console.warn(`Directions request status: ${status} - ${errorMessage}`);
          }
        }
      );
    } catch (error) {
      console.error("Error requesting directions:", error);
      setDirectionsError("An unexpected error occurred while calculating the route.");
    }
  }, [createFallbackRoute]);
  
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
  
  // Initialize map after render when container and map library are ready
  useEffect(() => {
    if (isLoaded && mapContainerRef.current && !mapInstanceRef.current && shipmentCoords.length > 0) {
      try {
        console.log("Initializing multi-shipment map");
        const mapElement = mapContainerRef.current;
        
        if (!mapElement) {
          console.error("Multi-shipment map container not found in DOM");
          return;
        }
        
        // Initialize map
        const map = new google.maps.Map(mapElement, {
          center,
          zoom: 5,
          ...defaultOptions
        });
        
        // Store map instance
        mapInstanceRef.current = map;
        
        console.log("Map loaded");
        
        // When map loads and we have coordinates, initialize directions
        if (shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex]) {
          const { origin, destination } = shipmentCoords[selectedShipmentIndex];
          // Pass the selected shipment object to use its map route data if available
          const selectedShipment = shipments[selectedShipmentIndex];
          requestDirections(origin, destination, selectedShipment);
        }
      } catch (error) {
        console.error("Error initializing multi-shipment map:", error);
      }
    }
  }, [isLoaded, mapContainerRef.current, shipmentCoords, selectedShipmentIndex]);
  
  // Initialize map - Legacy method kept for compatibility
  const onMapLoad = (map: google.maps.Map) => {
    console.log("Map loaded via onMapLoad");
    mapInstanceRef.current = map;

    // When map loads and we have coordinates, initialize directions
    if (shipmentCoords.length > 0 && shipmentCoords[selectedShipmentIndex]) {
      const { origin, destination } = shipmentCoords[selectedShipmentIndex];
      // Pass the selected shipment object to use its map route data if available
      const selectedShipment = shipments[selectedShipmentIndex];
      requestDirections(origin, destination, selectedShipment);
    }
  };
  
  // Clean up animation on unmount
  useEffect(() => {
    return () => {
      if (animationIntervalRef.current) {
        window.clearInterval(animationIntervalRef.current);
        animationIntervalRef.current = null;
      }
    };
  }, []);
  
  // Update map when selected shipment, directions, or center changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !shipmentCoords.length) return;
    
    // Clear existing markers
    markersRef.current.forEach(marker => {
      try {
        // Handle AdvancedMarkerElement
        if (marker instanceof google.maps.marker.AdvancedMarkerElement) {
          marker.map = null;
        } 
        // Try standard marker cleanup (custom overlay view will go here too)
        else if (typeof marker.setMap === 'function') {
          marker.setMap(null);
        }
        // Fallback for other types
        else if (marker && typeof marker === 'object') {
          // Try to access an overlay
          if (marker.draw && typeof marker.draw === 'function') {
            try {
              marker.setMap(null);
            } catch (err) {
              console.warn("Could not properly clean up a map overlay", err);
            }
          }
        }
      } catch (e) {
        console.warn("Failed to clean up map marker", e);
      }
    });
    markersRef.current = [];
    
    // Clear any existing polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
    }
    
    // Clear any existing animation interval
    if (animationIntervalRef.current) {
      window.clearInterval(animationIntervalRef.current);
      animationIntervalRef.current = null;
    }
    
    try {
      // Update map center
      map.setCenter(center);
      
      // Add markers for the selected shipment
      if (shipmentCoords[selectedShipmentIndex]) {
        const { origin, destination } = shipmentCoords[selectedShipmentIndex];
        
        // Add origin and destination markers using custom markers
        addMapMarkers(map, origin, destination);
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
            polylineOptions: {
              strokeColor: '#3b82f6',
              strokeOpacity: 0.8,
              strokeWeight: 4
            },
            map
          });
        } else if (shipmentCoords[selectedShipmentIndex]) {
          // If we don't have a valid polyline but we have coordinates, create fallback
          const { origin, destination } = shipmentCoords[selectedShipmentIndex];
          createFallbackRoute(origin, destination);
        }
      }
    } catch (error) {
      console.error("Error updating map:", error);
    }
  }, [directions, selectedShipmentIndex, center, shipmentCoords, isLoaded, addMapMarkers, createFallbackRoute]);
  
  if (!apiKey) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Map className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Map configuration unavailable</h3>
            <p className="text-sm text-muted-foreground">
              {mapError || "Unable to load map. Please try again later."}
            </p>
          </div>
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
            id="multi-shipment-map-container"
            ref={mapContainerRef}
            style={containerStyle}
            className="rounded-md"
            data-testid="multi-shipment-map"
          />
        )}
        
        {directionsError && (
          <Alert className="mt-4 mx-2 mb-2 bg-amber-50 border border-amber-200">
            <AlertTitle className="text-amber-800 font-medium">Route Information</AlertTitle>
            <AlertDescription className="text-amber-700">{directionsError}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}