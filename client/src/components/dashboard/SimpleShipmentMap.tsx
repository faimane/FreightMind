import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getShipmentRoute } from "@/lib/mapUtils";
import { Loader } from 'lucide-react';
import { 
  fetchGoogleMapsApiKey, 
  loadGoogleMapsApi, 
  createMarker, 
  addCurrentLocationMarker,
  addLocationControl
} from '@/lib/googleMapsUtils';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
}

interface SimpleShipmentMapProps {
  shipments: Shipment[];
  className?: string;
  enableDeviceTracking?: boolean;
}

export default function SimpleShipmentMap({ 
  shipments = [], 
  className = "",
  enableDeviceTracking = true 
}: SimpleShipmentMapProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const locationTrackerRef = useRef<any>(null);
  
  // Set up useEffect before any conditional returns
  useEffect(() => {
    if (shipments.length === 0) {
      setIsLoading(false);
      return;
    }
    
    // Get the first active shipment
    const activeShipment = shipments.find(s => s.status === 'in_transit') || shipments[0];
    
    const loadMap = async () => {
      try {
        if (!activeShipment) {
          setMapError("No active shipment to display");
          setIsLoading(false);
          return;
        }
        
        console.log("SimpleShipmentMap active shipment:", activeShipment);
        
        // Fetch Google Maps API key using our utility
        let apiKey;
        try {
          apiKey = await fetchGoogleMapsApiKey();
        } catch (error) {
          setMapError("Failed to fetch maps API key");
          setIsLoading(false);
          return;
        }
        
        // Load Google Maps API using our utility
        try {
          await loadGoogleMapsApi(apiKey, ['places', 'marker', 'geometry']);
        } catch (error) {
          console.error("Error loading Google Maps API:", error);
          setMapError("Failed to load Google Maps API");
          setIsLoading(false);
          return;
        }
        
        // Ensure map container is available
        if (!mapRef.current) {
          setMapError("Map container not found");
          setIsLoading(false);
          return;
        }
        
        // Get route data
        const route = getShipmentRoute(activeShipment.origin, activeShipment.destination);
        
        if (!route.origin || !route.destination) {
          setMapError("Could not determine shipment route");
          setIsLoading(false);
          return;
        }
        
        // Create map
        const map = new window.google.maps.Map(mapRef.current, {
          center: { 
            lat: (route.origin.lat + route.destination.lat) / 2,
            lng: (route.origin.lng + route.destination.lng) / 2
          },
          zoom: 5,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
          zoomControl: true,
        });
        
        mapInstanceRef.current = map;
        
        // Create bounds to fit both markers
        const bounds = new window.google.maps.LatLngBounds();
        
        // Add origin marker
        try {
          createMarker(map, 
            { lat: route.origin.lat, lng: route.origin.lng }, 
            { title: route.origin.name, color: '#3b82f6', label: 'A' }
          );
          bounds.extend({ lat: route.origin.lat, lng: route.origin.lng });
        } catch (err) {
          console.warn("Error creating origin marker:", err);
        }
        
        // Add destination marker
        try {
          createMarker(map, 
            { lat: route.destination.lat, lng: route.destination.lng }, 
            { title: route.destination.name, color: '#10b981', label: 'B' }
          );
          bounds.extend({ lat: route.destination.lat, lng: route.destination.lng });
        } catch (err) {
          console.warn("Error creating destination marker:", err);
        }
        
        // Fit map to bounds
        map.fitBounds(bounds);
        
        // Draw a route line
        try {
          const path = [
            { lat: route.origin.lat, lng: route.origin.lng },
            { lat: route.destination.lat, lng: route.destination.lng }
          ];
          
          const polyline = new window.google.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: '#3b82f6',
            strokeOpacity: 0.8,
            strokeWeight: 3
          });
          
          polyline.setMap(map);
        } catch (err) {
          console.warn("Error creating route polyline:", err);
        }
        
        // Add device location tracking if enabled
        if (enableDeviceTracking) {
          try {
            // Add location tracker but don't start it automatically
            locationTrackerRef.current = addCurrentLocationMarker(map, {
              followUser: false,
              markerTitle: 'Your location',
              markerColor: '#f87171'
            });
            
            // Add location control button to map
            addLocationControl(map, {
              locationTracker: locationTrackerRef.current
            });
          } catch (err) {
            console.warn("Error setting up location tracking:", err);
          }
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('Error initializing map');
        setIsLoading(false);
      }
    };
    
    loadMap();
    
    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        // No need to explicitly destroy the map in Google Maps v3
        mapInstanceRef.current = null;
      }
      
      // Stop location tracking if active
      if (locationTrackerRef.current && locationTrackerRef.current.isTracking()) {
        locationTrackerRef.current.stopTracking();
      }
    };
  }, [shipments, enableDeviceTracking]);
  
  // If no shipments, show empty state
  if (shipments.length === 0) {
    return (
      <div className={`h-[230px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }
  
  // Get active shipment for display
  const activeShipment = shipments.find(s => s.status === 'in_transit') || shipments[0];
  
  // Show loading state
  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-3">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium">Shipment Route</h3>
            <Badge variant="outline" className="text-xs">
              {activeShipment.status}
            </Badge>
          </div>
          <div className="h-[200px] flex flex-col items-center justify-center bg-gray-100 rounded-md">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600">Loading map...</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show error state
  if (mapError) {
    return (
      <Card className={className}>
        <CardContent className="p-3">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium">Shipment Route</h3>
            <Badge variant="outline" className="text-xs">
              {activeShipment.status}
            </Badge>
          </div>
          <div className="h-[200px] flex flex-col items-center justify-center bg-red-50 rounded-md">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{mapError}</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show the map
  return (
    <Card className={className}>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Shipment Route</h3>
          <Badge variant="outline" className="text-xs">
            {activeShipment.status}
          </Badge>
        </div>
        <div ref={mapRef} className="h-[200px] rounded-md border"></div>
        <div className="mt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="bg-blue-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">From: {activeShipment.origin}</span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div className="bg-green-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">To: {activeShipment.destination}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}