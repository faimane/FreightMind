import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Map, Loader2, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  fetchGoogleMapsApiKey, 
  loadGoogleMapsApi, 
  createMarker, 
  addCurrentLocationMarker,
  addLocationControl 
} from '@/lib/googleMapsUtils';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface CustomMapRoute {
  polyline?: string;
  distance?: number;
  duration?: number;
}

interface ShipmentForMap {
  id?: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery?: string;
  mapRoute?: CustomMapRoute | google.maps.DirectionsResult | null;
}

interface ShipmentCoords {
  origin: { lat: number; lng: number; name: string };
  destination: { lat: number; lng: number; name: string };
}

interface EnhancedShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
  title?: string;
  description?: string;
  centered?: boolean;
  enableDeviceTracking?: boolean;
}

export default function EnhancedShipmentMap({ 
  shipments = [], 
  className, 
  title = "Shipment Map",
  description = "View and track your shipments",
  centered = false,
  enableDeviceTracking = true
}: EnhancedShipmentMapProps) {
  // State for map
  const [mapError, setMapError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapInitialized, setMapInitialized] = useState(false);
  
  // State for shipment data
  const [shipmentCoords, setShipmentCoords] = useState<ShipmentCoords[]>([]);
  const [selectedShipmentIndex, setSelectedShipmentIndex] = useState(0);
  
  // State for routing
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [directionsError, setDirectionsError] = useState<string | null>(null);
  
  // Device tracking
  const [deviceTrackingActive, setDeviceTrackingActive] = useState(false);
  
  // Generate a stable ID for the map container
  const mapContainerId = useMemo(() => `shipment-map-${Math.floor(Math.random() * 10000)}`, []);
  
  // References
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<(google.maps.Marker | google.maps.marker.AdvancedMarkerElement)[]>([]);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const locationTrackerRef = useRef<any>(null);
  
  // Initialize the map
  useEffect(() => {
    console.info("EnhancedShipmentMap received shipments:", shipments);
    
    // Always set loading to false if no shipments
    if (shipments.length === 0) {
      console.warn("No shipments provided to map component");
      setIsLoading(false);
      return;
    }
    
    async function initializeMapWithRetry() {
      try {
        console.log("Initializing map with container ID:", mapContainerId);
        setIsLoading(true);
        
        // Fetch API key
        const apiKey = await fetchGoogleMapsApiKey();
        console.log("Google Maps API key fetched:", apiKey ? "✓" : "✗");
        
        // Load Google Maps API
        await loadGoogleMapsApi(apiKey, ['places', 'marker', 'geometry']);
        console.log("Google Maps API loaded");
        
        // Get coordinates for all shipments
        const coords = await Promise.all(
          shipments.map(async (shipment) => {
            console.log("Getting coordinates for shipment:", shipment.trackingNumber);
            return getCoordinatesForShipment(shipment, apiKey);
          })
        );
        
        // Filter out any null results
        const validCoords = coords.filter(Boolean) as ShipmentCoords[];
        console.log("Valid coordinates found:", validCoords.length, "of", shipments.length);
        setShipmentCoords(validCoords);
        
        if (validCoords.length === 0) {
          console.error("No valid coordinates found for any shipments");
          setMapError("Could not determine coordinates for any shipments");
          setIsLoading(false);
          return;
        }
        
        // Wait for the map container to be fully rendered
        setTimeout(() => {
          // Create map instance if it doesn't exist yet
          if (!mapInstanceRef.current && mapRef.current) {
            const { origin, destination } = validCoords[0];
            const center = {
              lat: (origin.lat + destination.lat) / 2,
              lng: (origin.lng + destination.lng) / 2
            };
            
            // Create map
            const map = new google.maps.Map(mapRef.current, {
              center,
              zoom: 5,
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
                trackingFrequency: 3000,
                enableHighAccuracy: true,
                showAccuracyRadius: true,
                markerIcon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: '#f87171',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                }
              });
              
              addLocationControl(map, {
                locationTracker: locationTrackerRef.current
              });
            }
          }
          
          // Add all shipments to the map
          if (validCoords.length > 0 && mapInstanceRef.current) {
            const map = mapInstanceRef.current;
            const bounds = new google.maps.LatLngBounds();
            const allMarkers: (google.maps.Marker | google.maps.marker.AdvancedMarkerElement)[] = [];
            
            // Add markers for all shipments
            validCoords.forEach((coords, index) => {
              // Add origin marker
              const originMarker = createMarker(
                map,
                { lat: coords.origin.lat, lng: coords.origin.lng },
                { 
                  title: coords.origin.name,
                  label: `${index + 1}A`,
                  icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    fillColor: '#3b82f6',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                    scale: 8
                  }
                }
              );
              
              // Add destination marker
              const destinationMarker = createMarker(
                map,
                { lat: coords.destination.lat, lng: coords.destination.lng },
                { 
                  title: coords.destination.name,
                  label: `${index + 1}B`,
                  icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    fillColor: '#10b981',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                    scale: 8
                  }
                }
              );
              
              allMarkers.push(originMarker, destinationMarker);
              
              // Extend bounds to include this shipment
              bounds.extend({ lat: coords.origin.lat, lng: coords.origin.lng });
              bounds.extend({ lat: coords.destination.lat, lng: coords.destination.lng });
              
              // Draw simple line between origin and destination
              new google.maps.Polyline({
                path: [
                  { lat: coords.origin.lat, lng: coords.origin.lng },
                  { lat: coords.destination.lat, lng: coords.destination.lng }
                ],
                strokeColor: index === selectedShipmentIndex ? '#3b82f6' : '#94a3b8',
                strokeOpacity: 0.5,
                strokeWeight: 2,
                map
              });
            });
            
            // Store all markers for cleanup
            markersRef.current = allMarkers;
            
            // Fit the map to include all markers
            if (map) {
              map.fitBounds(bounds, { 
                top: 50, 
                right: 50, 
                bottom: 50, 
                left: 50 
              });
            }
          }
          
          setIsLoading(false);
        }, 200);
      } catch (error) {
        console.error("Error initializing map:", error);
        setMapError("Failed to initialize map. Please try again later.");
        setIsLoading(false);
      }
    }

    // Give the DOM time to render the map container
    const initTimer = setTimeout(() => {
      initializeMapWithRetry();
    }, 300);
    
    return () => {
      clearTimeout(initTimer);
      
      // Clean up on unmount
      if (markersRef.current.length > 0) {
        markersRef.current.forEach(marker => {
          if (marker instanceof google.maps.Marker) {
            marker.setMap(null);
          }
        });
        markersRef.current = [];
      }
      
      // Stop location tracking if active
      if (locationTrackerRef.current && locationTrackerRef.current.isTracking) {
        try {
          locationTrackerRef.current.stopTracking();
        } catch (e) {
          console.warn("Error stopping location tracking:", e);
        }
      }
    };
  }, [mapContainerId, shipments, enableDeviceTracking, selectedShipmentIndex]);

  // Separate function for map initialization
  async function initializeMap() {
    try {
      console.log("Initializing map with container ID:", mapContainerId);
      setIsLoading(true);
      
      // Fetch API key
      const apiKey = await fetchGoogleMapsApiKey();
      console.log("Google Maps API key fetched:", apiKey ? "✓" : "✗");
      
      // Load Google Maps API
      await loadGoogleMapsApi(apiKey, ['places', 'marker', 'geometry']);
      console.log("Google Maps API loaded");
      
      // Get coordinates for all shipments
      const coords = await Promise.all(
        shipments.map(async (shipment) => {
          console.log("Getting coordinates for shipment:", shipment.trackingNumber);
          return getCoordinatesForShipment(shipment, apiKey);
        })
      );
      
      // Filter out any null results
      const validCoords = coords.filter(Boolean) as ShipmentCoords[];
      console.log("Valid coordinates found:", validCoords.length, "of", shipments.length);
      setShipmentCoords(validCoords);
      
      if (validCoords.length === 0) {
        console.error("No valid coordinates found for any shipments");
        setMapError("Could not determine coordinates for any shipments");
        setIsLoading(false);
        return;
      }
        
        // Create map instance
        if (!mapInstanceRef.current && mapRef.current) {
          // Use first shipment for initial center
          const { origin, destination } = validCoords[0];
          const center = {
            lat: (origin.lat + destination.lat) / 2,
            lng: (origin.lng + destination.lng) / 2
          };
          
          // Create map
          const map = new google.maps.Map(mapRef.current, {
            center,
            zoom: 5,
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
              trackingFrequency: 3000,     // Update frequency in ms
              enableHighAccuracy: true,    // Use high-accuracy mode
              showAccuracyRadius: true,    // Show accuracy circle
              markerIcon: {                // Custom marker icon
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: '#f87171',
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 8
              }
            });
            
            addLocationControl(map, {
              locationTracker: locationTrackerRef.current
            });
          }
        }
        
        // Add all shipments to the map first
        if (validCoords.length > 0 && mapInstanceRef.current) {
          const map = mapInstanceRef.current;
          const bounds = new google.maps.LatLngBounds();
          const allMarkers: (google.maps.Marker | google.maps.marker.AdvancedMarkerElement)[] = [];
          
          // Add markers for all shipments
          validCoords.forEach((coords, index) => {
            // Origin marker (blue)
            const originMarker = createMarker(
              map,
              { lat: coords.origin.lat, lng: coords.origin.lng },
              { 
                title: coords.origin.name,
                label: `${index + 1}A`,
                icon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: '#3b82f6',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                }
              }
            );
            
            // Destination marker (green)
            const destinationMarker = createMarker(
              map,
              { lat: coords.destination.lat, lng: coords.destination.lng },
              { 
                title: coords.destination.name,
                label: `${index + 1}B`,
                icon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: '#10b981',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                }
              }
            );
            
            allMarkers.push(originMarker, destinationMarker);
            
            // Create info windows for the markers
            const originInfo = new google.maps.InfoWindow({
              content: `<div style="padding: 8px;"><strong>Shipment #${index + 1} Origin:</strong> ${coords.origin.name}</div>`
            });
            
            const destinationInfo = new google.maps.InfoWindow({
              content: `<div style="padding: 8px;"><strong>Shipment #${index + 1} Destination:</strong> ${coords.destination.name}</div>`
            });
            
            if (originMarker instanceof google.maps.Marker) {
              originMarker.addListener('click', () => {
                originInfo.open(map, originMarker);
                setSelectedShipmentIndex(index);
              });
            } else {
              // For AdvancedMarkerElement
              (originMarker as any).addEventListener('click', () => {
                originInfo.open({ map, anchor: originMarker as any });
                setSelectedShipmentIndex(index);
              });
            }
            
            if (destinationMarker instanceof google.maps.Marker) {
              destinationMarker.addListener('click', () => {
                destinationInfo.open(map, destinationMarker);
                setSelectedShipmentIndex(index);
              });
            } else {
              // For AdvancedMarkerElement
              (destinationMarker as any).addEventListener('click', () => {
                destinationInfo.open({ map, anchor: destinationMarker as any });
                setSelectedShipmentIndex(index);
              });
            }
            
            // Extend bounds to include this shipment
            bounds.extend({ lat: coords.origin.lat, lng: coords.origin.lng });
            bounds.extend({ lat: coords.destination.lat, lng: coords.destination.lng });
            
            // Draw simple line between origin and destination for each shipment
            const polyline = new google.maps.Polyline({
              path: [
                { lat: coords.origin.lat, lng: coords.origin.lng },
                { lat: coords.destination.lat, lng: coords.destination.lng }
              ],
              strokeColor: index === selectedShipmentIndex ? '#3b82f6' : '#94a3b8',
              strokeOpacity: 0.5,
              strokeWeight: 2,
              map
            });
          });
          
          // Store all markers for cleanup
          markersRef.current = allMarkers;
          
          // Fit the map to include all markers
          if (map) {
            map.fitBounds(bounds, { 
              top: 50, 
              right: 50, 
              bottom: 50, 
              left: 50 
            });
          }
          
          // Still show detailed route for selected shipment
          showShipmentRoute(validCoords[selectedShipmentIndex], shipments[selectedShipmentIndex]);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error("Error initializing map:", error);
        setMapError("Failed to initialize map. Please try again later.");
        setIsLoading(false);
      }
    }
    
    // Clean up on unmount
    return () => {
      clearMapElements();
      
      // Stop location tracking if active
      if (locationTrackerRef.current && locationTrackerRef.current.isTracking()) {
        locationTrackerRef.current.stopTracking();
      }
    };
  }, [shipments, enableDeviceTracking, mapContainerId]);
  
  // Update map when selected shipment changes
  useEffect(() => {
    if (shipmentCoords.length > 0 && selectedShipmentIndex < shipmentCoords.length) {
      showShipmentRoute(
        shipmentCoords[selectedShipmentIndex], 
        shipments[selectedShipmentIndex]
      );
    }
  }, [selectedShipmentIndex, shipmentCoords]);
  
  // Get coordinates for a shipment
  async function getCoordinatesForShipment(
    shipment: ShipmentForMap, 
    apiKey: string
  ): Promise<ShipmentCoords | null> {
    try {
      // Try to geocode the origin and destination addresses
      const originCoords = await geocodeAddress(shipment.origin, apiKey);
      const destinationCoords = await geocodeAddress(shipment.destination, apiKey);
      
      if (!originCoords || !destinationCoords) {
        console.error(`Failed to geocode addresses for shipment ${shipment.trackingNumber}`);
        return null;
      }
      
      return {
        origin: { ...originCoords, name: shipment.origin },
        destination: { ...destinationCoords, name: shipment.destination }
      };
    } catch (error) {
      console.error(`Error getting coordinates for shipment ${shipment.trackingNumber}:`, error);
      return null;
    }
  }
  
  // Geocode an address to get coordinates
  async function geocodeAddress(
    address: string, 
    apiKey: string
  ): Promise<{ lat: number; lng: number } | null> {
    if (!address) return null;
    
    try {
      // Try to use the Geocoding API directly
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
      
      // Try using the backend geocoding service as fallback
      try {
        const fallbackResponse = await fetch(`/api/maps/geocode?address=${encodeURIComponent(address)}`);
        
        if (!fallbackResponse.ok) {
          throw new Error(`Backend geocoding error: ${fallbackResponse.status}`);
        }
        
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData.geometry && fallbackData.geometry.location) {
          const { lat, lng } = fallbackData.geometry.location;
          console.log(`Successfully geocoded address "${address}" with backend service`);
          return { lat, lng };
        } else {
          throw new Error("Backend geocoding returned invalid coordinates");
        }
      } catch (fallbackError) {
        console.error("Fallback geocoding also failed:", fallbackError);
        setMapError(`Could not find location for address: "${address}". Please check the address and try again.`);
        return null;
      }
    }
  }
  
  // Show route for a specific shipment
  function showShipmentRoute(
    coords: ShipmentCoords, 
    shipment: ShipmentForMap
  ) {
    if (!mapInstanceRef.current) return;
    
    const map = mapInstanceRef.current;
    
    // Only clear directions and polylines but keep markers
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
    }
    
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
    
    // Add markers for origin and destination
    try {
      // Origin marker (blue)
      const originMarker = createMarker(
        map,
        { lat: coords.origin.lat, lng: coords.origin.lng },
        { 
          title: coords.origin.name,
          label: 'A',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: '#3b82f6',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            scale: 10
          }
        }
      );
      
      // Destination marker (green)
      const destinationMarker = createMarker(
        map,
        { lat: coords.destination.lat, lng: coords.destination.lng },
        { 
          title: coords.destination.name,
          label: 'B',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: '#10b981',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            scale: 10
          }
        }
      );
      
      // Store markers for later cleanup
      markersRef.current = [originMarker, destinationMarker];
      
      // Create info windows for the markers
      const originInfo = new google.maps.InfoWindow({
        content: `<div style="padding: 8px;"><strong>Origin:</strong> ${coords.origin.name}</div>`
      });
      
      const destinationInfo = new google.maps.InfoWindow({
        content: `<div style="padding: 8px;"><strong>Destination:</strong> ${coords.destination.name}</div>`
      });
      
      // Add click listeners to show info windows
      if (originMarker instanceof google.maps.Marker) {
        originMarker.addListener('click', () => {
          originInfo.open(map, originMarker as google.maps.Marker);
        });
      } else {
        // For AdvancedMarkerElement
        (originMarker as google.maps.marker.AdvancedMarkerElement).addEventListener('click', () => {
          originInfo.open({
            map: map,
            anchor: originMarker as google.maps.marker.AdvancedMarkerElement,
          });
        });
      }
      
      if (destinationMarker instanceof google.maps.Marker) {
        destinationMarker.addListener('click', () => {
          destinationInfo.open(map, destinationMarker as google.maps.Marker);
        });
      } else {
        // For AdvancedMarkerElement
        (destinationMarker as google.maps.marker.AdvancedMarkerElement).addEventListener('click', () => {
          destinationInfo.open({
            map: map,
            anchor: destinationMarker as google.maps.marker.AdvancedMarkerElement,
          });
        });
      }
    } catch (error) {
      console.error("Error adding markers:", error);
    }
    
    // Calculate and display the route
    try {
      // Check if mapRoute has a custom polyline property (our CustomMapRoute)
      const customRoute = shipment.mapRoute as CustomMapRoute;
      if (customRoute && customRoute.polyline) {
        // Use stored route data if available
        try {
          // Create a polyline from stored path
          const path = google.maps.geometry.encoding.decodePath(customRoute.polyline);
          
          polylineRef.current = new google.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: '#3b82f6',
            strokeOpacity: 0.8,
            strokeWeight: 4,
            map
          });
          
          // Set route info
          setRouteInfo({
            distance: typeof customRoute.distance === 'number' 
              ? `${Math.round(customRoute.distance)} km` 
              : "Unknown distance",
            duration: typeof customRoute.duration === 'number'
              ? `${Math.round(customRoute.duration / 60)} mins` 
              : "Unknown duration"
          });
          
          // Create bounds to fit the route
          const bounds = new google.maps.LatLngBounds();
          path.forEach(point => bounds.extend(point));
          map.fitBounds(bounds);
          
          setDirectionsError(null);
          return;
        } catch (error) {
          console.warn("Error using stored route data:", error);
        }
      }
      
      // Request directions from the API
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
        origin: { lat: coords.origin.lat, lng: coords.origin.lng },
        destination: { lat: coords.destination.lat, lng: coords.destination.lng },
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
            setDirectionsError(null);
          }
        } else {
          console.info(`Directions request returned no results. Status: ${status}`);
          createFallbackRoute(coords);
        }
      });
    } catch (error) {
      console.error("Error calculating route:", error);
      createFallbackRoute(coords);
    }
  }
  
  // Create a fallback route visualization when directions service fails
  function createFallbackRoute(coords: ShipmentCoords) {
    if (!mapInstanceRef.current) return;
    
    const map = mapInstanceRef.current;
    const origin = coords.origin;
    const destination = coords.destination;
    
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
      
      // Create an animated polyline
      polylineRef.current = new google.maps.Polyline({
        path: [
          { lat: origin.lat, lng: origin.lng },
          { lat: destination.lat, lng: destination.lng }
        ],
        geodesic: true,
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
        map
      });
      
      // Animate the icons
      let count = 0;
      const animateIcons = setInterval(() => {
        if (polylineRef.current) {
          const icons = polylineRef.current.get('icons');
          if (icons && icons.length > 0) {
            icons[0].offset = (count / 2) + '%';
            polylineRef.current.set('icons', icons);
            count = (count + 1) % 200;
          }
        } else {
          clearInterval(animateIcons);
        }
      }, 50);
      
      // Create bounds for the route
      const bounds = new google.maps.LatLngBounds();
      bounds.extend({ lat: origin.lat, lng: origin.lng });
      bounds.extend({ lat: destination.lat, lng: destination.lng });
      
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
      
      // Show warning about fallback route
      setDirectionsError(
        `Showing approximate direct route. Actual road routes may vary significantly.`
      );
    } catch (error) {
      console.error("Error creating fallback route:", error);
      setDirectionsError("Unable to visualize route between locations.");
    }
  }
  
  // Clear map markers and polylines
  function clearMapElements() {
    // Clear markers
    markersRef.current.forEach(marker => {
      if (marker instanceof google.maps.Marker) {
        marker.setMap(null);
      } else if (marker instanceof google.maps.marker.AdvancedMarkerElement) {
        // For AdvancedMarkerElement
        marker.map = null;
      }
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
  
  // Toggle device tracking
  function toggleDeviceTracking() {
    if (!locationTrackerRef.current) return;
    
    if (deviceTrackingActive) {
      locationTrackerRef.current.stopTracking();
      setDeviceTrackingActive(false);
    } else {
      locationTrackerRef.current.startTracking();
      setDeviceTrackingActive(true);
    }
  }
  
  // No shipments to display
  if (shipments.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center bg-muted/20 min-h-[300px]">
          <div className="text-center">
            <Map className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No shipments to display</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show loading state
  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center bg-muted/20 min-h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-muted-foreground">Loading map...</p>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (mapError) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[300px]">
          <Alert variant="destructive">
            <AlertTitle>Error loading map</AlertTitle>
            <AlertDescription>{mapError}</AlertDescription>
          </Alert>
          <div className="mt-4 space-y-2">
            {shipments.map((shipment, index) => (
              <div key={shipment.trackingNumber} className="border p-3 rounded-md">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{shipment.trackingNumber}</span>
                  <Badge variant={shipment.status === 'delivered' ? 'outline' : 'default'} className={shipment.status === 'delivered' ? 'text-green-600 bg-green-50' : ''}>
                    {shipment.status}
                  </Badge>
                </div>
                <div className="text-sm mt-2 space-y-1">
                  <div><span className="text-muted-foreground">From:</span> {shipment.origin}</div>
                  <div><span className="text-muted-foreground">To:</span> {shipment.destination}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show the map
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {enableDeviceTracking && (
            <div className="flex items-center space-x-2">
              <Switch 
                id="device-tracking" 
                checked={deviceTrackingActive}
                onCheckedChange={toggleDeviceTracking}
              />
              <Label htmlFor="device-tracking" className="cursor-pointer">
                Track My Device
              </Label>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="px-6 py-3 border-b">
          <Select 
            value={selectedShipmentIndex.toString()} 
            onValueChange={(value) => setSelectedShipmentIndex(parseInt(value))}
          >
            <SelectTrigger className="w-full md:w-[300px]">
              <SelectValue placeholder="Select a shipment" />
            </SelectTrigger>
            <SelectContent>
              {shipments.map((shipment, index) => (
                <SelectItem key={shipment.trackingNumber} value={index.toString()}>
                  {shipment.trackingNumber} - {shipment.status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {directionsError && (
          <Alert className="mx-6 mt-3 mb-0">
            <Navigation className="h-4 w-4" />
            <AlertTitle>Route Information</AlertTitle>
            <AlertDescription>{directionsError}</AlertDescription>
          </Alert>
        )}
        
        <div 
          id={mapContainerId}
          ref={mapRef} 
          className="h-[400px] w-full" 
          style={{ minHeight: '350px' }} 
        />
      </CardContent>
      
      {routeInfo && (
        <CardFooter className="px-6 py-3 border-t">
          <div className="w-full flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-sm font-medium block">Distance</span>
                <span className="text-sm text-muted-foreground">{routeInfo.distance}</span>
              </div>
              <div>
                <span className="text-sm font-medium block">Est. Duration</span>
                <span className="text-sm text-muted-foreground">{routeInfo.duration}</span>
              </div>
            </div>
            <div>
              <Badge variant="outline" className="ml-auto">
                {shipments[selectedShipmentIndex].status}
              </Badge>
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}