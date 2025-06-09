import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GoogleMap, LoadScript, Marker, InfoWindow, Polyline, DirectionsRenderer } from '@react-google-maps/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  MapPin, 
  Navigation, 
  Truck, 
  Clock, 
  Route,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  Zap
} from 'lucide-react';

interface VehicleLocation {
  id: number;
  vehicleId: string;
  licensePlate: string;
  status: 'active' | 'maintenance' | 'idle' | 'offline';
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  lastUpdate: string;
  driverName?: string;
  currentRoute?: string;
  nextDestination?: string;
  fuelLevel?: number;
  engineStatus: 'running' | 'idle' | 'off';
}

interface TrackingRoute {
  id: number;
  vehicleId: string;
  startLocation: { lat: number; lng: number };
  endLocation: { lat: number; lng: number };
  waypoints: Array<{ lat: number; lng: number }>;
  estimatedDuration: number;
  distance: number;
}

const mapContainerStyle = {
  width: '100%',
  height: '600px'
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: true,
  scaleControl: true,
  streetViewControl: false,
  rotateControl: true,
  fullscreenControl: true,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }]
    }
  ]
};

export function FleetMapTracking() {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleLocation | null>(null);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [mapZoom, setMapZoom] = useState(10);
  const [trackingMode, setTrackingMode] = useState<'all' | 'active' | 'routes'>('all');
  const [showRoutes, setShowRoutes] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
  
  const mapRef = useRef<google.maps.Map | null>(null);
  const { toast } = useToast();

  // Fetch vehicle locations
  const { data: vehicles = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/fleet/tracking/locations'],
    queryFn: () => apiRequest('GET', '/api/fleet/tracking/locations').then(res => res.json()),
    refetchInterval: autoRefresh ? 10000 : false, // Refresh every 10 seconds
  });

  // Fetch active routes
  const { data: routes = [] } = useQuery({
    queryKey: ['/api/fleet/tracking/routes'],
    queryFn: () => apiRequest('GET', '/api/fleet/tracking/routes').then(res => res.json()),
    enabled: showRoutes
  });

  useEffect(() => {
    if (vehicles.length > 0 && mapRef.current) {
      // Auto-center map to show all vehicles
      const bounds = new google.maps.LatLngBounds();
      vehicles.forEach((vehicle: VehicleLocation) => {
        if (vehicle.latitude && vehicle.longitude) {
          bounds.extend({ lat: vehicle.latitude, lng: vehicle.longitude });
        }
      });
      mapRef.current.fitBounds(bounds);
    }
  }, [vehicles]);

  const getVehicleIcon = (vehicle: VehicleLocation) => {
    const baseIcon = {
      path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
      scale: 6,
      rotation: vehicle.heading || 0,
      strokeWeight: 2,
      strokeOpacity: 1,
      fillOpacity: 0.8,
    };

    switch (vehicle.status) {
      case 'active':
        return { ...baseIcon, fillColor: '#10B981', strokeColor: '#059669' };
      case 'idle':
        return { ...baseIcon, fillColor: '#F59E0B', strokeColor: '#D97706' };
      case 'maintenance':
        return { ...baseIcon, fillColor: '#EF4444', strokeColor: '#DC2626' };
      case 'offline':
        return { ...baseIcon, fillColor: '#6B7280', strokeColor: '#4B5563' };
      default:
        return { ...baseIcon, fillColor: '#3B82F6', strokeColor: '#2563EB' };
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'idle': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': return 'bg-red-100 text-red-800';
      case 'offline': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const centerOnVehicle = (vehicle: VehicleLocation) => {
    if (mapRef.current && vehicle.latitude && vehicle.longitude) {
      mapRef.current.panTo({ lat: vehicle.latitude, lng: vehicle.longitude });
      mapRef.current.setZoom(15);
      setSelectedVehicle(vehicle);
    }
  };

  const calculateRoute = async (vehicle: VehicleLocation, destination: string) => {
    if (!vehicle.latitude || !vehicle.longitude) return;

    const directionsService = new google.maps.DirectionsService();
    
    try {
      const result = await directionsService.route({
        origin: { lat: vehicle.latitude, lng: vehicle.longitude },
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
        optimizeWaypoints: true,
        avoidTolls: false,
        avoidHighways: false,
      });
      
      setDirectionsResponse(result);
      toast({
        title: "Route Calculated",
        description: `Route to ${destination} has been calculated and displayed on the map.`
      });
    } catch (error) {
      toast({
        title: "Route Error",
        description: "Could not calculate route. Please check the destination address.",
        variant: "destructive"
      });
    }
  };

  const filteredVehicles = vehicles.filter((vehicle: VehicleLocation) => {
    if (trackingMode === 'all') return true;
    if (trackingMode === 'active') return vehicle.status === 'active';
    if (trackingMode === 'routes') return vehicle.currentRoute;
    return true;
  });

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Google Maps API Key Required</h3>
            <p className="text-gray-600">
              To enable real-time fleet tracking with Google Maps, please configure your Google Maps API key.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-lg border">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-blue-600" />
            <span className="font-medium">Fleet Tracking</span>
          </div>
          
          <Select value={trackingMode} onValueChange={(value: any) => setTrackingMode(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vehicles</SelectItem>
              <SelectItem value="active">Active Only</SelectItem>
              <SelectItem value="routes">On Routes</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowRoutes(!showRoutes)}
            className={showRoutes ? 'bg-blue-50 border-blue-200' : ''}
          >
            <Route className="h-4 w-4 mr-2" />
            {showRoutes ? 'Hide Routes' : 'Show Routes'}
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? 'bg-green-50 border-green-200' : ''}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto Refresh
          </Button>
          
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Vehicle List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Truck className="h-5 w-5" />
                <span>Vehicles ({filteredVehicles.length})</span>
              </CardTitle>
              <CardDescription>Click to track vehicle on map</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {filteredVehicles.map((vehicle: VehicleLocation) => (
                  <div
                    key={vehicle.id}
                    className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${
                      selectedVehicle?.id === vehicle.id ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => centerOnVehicle(vehicle)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-sm">{vehicle.licensePlate}</span>
                          <Badge className={`text-xs ${getStatusColor(vehicle.status)}`}>
                            {vehicle.status}
                          </Badge>
                        </div>
                        
                        <div className="text-xs text-gray-600 space-y-1">
                          {vehicle.driverName && (
                            <div className="flex items-center space-x-1">
                              <span>👨‍💼</span>
                              <span>{vehicle.driverName}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center space-x-1">
                            <Zap className="h-3 w-3" />
                            <span>{vehicle.speed} km/h</span>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(vehicle.lastUpdate).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          centerOnVehicle(vehicle);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map */}
        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-0">
              <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={mapCenter}
                  zoom={mapZoom}
                  options={mapOptions}
                  onLoad={(map) => {
                    mapRef.current = map;
                  }}
                >
                  {/* Vehicle Markers */}
                  {filteredVehicles.map((vehicle: VehicleLocation) => (
                    vehicle.latitude && vehicle.longitude && (
                      <Marker
                        key={vehicle.id}
                        position={{ lat: vehicle.latitude, lng: vehicle.longitude }}
                        icon={getVehicleIcon(vehicle)}
                        title={`${vehicle.licensePlate} - ${vehicle.status}`}
                        onClick={() => setSelectedVehicle(vehicle)}
                      />
                    )
                  ))}

                  {/* Info Window */}
                  {selectedVehicle && selectedVehicle.latitude && selectedVehicle.longitude && (
                    <InfoWindow
                      position={{ lat: selectedVehicle.latitude, lng: selectedVehicle.longitude }}
                      onCloseClick={() => setSelectedVehicle(null)}
                    >
                      <div className="p-2 min-w-[200px]">
                        <div className="font-semibold text-lg mb-2">
                          {selectedVehicle.licensePlate}
                        </div>
                        
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Status:</span>
                            <Badge className={`text-xs ${getStatusColor(selectedVehicle.status)}`}>
                              {selectedVehicle.status}
                            </Badge>
                          </div>
                          
                          {selectedVehicle.driverName && (
                            <div className="flex justify-between">
                              <span>Driver:</span>
                              <span>{selectedVehicle.driverName}</span>
                            </div>
                          )}
                          
                          <div className="flex justify-between">
                            <span>Speed:</span>
                            <span>{selectedVehicle.speed} km/h</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span>Engine:</span>
                            <span className="capitalize">{selectedVehicle.engineStatus}</span>
                          </div>
                          
                          {selectedVehicle.fuelLevel && (
                            <div className="flex justify-between">
                              <span>Fuel:</span>
                              <span>{selectedVehicle.fuelLevel}%</span>
                            </div>
                          )}
                          
                          <div className="flex justify-between">
                            <span>Updated:</span>
                            <span>{new Date(selectedVehicle.lastUpdate).toLocaleTimeString()}</span>
                          </div>
                        </div>

                        {selectedVehicle.nextDestination && (
                          <Button
                            size="sm"
                            className="w-full mt-3"
                            onClick={() => calculateRoute(selectedVehicle, selectedVehicle.nextDestination!)}
                          >
                            <Navigation className="h-4 w-4 mr-2" />
                            Show Route
                          </Button>
                        )}
                      </div>
                    </InfoWindow>
                  )}

                  {/* Directions */}
                  {directionsResponse && (
                    <DirectionsRenderer
                      directions={directionsResponse}
                      options={{
                        suppressMarkers: false,
                        polylineOptions: {
                          strokeColor: '#2563EB',
                          strokeWeight: 4,
                          strokeOpacity: 0.8,
                        },
                      }}
                    />
                  )}

                  {/* Route Polylines */}
                  {showRoutes && routes.map((route: TrackingRoute) => (
                    <Polyline
                      key={route.id}
                      path={[route.startLocation, ...route.waypoints, route.endLocation]}
                      options={{
                        strokeColor: '#10B981',
                        strokeWeight: 3,
                        strokeOpacity: 0.7,
                        geodesic: true,
                      }}
                    />
                  ))}
                </GoogleMap>
              </LoadScript>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fleet Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Vehicles</p>
                <p className="text-2xl font-bold text-green-600">
                  {vehicles.filter((v: VehicleLocation) => v.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Average Speed</p>
                <p className="text-2xl font-bold text-blue-600">
                  {vehicles.length > 0 
                    ? Math.round(vehicles.reduce((acc: number, v: VehicleLocation) => acc + v.speed, 0) / vehicles.length)
                    : 0} km/h
                </p>
              </div>
              <Zap className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">On Route</p>
                <p className="text-2xl font-bold text-purple-600">
                  {vehicles.filter((v: VehicleLocation) => v.currentRoute).length}
                </p>
              </div>
              <Route className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Needs Attention</p>
                <p className="text-2xl font-bold text-red-600">
                  {vehicles.filter((v: VehicleLocation) => v.status === 'maintenance' || v.status === 'offline').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}