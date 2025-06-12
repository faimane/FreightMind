import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

interface ShipmentMapProps {
  shipment: {
    id: number;
    trackingNumber: string;
    originAddress?: string;
    destinationAddress?: string;
    status: string;
    currentLocation?: {
      lat: number;
      lng: number;
    };
  };
  driverLocation?: {
    lat: number;
    lng: number;
    heading?: number;
    speed?: number;
  };
  className?: string;
}

export function ShipmentMap({ shipment, driverLocation, className = "" }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = async () => {
      try {
        console.log('Initializing Google Maps with API key:', import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? 'Present' : 'Missing');
        
        const loader = new Loader({
          apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
          version: 'weekly',
          libraries: ['places', 'geometry']
        });

        console.log('Loading Google Maps...');
        const google = await loader.load();
        console.log('Google Maps loaded successfully');
        
        // Initialize map centered on shipment route
        const mapInstance = new google.maps.Map(mapRef.current!, {
          zoom: 10,
          center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC, will be updated
          mapTypeId: google.maps.MapTypeId.ROADMAP,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            }
          ]
        });

        const directionsServiceInstance = new google.maps.DirectionsService();
        const directionsRendererInstance = new google.maps.DirectionsRenderer({
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: '#3B82F6',
            strokeWeight: 4,
            strokeOpacity: 0.8
          }
        });

        directionsRendererInstance.setMap(mapInstance);

        console.log('Map instance created successfully');
        setMap(mapInstance);
        setDirectionsService(directionsServiceInstance);
        setDirectionsRenderer(directionsRendererInstance);
        setIsLoading(false);
        console.log('Map initialization completed');

      } catch (err) {
        console.error('Error loading Google Maps:', err);
        setError(`Failed to load map: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setIsLoading(false);
      }
    };

    initMap();
  }, []);

  useEffect(() => {
    if (!map || !directionsService || !directionsRenderer) return;

    const updateMap = async () => {
      // Clear existing markers
      markers.forEach(marker => marker.setMap(null));
      setMarkers([]);

      if (shipment.originAddress && shipment.destinationAddress) {
        try {
          // Calculate and display route
          const request = {
            origin: shipment.originAddress,
            destination: shipment.destinationAddress,
            travelMode: google.maps.TravelMode.DRIVING,
          };

          directionsService.route(request, (result, status) => {
            if (status === 'OK' && result) {
              directionsRenderer.setDirections(result);

              // Create custom markers
              const newMarkers: google.maps.Marker[] = [];

              // Origin marker
              const originMarker = new google.maps.Marker({
                position: result.routes[0].legs[0].start_location,
                map: map,
                title: 'Pickup Location',
                icon: {
                  url: 'data:image/svg+xml;base64,' + btoa(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
                      <circle cx="12" cy="12" r="10" fill="#10B981" stroke="white" stroke-width="2"/>
                      <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">P</text>
                    </svg>
                  `),
                  scaledSize: new google.maps.Size(32, 32),
                  anchor: new google.maps.Point(16, 16)
                }
              });

              // Destination marker
              const destinationMarker = new google.maps.Marker({
                position: result.routes[0].legs[0].end_location,
                map: map,
                title: 'Delivery Location',
                icon: {
                  url: 'data:image/svg+xml;base64,' + btoa(`
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
                      <circle cx="12" cy="12" r="10" fill="#EF4444" stroke="white" stroke-width="2"/>
                      <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">D</text>
                    </svg>
                  `),
                  scaledSize: new google.maps.Size(32, 32),
                  anchor: new google.maps.Point(16, 16)
                }
              });

              newMarkers.push(originMarker, destinationMarker);

              // Driver/shipment location marker if available
              if (driverLocation) {
                const driverMarker = new google.maps.Marker({
                  position: driverLocation,
                  map: map,
                  title: 'Current Location',
                  icon: {
                    url: 'data:image/svg+xml;base64,' + btoa(`
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36">
                        <circle cx="12" cy="12" r="10" fill="#3B82F6" stroke="white" stroke-width="2"/>
                        <path d="M8 12l2 2 4-4" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    `),
                    scaledSize: new google.maps.Size(36, 36),
                    anchor: new google.maps.Point(18, 18)
                  }
                });

                // Add info window for driver location
                const infoWindow = new google.maps.InfoWindow({
                  content: `
                    <div class="p-2">
                      <h3 class="font-semibold text-gray-900">Current Location</h3>
                      <p class="text-sm text-gray-600">Tracking #: ${shipment.trackingNumber}</p>
                      <p class="text-sm text-gray-600">Status: ${shipment.status}</p>
                      ${driverLocation.speed ? `<p class="text-sm text-gray-600">Speed: ${Math.round(driverLocation.speed)} mph</p>` : ''}
                    </div>
                  `
                });

                driverMarker.addListener('click', () => {
                  infoWindow.open(map, driverMarker);
                });

                newMarkers.push(driverMarker);
              }

              setMarkers(newMarkers);
            } else {
              console.error('Directions request failed due to ' + status);
              setError('Unable to calculate route. Please check the addresses.');
            }
          });

        } catch (err) {
          console.error('Error updating map:', err);
          setError('Error updating map display.');
        }
      }
    };

    updateMap();
  }, [map, directionsService, directionsRenderer, shipment, driverLocation]);

  if (isLoading) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">Loading map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <p className="text-gray-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={mapRef} className="w-full h-full rounded-lg" />
      
      {/* Map Controls */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-xs text-gray-600">Pickup</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="text-xs text-gray-600">Delivery</span>
        </div>
        {driverLocation && (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-xs text-gray-600">Current</span>
          </div>
        )}
      </div>

      {/* Shipment Info */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
        <h4 className="font-semibold text-gray-900 text-sm">{shipment.trackingNumber}</h4>
        <p className="text-xs text-gray-600">Status: {shipment.status}</p>
      </div>
    </div>
  );
}