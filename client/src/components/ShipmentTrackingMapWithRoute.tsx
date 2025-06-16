import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Truck, Package, Clock, Navigation } from 'lucide-react';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  weight: number;
  dimensions: string;
  shipmentType: string;
  estimatedValue: number;
  createdAt?: string;
  updatedAt?: string;
  currentLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
}

interface Location {
  lat: number;
  lng: number;
  address: string;
}

interface ShipmentTrackingMapProps {
  selectedShipment?: Shipment | null;
  onShipmentSelect?: (shipment: Shipment | null) => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '600px',
  borderRadius: '12px'
};

const defaultCenter = {
  lat: 39.8283,
  lng: -98.5795
};

// Sample shipments data with coordinates
const sampleShipments: Shipment[] = [
  {
    id: 1,
    trackingNumber: 'FM001234567',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    status: 'in_transit',
    estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: 'John Smith',
    customerEmail: 'john.smith@example.com',
    customerPhone: '+1-555-0123',
    weight: 25.5,
    dimensions: '24x18x12 inches',
    shipmentType: 'Express',
    estimatedValue: 500.00,
    currentLocation: {
      lat: 40.7128,
      lng: -74.0060,
      address: 'New York, NY'
    }
  },
  {
    id: 2,
    trackingNumber: 'FM001234568',
    origin: 'Chicago, IL',
    destination: 'Miami, FL',
    status: 'out_for_delivery',
    estimatedDelivery: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: 'Sarah Johnson',
    customerEmail: 'sarah.johnson@example.com',
    customerPhone: '+1-555-0124',
    weight: 15.2,
    dimensions: '18x12x8 inches',
    shipmentType: 'Standard',
    estimatedValue: 250.00,
    currentLocation: {
      lat: 25.7617,
      lng: -80.1918,
      address: 'Miami, FL'
    }
  },
  {
    id: 3,
    trackingNumber: 'FM001234569',
    origin: 'Seattle, WA',
    destination: 'Boston, MA',
    status: 'in_transit',
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: 'Mike Davis',
    customerEmail: 'mike.davis@example.com',
    customerPhone: '+1-555-0125',
    weight: 35.8,
    dimensions: '30x24x16 inches',
    shipmentType: 'Freight',
    estimatedValue: 1200.00,
    currentLocation: {
      lat: 47.6062,
      lng: -122.3321,
      address: 'Seattle, WA'
    }
  },
  {
    id: 4,
    trackingNumber: 'FM001234570',
    origin: 'Dallas, TX',
    destination: 'Denver, CO',
    status: 'delivered',
    estimatedDelivery: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    customerName: 'Lisa Brown',
    customerEmail: 'lisa.brown@example.com',
    customerPhone: '+1-555-0126',
    weight: 12.3,
    dimensions: '16x10x6 inches',
    shipmentType: 'Express',
    estimatedValue: 180.00,
    currentLocation: {
      lat: 39.7392,
      lng: -104.9903,
      address: 'Denver, CO'
    }
  }
];

// Helper function to get coordinates from address
const getCoordinatesFromAddress = async (address: string): Promise<Location | null> => {
  if (!address || !window.google?.maps?.Geocoder) {
    console.warn('Google Maps API not loaded or address not provided');
    return null;
  }
  
  try {
    const geocoder = new window.google.maps.Geocoder();
    const result = await new Promise<any[]>((resolve, reject) => {
      geocoder.geocode({ address }, (results: any, status: any) => {
        if (status === 'OK' && results) {
          resolve(results);
        } else {
          reject(new Error(`Geocoding failed: ${status}`));
        }
      });
    });

    if (result[0]) {
      const location = result[0].geometry.location;
      return {
        lat: location.lat(),
        lng: location.lng(),
        address: result[0].formatted_address
      };
    }
  } catch (error) {
    console.error('Geocoding error:', error);
  }
  return null;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
      return '#10B981'; // Green
    case 'out_for_delivery':
      return '#F59E0B'; // Orange
    case 'in_transit':
      return '#3B82F6'; // Blue
    case 'pending':
      return '#6B7280'; // Gray
    default:
      return '#6B7280';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'delivered':
      return '✓';
    case 'out_for_delivery':
      return '🚚';
    case 'in_transit':
      return '📦';
    case 'pending':
      return '⏳';
    default:
      return '📦';
  }
};

const ShipmentTrackingMapWithRoute: React.FC<ShipmentTrackingMapProps> = ({
  selectedShipment,
  onShipmentSelect
}) => {
  const [map, setMap] = useState<any>(null);
  const [selectedMarker, setSelectedMarker] = useState<Shipment | null>(null);
  const [directions, setDirections] = useState<any>(null);
  const [originCoords, setOriginCoords] = useState<Location | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<Location | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });

  const onLoad = useCallback((map: any) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Calculate route when a shipment is selected
  useEffect(() => {
    if (selectedShipment && map) {
      const calculateRoute = async () => {
        try {
          const origin = await getCoordinatesFromAddress(selectedShipment.origin);
          const destination = await getCoordinatesFromAddress(selectedShipment.destination);
          
          if (origin && destination) {
            setOriginCoords(origin);
            setDestinationCoords(destination);

            if (window.google?.maps?.DirectionsService) {
              const directionsService = new window.google.maps.DirectionsService();
              const result = await new Promise<any>((resolve, reject) => {
                directionsService.route(
                  {
                    origin: selectedShipment.origin,
                    destination: selectedShipment.destination,
                    travelMode: window.google.maps.TravelMode.DRIVING,
                  },
                  (result: any, status: any) => {
                    if (status === 'OK' && result) {
                      resolve(result);
                    } else {
                      reject(new Error(`Directions request failed: ${status}`));
                    }
                  }
                );
              });

              setDirections(result);

              // Fit map to show the entire route
              if (window.google?.maps?.LatLngBounds) {
                const bounds = new window.google.maps.LatLngBounds();
                bounds.extend(origin);
                bounds.extend(destination);
                map.fitBounds(bounds);
              }
            }
          }
        } catch (error) {
          console.error('Error calculating route:', error);
        }
      };

      calculateRoute();
    } else {
      setDirections(null);
      setOriginCoords(null);
      setDestinationCoords(null);
    }
  }, [selectedShipment, map]);

  const handleMarkerClick = (shipment: Shipment) => {
    setSelectedMarker(shipment);
    if (onShipmentSelect) {
      onShipmentSelect(shipment);
    }
  };

  const clearRoute = () => {
    setDirections(null);
    setOriginCoords(null);
    setDestinationCoords(null);
    setSelectedMarker(null);
    
    // Clear the selected shipment by calling the callback with null if it exists
    if (onShipmentSelect) {
      onShipmentSelect(null);
    }
    
    // Reset map view to show all markers
    if (map && window.google?.maps?.LatLngBounds) {
      const bounds = new window.google.maps.LatLngBounds();
      sampleShipments.forEach(shipment => {
        if (shipment.currentLocation) {
          bounds.extend(shipment.currentLocation);
        }
      });
      map.fitBounds(bounds);
    }
  };

  return (
    <div className="space-y-6">
      {/* Shipments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Active Shipments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sampleShipments.map((shipment) => (
              <Card 
                key={shipment.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedShipment?.id === shipment.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => handleMarkerClick(shipment)}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-sm font-mono text-gray-600">
                      {shipment.trackingNumber}
                    </div>
                    <Badge 
                      variant="secondary" 
                      style={{ backgroundColor: getStatusColor(shipment.status), color: 'white' }}
                    >
                      {getStatusIcon(shipment.status)} {shipment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-sm">
                      <MapPin className="h-3 w-3 text-green-500" />
                      <span className="text-green-700">{shipment.origin}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Navigation className="h-3 w-3 text-red-500" />
                      <span className="text-red-700">{shipment.destination}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Customer: {shipment.customerName}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Google Map */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Shipment Tracking Map
              {selectedShipment && (
                <Badge variant="outline">
                  Route: {selectedShipment.trackingNumber}
                </Badge>
              )}
            </CardTitle>
            {selectedShipment && (
              <Button variant="outline" size="sm" onClick={clearRoute}>
                Clear Route
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <div className="text-center">
                <MapPin className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Google Maps Integration</h3>
                <p className="text-gray-600 mb-4">Google Maps API key is required to display the interactive map.</p>
                <p className="text-sm text-gray-500">Contact your administrator to configure the API key.</p>
              </div>
            </div>
          ) : !isLoaded ? (
            <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading Google Maps...</p>
              </div>
            </div>
          ) : (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={defaultCenter}
                zoom={4}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={{
                  styles: [
                    {
                      featureType: "all",
                      elementType: "geometry.fill",
                      stylers: [{ color: "#f5f5f5" }]
                    },
                    {
                      featureType: "water",
                      elementType: "geometry.fill",
                      stylers: [{ color: "#e3f2fd" }]
                    }
                  ]
                }}
              >
              {/* Shipment Markers */}
              {sampleShipments.map((shipment) => (
                shipment.currentLocation && (
                  <Marker
                    key={shipment.id}
                    position={shipment.currentLocation}
                    onClick={() => handleMarkerClick(shipment)}
                    icon={{
                      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
                        <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="20" cy="20" r="18" fill="${getStatusColor(shipment.status)}" stroke="white" stroke-width="3"/>
                          <text x="20" y="26" text-anchor="middle" fill="white" font-size="16" font-weight="bold">
                            ${getStatusIcon(shipment.status)}
                          </text>
                        </svg>
                      `)}`,
                      scaledSize: window.google?.maps?.Size ? new window.google.maps.Size(40, 40) : { width: 40, height: 40 },
                      anchor: window.google?.maps?.Point ? new window.google.maps.Point(20, 20) : { x: 20, y: 20 }
                    }}
                  />
                )
              ))}

              {/* Info Window */}
              {selectedMarker && selectedMarker.currentLocation && (
                <InfoWindow
                  position={selectedMarker.currentLocation}
                  onCloseClick={() => setSelectedMarker(null)}
                >
                  <div className="p-2 max-w-xs">
                    <div className="font-semibold text-lg mb-2">
                      {selectedMarker.trackingNumber}
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="secondary"
                          style={{ backgroundColor: getStatusColor(selectedMarker.status), color: 'white' }}
                        >
                          {selectedMarker.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div><strong>From:</strong> {selectedMarker.origin}</div>
                      <div><strong>To:</strong> {selectedMarker.destination}</div>
                      <div><strong>Customer:</strong> {selectedMarker.customerName}</div>
                      <div><strong>Weight:</strong> {selectedMarker.weight} lbs</div>
                      <div><strong>Type:</strong> {selectedMarker.shipmentType}</div>
                      <div><strong>Est. Delivery:</strong> {new Date(selectedMarker.estimatedDelivery).toLocaleDateString()}</div>
                    </div>
                  </div>
                </InfoWindow>
              )}

              {/* Route Directions */}
              {directions && (
                <DirectionsRenderer
                  directions={directions}
                  options={{
                    polylineOptions: {
                      strokeColor: '#3B82F6',
                      strokeWeight: 4,
                      strokeOpacity: 0.8
                    },
                    suppressMarkers: true
                  }}
                />
              )}
              </GoogleMap>
          )}
        </CardContent>
      </Card>

      {/* Route Information */}
      {selectedShipment && directions && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Route Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-500">Distance</div>
                <div className="text-lg font-semibold">
                  {directions.routes[0]?.legs[0]?.distance?.text || 'Calculating...'}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-500">Duration</div>
                <div className="text-lg font-semibold">
                  {directions.routes[0]?.legs[0]?.duration?.text || 'Calculating...'}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-500">Estimated Delivery</div>
                <div className="text-lg font-semibold">
                  {new Date(selectedShipment.estimatedDelivery).toLocaleDateString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ShipmentTrackingMapWithRoute;