import React, { useState, useEffect, useRef } from "react";
import { Map, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchGoogleMapsApiKey, loadGoogleMapsApi } from '@/lib/googleMapsUtils';
import { useLanguage, LanguageProvider } from '@/lib/language-context';

// Declare types for Google Maps API to ensure type safety
declare global {
  interface Window {
    google: typeof google;
  }
  
  namespace google.maps.marker {
    class AdvancedMarkerElement {
      constructor(options: google.maps.marker.AdvancedMarkerElementOptions);
      map: google.maps.Map | null;
      position: google.maps.LatLng | null;
      title: string | null;
      content: Element | null;
      gmpDraggable: boolean;
    }
    
    interface AdvancedMarkerElementOptions {
      map?: google.maps.Map;
      position?: google.maps.LatLng | google.maps.LatLngLiteral;
      title?: string;
      content?: Element;
      zIndex?: number;
    }
    
    class PinElement {
      constructor(options?: PinElementOptions);
      element: HTMLElement;
    }
    
    interface PinElementOptions {
      glyph?: string;
      glyphColor?: string;
      background?: string;
      borderColor?: string;
      scale?: number;
    }
  }
}

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";

// Helper component for safely using languages
function SafeLanguageWrapper({ children }: { children: React.ReactNode }) {
  try {
    // If useLanguage works, just render children
    useLanguage();
    return <>{children}</>;
  } catch (error) {
    // If it fails, wrap in a LanguageProvider with default language
    return (
      <LanguageProvider>
        {children}
      </LanguageProvider>
    );
  }
}

interface ShipmentForMap {
  id?: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery?: string;
}

interface SimpleShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
  title?: string;
  description?: string;
}

// The internal map component that uses the language context
function SimpleShipmentMapInternal({ 
  shipments = [], 
  className, 
  title,
  description
}: SimpleShipmentMapProps) {
  const { t } = useLanguage();
  
  // Use translations with fallback to props
  const mapTitle = title || t('shipment.shipment_map');
  const mapDescription = description || t('shipment.view_and_track');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapId = useRef(`map-${Math.random().toString(36).substring(2, 9)}`);

  // Initialize the map
  useEffect(() => {
    console.log("SimpleShipmentMap received shipments:", shipments.length);
    
    // No shipments = nothing to show
    if (shipments.length === 0) {
      setIsLoading(false);
      return;
    }

    let mapInstance: google.maps.Map | null = null;
    let markers: (google.maps.Marker | google.maps.marker.AdvancedMarkerElement)[] = [];
    let retryCount = 0;
    const maxRetries = 3;
    
    async function initMap() {
      try {
        // Delay to ensure the DOM is ready
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Check if map container exists
        const mapContainer = mapRef.current || document.getElementById(mapId.current);
        if (!mapContainer) {
          console.warn("Map container not found, will retry", retryCount + 1, "of", maxRetries);
          
          if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(initMap, 500); // Try again after a delay
            return;
          }
          
          setError(t('map.container_not_found'));
          setIsLoading(false);
          return;
        }
        
        // Fetch Google Maps API key
        const apiKey = await fetchGoogleMapsApiKey();
        console.log("API key fetched:", !!apiKey);
        
        // Load Google Maps JS API
        await loadGoogleMapsApi(apiKey);
        console.log("Google Maps API loaded");
        
        // Create map centered on first shipment
        mapInstance = new google.maps.Map(mapContainer, {
          center: { lat: 0, lng: 0 },
          zoom: 2,
          mapTypeId: google.maps.MapTypeId.ROADMAP,
          fullscreenControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          zoomControl: true,
        });
        
        // Geocode all origins and destinations
        const geocoder = new google.maps.Geocoder();
        const bounds = new google.maps.LatLngBounds();
        let hasValidCoordinates = false;
        
        // Process each shipment
        for (const shipment of shipments) {
          try {
            // Geocode origin
            const originResults = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
              geocoder.geocode({ address: shipment.origin }, (results, status) => {
                if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
                  resolve(results);
                } else {
                  reject(new Error(`Geocoding failed for ${shipment.origin}: ${status}`));
                }
              });
            });
            
            // Geocode destination
            const destResults = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
              geocoder.geocode({ address: shipment.destination }, (results, status) => {
                if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
                  resolve(results);
                } else {
                  reject(new Error(`Geocoding failed for ${shipment.destination}: ${status}`));
                }
              });
            });
            
            const originLocation = originResults[0].geometry.location;
            const destLocation = destResults[0].geometry.location;
            
            // Create origin marker using AdvancedMarkerElement if available
            let originMarker: google.maps.Marker | google.maps.marker.AdvancedMarkerElement;
            let destMarker: google.maps.Marker | google.maps.marker.AdvancedMarkerElement;
            
            if (google.maps.marker && google.maps.marker.AdvancedMarkerElement) {
              // Use AdvancedMarkerElement
              const pinA = new google.maps.marker.PinElement({
                glyph: "A",
                glyphColor: "white",
                background: "#1e88e5",
                borderColor: "#0d47a1"
              });
              
              originMarker = new google.maps.marker.AdvancedMarkerElement({
                map: mapInstance,
                position: originLocation,
                title: `${t('shipment.origin')}: ${shipment.origin}`,
                content: pinA.element
              });
              
              const pinB = new google.maps.marker.PinElement({
                glyph: "B",
                glyphColor: "white",
                background: "#43a047",
                borderColor: "#2e7d32"
              });
              
              destMarker = new google.maps.marker.AdvancedMarkerElement({
                map: mapInstance,
                position: destLocation,
                title: `${t('shipment.destination')}: ${shipment.destination}`,
                content: pinB.element
              });
            } else {
              // Fall back to legacy Marker if AdvancedMarkerElement is not available
              originMarker = new google.maps.Marker({
                position: originLocation,
                map: mapInstance,
                title: `${t('shipment.origin')}: ${shipment.origin}`,
                label: "A",
              });
              
              destMarker = new google.maps.Marker({
                position: destLocation,
                map: mapInstance,
                title: `${t('shipment.destination')}: ${shipment.destination}`,
                label: "B",
              });
            }
            
            // Create a line between origin and destination
            new google.maps.Polyline({
              path: [
                { lat: originLocation.lat(), lng: originLocation.lng() },
                { lat: destLocation.lat(), lng: destLocation.lng() }
              ],
              geodesic: true,
              strokeColor: '#3b82f6',
              strokeOpacity: 0.5,
              strokeWeight: 2,
              map: mapInstance
            });
            
            // Add markers to the collection for cleanup
            markers.push(originMarker, destMarker);
            
            // Extend bounds to include the new points
            bounds.extend(originLocation);
            bounds.extend(destLocation);
            hasValidCoordinates = true;
            
          } catch (error) {
            console.warn(`Error processing shipment ${shipment.trackingNumber}:`, error);
            // Continue with other shipments
          }
        }
        
        // Fit the map to the bounds of all markers
        if (hasValidCoordinates) {
          mapInstance.fitBounds(bounds);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error("Error initializing map:", error);
        setError(t('common.error'));
        setIsLoading(false);
      }
    }
    
    initMap();
    
    // Cleanup function
    return () => {
      // Remove all markers from the map
      markers.forEach(marker => {
        if (marker instanceof google.maps.Marker) {
          marker.setMap(null);
        } else if (marker instanceof google.maps.marker.AdvancedMarkerElement) {
          marker.map = null;
        }
      });
    };
  }, [shipments, t]);
  
  // Show loading state
  if (isLoading) {
    return (
      <Card className={cn("w-full overflow-hidden", className)}>
        <CardHeader className="px-6 py-4">
          <CardTitle>{mapTitle}</CardTitle>
          <CardDescription>{mapDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center bg-muted/20 min-h-[350px] p-0">
          <div className="flex items-center justify-center w-full h-[350px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-muted-foreground ml-3">{t('common.loading')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show error state
  if (error) {
    return (
      <Card className={cn("w-full overflow-hidden", className)}>
        <CardHeader className="px-6 py-4">
          <CardTitle>{mapTitle}</CardTitle>
          <CardDescription>{mapDescription}</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[350px] p-6">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  // No shipments to display
  if (shipments.length === 0) {
    return (
      <Card className={cn("w-full overflow-hidden", className)}>
        <CardHeader className="px-6 py-4">
          <CardTitle>{mapTitle}</CardTitle>
          <CardDescription>{mapDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center bg-muted/20 min-h-[350px] p-0">
          <div className="text-center">
            <Map className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">{t('shipment.no_shipments_found')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Show map
  return (
    <Card className={cn("w-full overflow-hidden", className)}>
      <CardHeader className="px-6 py-4">
        <CardTitle>{mapTitle}</CardTitle>
        <CardDescription>{mapDescription}</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div 
          id={mapId.current}
          ref={mapRef} 
          className="h-[350px] w-full" 
        />
      </CardContent>
    </Card>
  );
}

// Export the wrapped component as default
export default function SimpleShipmentMap(props: SimpleShipmentMapProps) {
  return (
    <SafeLanguageWrapper>
      <SimpleShipmentMapInternal {...props} />
    </SafeLanguageWrapper>
  );
}