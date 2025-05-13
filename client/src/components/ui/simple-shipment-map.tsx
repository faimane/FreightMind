import React, { useState, useEffect, useRef } from "react";
import { Map, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchGoogleMapsApiKey, loadGoogleMapsApi } from '@/lib/googleMapsUtils';
import { useLanguage, LanguageProvider } from '@/lib/language-context';

// Declare global window.google
declare global {
  interface Window {
    google: typeof google;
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
  // Create a stable map ID that won't change on rerenders
  const mapId = useRef<string>(`shipment-map-${Math.random().toString(36).substring(2, 9)}`);
  // Log the map ID for debugging
  useEffect(() => {
    console.log("Map container ID:", mapId.current);
  }, []);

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
    const maxRetries = 6; // Increased from 3 to 6 for better chances in non-English languages
    
    async function initMap() {
      try {
        // Longer delay to ensure the DOM is fully ready in all languages
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Enhanced check for map container with better error handling
        const mapContainer = mapRef.current || document.getElementById(mapId.current);
        if (!mapContainer) {
          const errorMsg = t('map.container_not_found') || 'Map container not found in DOM';
          console.warn(errorMsg, "- retry attempt", retryCount + 1, "of", maxRetries);
          
          if (retryCount < maxRetries) {
            retryCount++;
            // Exponential backoff for retries
            setTimeout(initMap, 1000 * (retryCount)); 
            return;
          }
          
          // Fallback message in case translation isn't working
          setError(errorMsg);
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
            
            try {
              // Check if we can use Advanced Markers
              if (google.maps.marker && 
                  typeof google.maps.marker.AdvancedMarkerElement === 'function' && 
                  typeof google.maps.marker.PinElement === 'function') {
                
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
                throw new Error("Advanced markers not available");
              }
            } catch (error) {
              // Fall back to legacy Marker if AdvancedMarkerElement is not available
              console.log("Using standard markers as advanced markers are not available");
              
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
        // Provide fallback for translation in case it fails
        const errorMsg = t('map.error_loading') || 'Error loading map';
        setError(errorMsg);
        setIsLoading(false);
      }
    }
    
    initMap();
    
    // Cleanup function
    return () => {
      // Safely remove all markers from the map
      markers.forEach(marker => {
        try {
          if (marker instanceof google.maps.Marker) {
            marker.setMap(null);
          } else if (marker instanceof google.maps.marker.AdvancedMarkerElement) {
            marker.map = null;
          }
        } catch (error) {
          console.log("Marker cleanup handled safely");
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
        <CardContent className="flex flex-col items-center justify-center bg-muted/20 min-h-[380px] p-0">
          <div className="flex items-center justify-center w-full h-[380px]">
            <div className="flex flex-col items-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
              <p className="text-muted-foreground">{t('common.loading')}</p>
            </div>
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
        <CardContent className="min-h-[380px] p-6 flex items-center justify-center">
          <Alert variant="destructive" className="max-w-md">
            <AlertDescription className="flex items-center gap-2">
              <span className="bg-red-100 dark:bg-red-900/30 p-1 rounded-full">
                <Map className="h-4 w-4 text-red-600 dark:text-red-400" />
              </span>
              {error}
            </AlertDescription>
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
        <CardContent className="flex items-center justify-center bg-muted/20 min-h-[380px] p-0">
          <div className="text-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
            <Map className="h-12 w-12 text-primary/70 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">{t('shipment.no_shipments_found')}</p>
            <p className="text-xs text-muted-foreground/70 mt-2 max-w-[250px]">{t('shipment.check_back_later')}</p>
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
          className="h-[380px] w-full relative overflow-hidden"
          data-testid="shipment-map-container"
          onLoad={() => console.log("Simple shipment map container loaded")}
        >
          <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-gray-800/90 text-xs px-3 py-1.5 rounded-md shadow-md backdrop-blur-sm z-10 flex items-center border border-gray-100 dark:border-gray-700">
            <Map className="h-3.5 w-3.5 text-primary mr-1.5" />
            <span>{t('shipment.view_and_track')}</span>
          </div>
        </div>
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