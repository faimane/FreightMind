import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Route, Navigation, Clock, Truck } from 'lucide-react';

interface Location {
  lat: number;
  lng: number;
  address: string;
}

interface TrackingPoint {
  id: string;
  timestamp: string;
  location: Location;
  status: string;
  description: string;
}

interface ShipmentTrackingMapProps {
  shipmentId: string;
  origin: Location;
  destination: Location;
  trackingPoints?: TrackingPoint[];
  currentLocation?: Location;
  estimatedArrival?: string;
  status: string;
}

const ShipmentTrackingMap: React.FC<ShipmentTrackingMapProps> = ({
  shipmentId,
  origin,
  destination,
  trackingPoints = [],
  currentLocation,
  estimatedArrival,
  status
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    if (!window.google || !mapRef.current) return;

    // Initialize map
    const googleMap = new window.google.maps.Map(mapRef.current, {
      zoom: 8,
      center: origin,
      mapTypeId: window.google.maps.MapTypeId.ROADMAP,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ]
    });

    const dirService = new window.google.maps.DirectionsService();
    const dirRenderer = new window.google.maps.DirectionsRenderer({
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#2563eb',
        strokeWeight: 4,
        strokeOpacity: 0.8
      }
    });

    dirRenderer.setMap(googleMap);

    setMap(googleMap);
    setDirectionsService(dirService);
    setDirectionsRenderer(dirRenderer);

    // Calculate and display route
    dirService.route({
      origin: origin,
      destination: destination,
      travelMode: window.google.maps.TravelMode.DRIVING
    }, (result, status) => {
      if (status === 'OK' && result) {
        dirRenderer.setDirections(result);
      }
    });

    return () => {
      markers.forEach(marker => marker.setMap(null));
    };
  }, [origin, destination]);

  useEffect(() => {
    if (!map || !window.google) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    // Origin marker
    const originMarker = new window.google.maps.Marker({
      position: origin,
      map: map,
      title: 'Origin',
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="8" fill="#10b981" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="3" fill="white"/>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(24, 24)
      }
    });

    const originInfoWindow = new window.google.maps.InfoWindow({
      content: `
        <div class="p-2">
          <h3 class="font-semibold text-green-600">Origin</h3>
          <p class="text-sm">${origin.address}</p>
        </div>
      `
    });

    originMarker.addListener('click', () => {
      originInfoWindow.open(map, originMarker);
    });

    newMarkers.push(originMarker);

    // Destination marker
    const destinationMarker = new window.google.maps.Marker({
      position: destination,
      map: map,
      title: 'Destination',
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="8" fill="#dc2626" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="3" fill="white"/>
          </svg>
        `),
        scaledSize: new window.google.maps.Size(24, 24)
      }
    });

    const destinationInfoWindow = new window.google.maps.InfoWindow({
      content: `
        <div class="p-2">
          <h3 class="font-semibold text-red-600">Destination</h3>
          <p class="text-sm">${destination.address}</p>
        </div>
      `
    });

    destinationMarker.addListener('click', () => {
      destinationInfoWindow.open(map, destinationMarker);
    });

    newMarkers.push(destinationMarker);

    // Current location marker (if available)
    if (currentLocation) {
      const currentMarker = new window.google.maps.Marker({
        position: currentLocation,
        map: map,
        title: 'Current Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="#3b82f6" stroke="white" stroke-width="2"/>
              <path d="M8 12l2 2 4-4" stroke="white" stroke-width="2" fill="none"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(28, 28)
        }
      });

      const currentInfoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <h3 class="font-semibold text-blue-600">Current Location</h3>
            <p class="text-sm">${currentLocation.address}</p>
            <p class="text-xs text-gray-600">${new Date().toLocaleString()}</p>
          </div>
        `
      });

      currentMarker.addListener('click', () => {
        currentInfoWindow.open(map, currentMarker);
      });

      newMarkers.push(currentMarker);
    }

    // Tracking points markers
    trackingPoints.forEach((point, index) => {
      const trackingMarker = new window.google.maps.Marker({
        position: point.location,
        map: map,
        title: `Checkpoint ${index + 1}`,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="6" fill="#f59e0b" stroke="white" stroke-width="2"/>
              <text x="12" y="16" text-anchor="middle" fill="white" font-size="8">${index + 1}</text>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(20, 20)
        }
      });

      const trackingInfoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <h3 class="font-semibold text-orange-600">Checkpoint ${index + 1}</h3>
            <p class="text-sm">${point.description}</p>
            <p class="text-xs text-gray-600">${new Date(point.timestamp).toLocaleString()}</p>
            <span class="inline-block px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded">${point.status}</span>
          </div>
        `
      });

      trackingMarker.addListener('click', () => {
        trackingInfoWindow.open(map, trackingMarker);
      });

      newMarkers.push(trackingMarker);
    });

    setMarkers(newMarkers);
  }, [map, origin, destination, currentLocation, trackingPoints]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return 'bg-green-500';
      case 'in-transit': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      case 'delayed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const centerOnCurrentLocation = () => {
    if (map && currentLocation) {
      map.panTo(currentLocation);
      map.setZoom(15);
    }
  };

  const fitMapToBounds = () => {
    if (!map || !window.google) return;

    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(origin);
    bounds.extend(destination);
    
    if (currentLocation) {
      bounds.extend(currentLocation);
    }
    
    trackingPoints.forEach(point => {
      bounds.extend(point.location);
    });

    map.fitBounds(bounds);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Shipment Tracking - {shipmentId}
          </CardTitle>
          <Badge className={`${getStatusColor(status)} text-white`}>
            {status.toUpperCase()}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <div ref={mapRef} className="w-full h-96 rounded-lg border" />
                <div className="absolute top-2 right-2 flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-white shadow-md"
                    onClick={fitMapToBounds}
                  >
                    <Route className="h-4 w-4 mr-1" />
                    Fit Route
                  </Button>
                  {currentLocation && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-white shadow-md"
                      onClick={centerOnCurrentLocation}
                    >
                      <Navigation className="h-4 w-4 mr-1" />
                      Current
                    </Button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Route Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full mt-1 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">Origin</p>
                      <p className="text-xs text-gray-600">{origin.address}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full mt-1 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">Destination</p>
                      <p className="text-xs text-gray-600">{destination.address}</p>
                    </div>
                  </div>
                  
                  {estimatedArrival && (
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 mt-0.5 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium">Est. Arrival</p>
                        <p className="text-xs text-gray-600">{new Date(estimatedArrival).toLocaleDateString()}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {trackingPoints.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Recent Updates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {trackingPoints.slice(-5).reverse().map((point, index) => (
                        <div key={point.id} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                          <Truck className="w-4 h-4 mt-0.5 text-orange-500" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">{point.description}</p>
                            <p className="text-xs text-gray-600">{new Date(point.timestamp).toLocaleTimeString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShipmentTrackingMap;