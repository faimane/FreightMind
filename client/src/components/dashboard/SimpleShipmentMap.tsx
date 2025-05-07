import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getShipmentRoute } from "@/lib/mapUtils";
import { Loader } from 'lucide-react';

// Add type definitions for the Google Maps API
declare global {
  interface Window {
    google: typeof google;
    initMap: () => void;
  }
  
  namespace google.maps.marker {
    class AdvancedMarkerElement {
      constructor(options: google.maps.marker.AdvancedMarkerElementOptions);
    }
    
    interface AdvancedMarkerElementOptions {
      position: google.maps.LatLngLiteral;
      map?: google.maps.Map;
      title?: string;
      content?: Node;
    }
  }
}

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
}

export default function SimpleShipmentMap({ shipments, className = "" }: SimpleShipmentMapProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  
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
        
        // Fetch Google Maps API key first
        const apiKeyResponse = await fetch('/api/maps/key');
        if (!apiKeyResponse.ok) {
          setMapError("Failed to fetch maps API key");
          setIsLoading(false);
          return;
        }
        
        const { apiKey } = await apiKeyResponse.json();
        if (!apiKey) {
          setMapError("No API key available");
          setIsLoading(false);
          return;
        }
        
        // Load Google Maps API if not already loaded
        if (!window.google || !window.google.maps) {
          try {
            // Create a promise to load the Google Maps script
            const loadGoogleMapsApi = new Promise<void>((resolve, reject) => {
              const script = document.createElement('script');
              script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,marker&callback=initMap`;
              script.async = true;
              script.defer = true;
              
              // Define the callback that Google Maps will call
              window.initMap = () => {
                resolve();
              };
              
              script.onerror = () => {
                reject(new Error('Failed to load Google Maps API'));
              };
              
              document.head.appendChild(script);
            });
            
            // Wait for the API to load
            await loadGoogleMapsApi;
          } catch (error) {
            console.error("Error loading Google Maps API:", error);
            setMapError("Failed to load Google Maps API");
            setIsLoading(false);
            return;
          }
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
        
        // Add origin marker using AdvancedMarkerElement if available
        try {
          // Check if AdvancedMarkerElement is available
          if (window.google.maps.marker && window.google.maps.marker.AdvancedMarkerElement) {
            // Create marker element
            const markerDiv = document.createElement('div');
            markerDiv.className = 'marker-container';
            markerDiv.innerHTML = `
              <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                background-color: #3b82f6;
                color: white;
                font-weight: bold;
                border: 2px solid white;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
              ">A</div>
            `;
            
            const originMarker = new window.google.maps.marker.AdvancedMarkerElement({
              map,
              position: { lat: route.origin.lat, lng: route.origin.lng },
              title: route.origin.name,
              content: markerDiv
            });
          } else {
            // Fallback to standard Marker
            const originMarker = new window.google.maps.Marker({
              position: { lat: route.origin.lat, lng: route.origin.lng },
              map,
              title: route.origin.name,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                fillColor: '#3b82f6', // Blue
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 8,
              },
              label: {
                text: 'A',
                color: 'white',
                fontSize: '12px',
                fontWeight: 'bold'
              }
            });
          }
          
          bounds.extend({ lat: route.origin.lat, lng: route.origin.lng });
        } catch (err) {
          console.warn("Error creating origin marker:", err);
        }
        
        // Add destination marker using AdvancedMarkerElement if available
        try {
          // Check if AdvancedMarkerElement is available
          if (window.google.maps.marker && window.google.maps.marker.AdvancedMarkerElement) {
            // Create marker element
            const markerDiv = document.createElement('div');
            markerDiv.className = 'marker-container';
            markerDiv.innerHTML = `
              <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                background-color: #10b981;
                color: white;
                font-weight: bold;
                border: 2px solid white;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
              ">B</div>
            `;
            
            const destinationMarker = new window.google.maps.marker.AdvancedMarkerElement({
              map,
              position: { lat: route.destination.lat, lng: route.destination.lng },
              title: route.destination.name,
              content: markerDiv
            });
          } else {
            // Fallback to standard Marker
            const destinationMarker = new window.google.maps.Marker({
              position: { lat: route.destination.lat, lng: route.destination.lng },
              map,
              title: route.destination.name,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                fillColor: '#10b981', // Green
                fillOpacity: 1,
                strokeColor: '#ffffff', 
                strokeWeight: 2,
                scale: 8,
              },
              label: {
                text: 'B',
                color: 'white',
                fontSize: '12px',
                fontWeight: 'bold'
              }
            });
          }
          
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
    };
  }, [shipments]);
  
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