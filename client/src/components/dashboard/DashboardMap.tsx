import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getShipmentRoute } from "@/lib/mapUtils";
import { Loader, MapPin } from 'lucide-react';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
}

interface DashboardMapProps {
  shipments: Shipment[];
  className?: string;
}

export default function DashboardMap({ shipments, className = "" }: DashboardMapProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapInitialized, setMapInitialized] = useState(false);
  
  // Exit early if no shipments
  if (shipments.length === 0) {
    return (
      <div className={`h-[250px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }

  // Get the first active shipment
  const activeShipment = shipments.find(s => s.status === 'in_transit') || shipments[0];
  console.log("DashboardMap active shipment:", activeShipment);
  
  useEffect(() => {
    // Reset loading state when shipments change
    if (shipments.length > 0) {
      setIsLoading(true);
      initializeMap();
    }
  }, [shipments]);

  function initializeMap() {
    try {
      // Get DOM elements
      const mapElement = document.getElementById('dashboard-map');
      if (!mapElement) {
        console.error("Map element not found");
        setMapError("Map container not found");
        setIsLoading(false);
        return;
      }

      // Ensure the Google Maps API is loaded
      if (!window.google || !window.google.maps) {
        console.error("Google Maps API not loaded");
        setMapError("Google Maps API not loaded");
        setIsLoading(false);
        return;
      }

      // Get route data for the active shipment
      const shipmentRoute = getShipmentRoute(activeShipment.origin, activeShipment.destination);
      
      if (!shipmentRoute.origin || !shipmentRoute.destination) {
        console.error("Route data incomplete", shipmentRoute);
        setMapError("Could not determine shipment route");
        setIsLoading(false);
        return;
      }
      
      // Create map instance
      const map = new window.google.maps.Map(mapElement, {
        center: { 
          lat: (shipmentRoute.origin.lat + shipmentRoute.destination.lat) / 2,
          lng: (shipmentRoute.origin.lng + shipmentRoute.destination.lng) / 2
        },
        zoom: 5,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        fullscreenControl: false,
        mapTypeControl: false,
        streetViewControl: false,
        zoomControl: true,
      });
      
      // Create bounds to fit both markers
      const bounds = new window.google.maps.LatLngBounds();

      // Add origin marker
      try {
        // Try using advanced markers if available
        if (window.google.maps.marker) {
          const originPin = document.createElement('div');
          originPin.innerHTML = `
            <div style="background-color: #3b82f6; color: white; border-radius: 50%; width: 24px; height: 24px; 
                        display: flex; align-items: center; justify-content: center; border: 2px solid white;
                        font-size: 12px; font-weight: bold;">A</div>
          `;
          
          const originMarker = new window.google.maps.marker.AdvancedMarkerElement({
            position: { lat: shipmentRoute.origin.lat, lng: shipmentRoute.origin.lng },
            map,
            title: shipmentRoute.origin.name,
            content: originPin,
          });
        } else {
          // Fall back to regular markers
          const originMarker = new window.google.maps.Marker({
            position: { lat: shipmentRoute.origin.lat, lng: shipmentRoute.origin.lng },
            map,
            title: shipmentRoute.origin.name,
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
        bounds.extend({ lat: shipmentRoute.origin.lat, lng: shipmentRoute.origin.lng });
      } catch (err) {
        console.warn("Error creating origin marker:", err);
        // Don't fail the whole map if marker creation fails
      }

      // Add destination marker
      try {
        // Try using advanced markers if available
        if (window.google.maps.marker) {
          const destinationPin = document.createElement('div');
          destinationPin.innerHTML = `
            <div style="background-color: #10b981; color: white; border-radius: 50%; width: 24px; height: 24px; 
                        display: flex; align-items: center; justify-content: center; border: 2px solid white;
                        font-size: 12px; font-weight: bold;">B</div>
          `;
          
          const destinationMarker = new window.google.maps.marker.AdvancedMarkerElement({
            position: { lat: shipmentRoute.destination.lat, lng: shipmentRoute.destination.lng },
            map,
            title: shipmentRoute.destination.name,
            content: destinationPin,
          });
        } else {
          // Fall back to regular markers
          const destinationMarker = new window.google.maps.Marker({
            position: { lat: shipmentRoute.destination.lat, lng: shipmentRoute.destination.lng },
            map,
            title: shipmentRoute.destination.name,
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
        bounds.extend({ lat: shipmentRoute.destination.lat, lng: shipmentRoute.destination.lng });
      } catch (err) {
        console.warn("Error creating destination marker:", err);
        // Don't fail the whole map if marker creation fails
      }

      // Fit map to bounds
      map.fitBounds(bounds);
      
      // Draw a straight line between origin and destination
      try {
        const path = [
          { lat: shipmentRoute.origin.lat, lng: shipmentRoute.origin.lng },
          { lat: shipmentRoute.destination.lat, lng: shipmentRoute.destination.lng }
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
        // Don't fail if polyline creation fails
      }

      setMapInitialized(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing dashboard map:', error);
      setMapError('Error initializing map');
      setIsLoading(false);
    }
  }

  // Show loading state
  if (isLoading && !mapInitialized) {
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

  // Show the map container that will be populated by Google Maps
  return (
    <Card className={className}>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Shipment Route</h3>
          <Badge variant="outline" className="text-xs">
            {activeShipment.status}
          </Badge>
        </div>
        <div id="dashboard-map" className="h-[200px] rounded-md border"></div>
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