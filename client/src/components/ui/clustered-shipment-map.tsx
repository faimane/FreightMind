import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { loadGoogleMapsApi, fetchGoogleMapsApiKey } from '@/lib/googleMapsUtils';

interface ShipmentMarker {
  id: number;
  trackingNumber?: string;
  latitude: number;
  longitude: number;
  status: string;
  title?: string;
}

interface ClusteredShipmentMapProps {
  shipments: ShipmentMarker[];
  height?: string | number;
  width?: string | number;
  className?: string;
  onMarkerClick?: (shipment: ShipmentMarker) => void;
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  customStyles?: google.maps.MapTypeStyle[];
  clusteredView?: boolean; // Added prop to toggle clustering
}

const ClusteredShipmentMap: React.FC<ClusteredShipmentMapProps> = ({
  shipments,
  height = 400,
  width = '100%',
  className,
  onMarkerClick,
  centerLat,
  centerLng, 
  zoom = 10,
  customStyles,
  clusteredView = true
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const markerClustererRef = useRef<any>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();

  // Initialize the map once Google Maps API is loaded
  const initializeMap = useCallback(async () => {
    if (!mapRef.current) return;
    
    try {
      // Load the API if it's not already loaded
      const apiKey = await fetchGoogleMapsApiKey();
      await loadGoogleMapsApi(apiKey);
      
      // Create the map instance
      const mapOptions: google.maps.MapOptions = {
        center: { 
          lat: centerLat || (shipments.length > 0 ? shipments[0].latitude : 40.7128), 
          lng: centerLng || (shipments.length > 0 ? shipments[0].longitude : -74.0060) 
        },
        zoom: zoom,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
        styles: customStyles || [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ]
      };
      
      googleMapRef.current = new google.maps.Map(mapRef.current, mapOptions);
      infoWindowRef.current = new google.maps.InfoWindow();
      
      // If we have markers, add them to the map
      if (shipments.length > 0) {
        addMarkers();
      }
      
      setIsLoading(false);
    } catch (err: any) {
      console.error('Error initializing map:', err);
      setError(err.message || 'Failed to load map');
      setIsLoading(false);
      toast({
        title: 'Error',
        description: 'Failed to load Google Maps',
        variant: 'destructive'
      });
    }
  }, [centerLat, centerLng, zoom, shipments, customStyles, toast]);

  // Add markers to the map
  const addMarkers = useCallback(() => {
    if (!googleMapRef.current) return;
    
    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    
    // If there's a clusterer, clear it
    if (markerClustererRef.current) {
      markerClustererRef.current.clearMarkers();
    }
    
    // Create a marker for each shipment
    const bounds = new google.maps.LatLngBounds();
    const newMarkers: google.maps.Marker[] = [];
    
    for (const shipment of shipments) {
      // Skip markers with invalid coordinates
      if (isNaN(shipment.latitude) || isNaN(shipment.longitude)) {
        console.warn('Invalid coordinates for shipment:', shipment);
        continue;
      }
      
      const position = {
        lat: shipment.latitude,
        lng: shipment.longitude
      };
      
      // Determine marker color based on status
      let markerColor = '#3B82F6'; // Default blue
      switch (shipment.status.toLowerCase()) {
        case 'delivered':
          markerColor = '#10B981'; // Green
          break;
        case 'in_transit':
          markerColor = '#6366F1'; // Indigo
          break;
        case 'pending':
          markerColor = '#F59E0B'; // Amber
          break;
        case 'delayed':
          markerColor = '#EF4444'; // Red
          break;
      }
      
      // Create marker content
      const marker = new google.maps.Marker({
        position,
        map: clusteredView ? null : googleMapRef.current, // Add to map only if not clustering
        title: shipment.title || `Shipment #${shipment.trackingNumber || shipment.id}`,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: markerColor,
          fillOpacity: 0.9,
          strokeWeight: 2,
          strokeColor: '#FFFFFF',
          scale: 8
        },
        // Store the shipment data for later retrieval
        // @ts-ignore - Custom property
        shipmentData: shipment
      });
      
      // Add click event handler
      marker.addListener('click', () => {
        if (infoWindowRef.current) {
          const content = `
            <div style="padding: 8px;">
              <h4 style="margin: 0 0 8px; font-weight: 600;">${shipment.title || `Shipment #${shipment.trackingNumber || shipment.id}`}</h4>
              <p style="margin: 0; color: #666;">Status: <span style="font-weight: 500;">${shipment.status}</span></p>
            </div>
          `;
          
          infoWindowRef.current.setContent(content);
          infoWindowRef.current.open(googleMapRef.current, marker);
        }
        
        if (onMarkerClick) {
          onMarkerClick(shipment);
        }
      });
      
      newMarkers.push(marker);
      bounds.extend(position);
    }
    
    // Store the markers
    markersRef.current = newMarkers;
    
    // If using clustering, add markers to MarkerClusterer
    if (clusteredView && window.google && window.google.maps && newMarkers.length > 0) {
      // Dynamically load MarkerClusterer script
      if (!window.MarkerClusterer) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/@googlemaps/markerclusterer/dist/index.min.js';
        script.async = true;
        
        script.onload = () => {
          if (window.MarkerClusterer && googleMapRef.current) {
            markerClustererRef.current = new window.MarkerClusterer({
              map: googleMapRef.current,
              markers: newMarkers,
              algorithm: new window.SuperClusterAlgorithm({
                radius: 100
              }),
              renderer: {
                render: ({ count, position }: { count: number; position: google.maps.LatLng }) => {
                  return new google.maps.Marker({
                    position,
                    label: { 
                      text: String(count), 
                      color: "#ffffff",
                      fontSize: "14px",
                      fontWeight: "bold"
                    },
                    icon: {
                      path: google.maps.SymbolPath.CIRCLE,
                      fillColor: "#1E40AF",
                      fillOpacity: 0.9,
                      strokeWeight: 2,
                      strokeColor: "#FFFFFF",
                      scale: count < 10 ? 14 : count < 100 ? 16 : 18,
                    },
                    zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
                  });
                }
              }
            });
          }
        };
        
        document.head.appendChild(script);
      } else if (googleMapRef.current) {
        markerClustererRef.current = new window.MarkerClusterer({
          map: googleMapRef.current,
          markers: newMarkers,
          algorithm: new window.SuperClusterAlgorithm({
            radius: 100
          }),
          renderer: {
            render: ({ count, position }: { count: number; position: google.maps.LatLng }) => {
              return new google.maps.Marker({
                position,
                label: { 
                  text: String(count), 
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: "bold"
                },
                icon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: "#1E40AF",
                  fillOpacity: 0.9,
                  strokeWeight: 2,
                  strokeColor: "#FFFFFF",
                  scale: count < 10 ? 14 : count < 100 ? 16 : 18,
                },
                zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
              });
            }
          }
        });
      }
    }
    
    // If we have multiple markers, fit bounds to show all
    if (shipments.length > 1) {
      googleMapRef.current?.fitBounds(bounds);
      
      // Add a small padding to the bounds
      const listener = googleMapRef.current?.addListener('idle', () => {
        googleMapRef.current?.setZoom(googleMapRef.current.getZoom()! - 0.5);
        google.maps.event.removeListener(listener!);
      });
    }
  }, [shipments, onMarkerClick, clusteredView]);

  // Initialize map on component mount
  useEffect(() => {
    initializeMap();
    
    // Cleanup on unmount
    return () => {
      if (infoWindowRef.current) {
        infoWindowRef.current.close();
      }
      
      if (markerClustererRef.current) {
        markerClustererRef.current.clearMarkers();
      }
      
      markersRef.current.forEach(marker => marker.setMap(null));
    };
  }, [initializeMap]);

  // Update markers when shipments change
  useEffect(() => {
    if (googleMapRef.current && !isLoading) {
      addMarkers();
    }
  }, [shipments, addMarkers, isLoading, clusteredView]);

  return (
    <Card className={cn("relative overflow-hidden", className)} style={{ height, width }}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10 p-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-destructive mb-2">Error Loading Map</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      )}
      
      <div 
        ref={mapRef} 
        className="w-full h-full"
        style={{ opacity: isLoading ? 0.3 : 1 }}
      />
    </Card>
  );
};

// Add type definitions to Window interface for MarkerClusterer
declare global {
  interface Window {
    MarkerClusterer: any;
    SuperClusterAlgorithm: any;
  }
}

export default ClusteredShipmentMap;