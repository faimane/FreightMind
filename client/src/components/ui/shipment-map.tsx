import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { MapPin, Route, Truck, Package, Navigation, Clock } from 'lucide-react';
import { Badge } from './badge';

interface ShipmentMapProps {
  selectedShipment?: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
    shipmentType: string;
    estimatedDelivery: string;
    customerName: string;
  } | null;
  shipments: any[];
  onShipmentSelect?: (shipment: any) => void;
}

export function ShipmentMap({ selectedShipment, shipments, onShipmentSelect }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize Google Maps
  useEffect(() => {
    const initializeMap = async () => {
      if (!window.google || !mapRef.current) return;

      const mapInstance = new google.maps.Map(mapRef.current, {
        zoom: 4,
        center: { lat: 39.8283, lng: -98.5795 }, // Center of USA
        styles: [
          {
            featureType: "all",
            elementType: "geometry",
            stylers: [{ color: "#242f3e" }]
          },
          {
            featureType: "all",
            elementType: "labels.text.stroke",
            stylers: [{ color: "#242f3e" }]
          },
          {
            featureType: "all",
            elementType: "labels.text.fill",
            stylers: [{ color: "#746855" }]
          },
          {
            featureType: "administrative.locality",
            elementType: "labels.text.fill",
            stylers: [{ color: "#d59563" }]
          },
          {
            featureType: "poi",
            elementType: "labels.text.fill",
            stylers: [{ color: "#d59563" }]
          },
          {
            featureType: "poi.park",
            elementType: "geometry",
            stylers: [{ color: "#263c3f" }]
          },
          {
            featureType: "poi.park",
            elementType: "labels.text.fill",
            stylers: [{ color: "#6b9a76" }]
          },
          {
            featureType: "road",
            elementType: "geometry",
            stylers: [{ color: "#38414e" }]
          },
          {
            featureType: "road",
            elementType: "geometry.stroke",
            stylers: [{ color: "#212a37" }]
          },
          {
            featureType: "road",
            elementType: "labels.text.fill",
            stylers: [{ color: "#9ca5b3" }]
          },
          {
            featureType: "road.highway",
            elementType: "geometry",
            stylers: [{ color: "#746855" }]
          },
          {
            featureType: "road.highway",
            elementType: "geometry.stroke",
            stylers: [{ color: "#1f2835" }]
          },
          {
            featureType: "road.highway",
            elementType: "labels.text.fill",
            stylers: [{ color: "#f3d19c" }]
          },
          {
            featureType: "transit",
            elementType: "geometry",
            stylers: [{ color: "#2f3948" }]
          },
          {
            featureType: "transit.station",
            elementType: "labels.text.fill",
            stylers: [{ color: "#d59563" }]
          },
          {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#17263c" }]
          },
          {
            featureType: "water",
            elementType: "labels.text.fill",
            stylers: [{ color: "#515c6d" }]
          },
          {
            featureType: "water",
            elementType: "labels.text.stroke",
            stylers: [{ color: "#17263c" }]
          }
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });

      const dirService = new google.maps.DirectionsService();
      const dirRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#06b6d4',
          strokeWeight: 4,
          strokeOpacity: 0.8,
        }
      });

      dirRenderer.setMap(mapInstance);

      setMap(mapInstance);
      setDirectionsService(dirService);
      setDirectionsRenderer(dirRenderer);
      setIsLoaded(true);
    };

    if (window.google?.maps) {
      initializeMap();
    } else {
      // Load Google Maps API
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
      script.onload = () => initializeMap();
      document.head.appendChild(script);
    }
  }, []);

  // Create shipment markers
  useEffect(() => {
    if (!map || !isLoaded) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);

    const newMarkers: google.maps.Marker[] = [];

    shipments.forEach((shipment) => {
      // Geocode origin and destination
      const geocoder = new google.maps.Geocoder();
      
      // Origin marker
      geocoder.geocode({ address: shipment.origin }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const originMarker = new google.maps.Marker({
            position: results[0].geometry.location,
            map: map,
            title: `${shipment.trackingNumber} - Origin`,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" fill="#22c55e" stroke="#ffffff" stroke-width="2"/>
                  <circle cx="12" cy="12" r="3" fill="#ffffff"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(24, 24),
              anchor: new google.maps.Point(12, 12)
            }
          });

          const originInfoWindow = new google.maps.InfoWindow({
            content: `
              <div class="p-2">
                <h3 class="font-semibold text-sm">${shipment.trackingNumber}</h3>
                <p class="text-xs text-gray-600">Origin: ${shipment.origin}</p>
                <p class="text-xs text-gray-600">Customer: ${shipment.customerName}</p>
                <p class="text-xs text-gray-600">Status: ${shipment.status}</p>
              </div>
            `
          });

          originMarker.addListener('click', () => {
            originInfoWindow.open(map, originMarker);
            onShipmentSelect?.(shipment);
          });

          newMarkers.push(originMarker);
        }
      });

      // Destination marker
      geocoder.geocode({ address: shipment.destination }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const destMarker = new google.maps.Marker({
            position: results[0].geometry.location,
            map: map,
            title: `${shipment.trackingNumber} - Destination`,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
                  <circle cx="12" cy="12" r="3" fill="#ffffff"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(24, 24),
              anchor: new google.maps.Point(12, 12)
            }
          });

          const destInfoWindow = new google.maps.InfoWindow({
            content: `
              <div class="p-2">
                <h3 class="font-semibold text-sm">${shipment.trackingNumber}</h3>
                <p class="text-xs text-gray-600">Destination: ${shipment.destination}</p>
                <p class="text-xs text-gray-600">Est. Delivery: ${new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
                <p class="text-xs text-gray-600">Type: ${shipment.shipmentType}</p>
              </div>
            `
          });

          destMarker.addListener('click', () => {
            destInfoWindow.open(map, destMarker);
            onShipmentSelect?.(shipment);
          });

          newMarkers.push(destMarker);
        }
      });
    });

    setMarkers(newMarkers);
  }, [map, shipments, isLoaded]);

  // Display route for selected shipment
  useEffect(() => {
    if (!selectedShipment || !directionsService || !directionsRenderer || !map) return;

    directionsService.route({
      origin: selectedShipment.origin,
      destination: selectedShipment.destination,
      travelMode: google.maps.TravelMode.DRIVING,
    }, (result, status) => {
      if (status === 'OK' && result) {
        directionsRenderer.setDirections(result);
        
        // Fit map to show the entire route
        const bounds = new google.maps.LatLngBounds();
        const route = result.routes[0];
        route.overview_path.forEach(point => bounds.extend(point));
        map.fitBounds(bounds);
      }
    });
  }, [selectedShipment, directionsService, directionsRenderer, map]);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-cyan-500" />
          Shipment Tracking Map
        </CardTitle>
        {selectedShipment && (
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="default" className="text-xs">
              {selectedShipment.trackingNumber}
            </Badge>
            <span className="text-sm text-gray-600">
              {selectedShipment.origin} → {selectedShipment.destination}
            </span>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative">
          <div 
            ref={mapRef} 
            className="w-full h-[600px] rounded-b-lg"
            style={{ background: '#0f172a' }}
          />
          
          {selectedShipment && (
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg max-w-xs">
              <div className="flex items-center gap-2 mb-2">
                <Truck className="h-4 w-4 text-cyan-500" />
                <span className="font-semibold text-sm">{selectedShipment.trackingNumber}</span>
              </div>
              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  <span>{selectedShipment.shipmentType}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>Est. {new Date(selectedShipment.estimatedDelivery).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Navigation className="h-3 w-3" />
                  <Badge variant="default" className="text-xs">
                    {selectedShipment.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-b-lg">
              <div className="text-center">
                <div className="animate-spin h-8 w-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Loading map...</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}