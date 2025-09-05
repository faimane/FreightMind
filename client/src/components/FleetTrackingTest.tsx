import React, { useEffect, useState } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { MapPin, RefreshCw } from 'lucide-react';

interface VehicleLocation {
  id: number;
  vehicleId: string;
  licensePlate: string;
  latitude: number;
  longitude: number;
  status: 'active' | 'idle' | 'maintenance' | 'offline';
  speed: number;
  heading: number;
  lastUpdate: string;
}

const FleetTrackingTest: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [vehicles, setVehicles] = useState<VehicleLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Check for Google Maps API key
  useEffect(() => {
    const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (MAPS_KEY) {
      setApiKey(MAPS_KEY);
    } else {
      setError('Google Maps API key not configured');
    }
  }, []);

  // Generate test vehicle data
  const generateTestVehicles = (): VehicleLocation[] => {
    return [
      {
        id: 1,
        vehicleId: 'FL-001',
        licensePlate: 'ABC-123',
        latitude: 40.7128,
        longitude: -74.0060,
        status: 'active',
        speed: 45,
        heading: 180,
        lastUpdate: new Date().toISOString()
      },
      {
        id: 2,
        vehicleId: 'FL-002',
        licensePlate: 'DEF-456',
        latitude: 41.8781,
        longitude: -87.6298,
        status: 'active',
        speed: 38,
        heading: 90,
        lastUpdate: new Date().toISOString()
      },
      {
        id: 3,
        vehicleId: 'FL-003',
        licensePlate: 'GHI-789',
        latitude: 34.0522,
        longitude: -118.2437,
        status: 'idle',
        speed: 0,
        heading: 0,
        lastUpdate: new Date().toISOString()
      }
    ];
  };

  // Load test vehicles
  const loadTestData = () => {
    setLoading(true);
    setTimeout(() => {
      setVehicles(generateTestVehicles());
      setLoading(false);
    }, 1000);
  };

  // Fetch vehicles from API
  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/fleet/tracking/locations');
      if (response.ok) {
        const data = await response.json();
        setVehicles(data);
        setError('');
      } else {
        throw new Error(`API Error: ${response.status}`);
      }
    } catch (err) {
      console.error('Failed to fetch vehicles:', err);
      setError('Failed to fetch vehicle data from API');
      // Fallback to test data
      loadTestData();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (apiKey) {
      fetchVehicles();
    }
  }, [apiKey]);

  const mapContainerStyle = {
    width: '100%',
    height: '500px'
  };

  const center = {
    lat: 39.8283,
    lng: -98.5795 // Center of USA
  };

  const getVehicleIcon = (status: string) => {
    const colors = {
      active: '#10B981',
      idle: '#F59E0B',
      maintenance: '#EF4444',
      offline: '#6B7280'
    };
    
    return {
      path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
      scale: 8,
      fillColor: colors[status as keyof typeof colors] || '#3B82F6',
      fillOpacity: 0.8,
      strokeColor: '#FFFFFF',
      strokeWeight: 2
    };
  };

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      idle: 'bg-yellow-100 text-yellow-800',
      maintenance: 'bg-red-100 text-red-800',
      offline: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-blue-100 text-blue-800';
  };

  if (!apiKey) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Fleet Tracking Test
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>
              Google Maps API Key Required
              <br />
              To enable real-time fleet tracking with Google Maps, please configure your Google Maps API key.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Fleet Tracking Test
            </span>
            <Button onClick={fetchVehicles} disabled={loading} size="sm">
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <LoadScript googleMapsApiKey={apiKey}>
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={center}
                  zoom={4}
                >
                  {vehicles.map((vehicle) => (
                    <Marker
                      key={vehicle.id}
                      position={{
                        lat: vehicle.latitude,
                        lng: vehicle.longitude
                      }}
                      icon={getVehicleIcon(vehicle.status)}
                      title={`${vehicle.vehicleId} - ${vehicle.licensePlate}`}
                    />
                  ))}
                </GoogleMap>
              </LoadScript>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Vehicle Status</h3>
              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2" />
                  <p>Loading vehicles...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {vehicles.map((vehicle) => (
                    <Card key={vehicle.id} className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{vehicle.vehicleId}</p>
                          <p className="text-sm text-gray-600">{vehicle.licensePlate}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(vehicle.status)}`}>
                          {vehicle.status}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-gray-500">
                        <p>Speed: {vehicle.speed} km/h</p>
                        <p>Location: {vehicle.latitude.toFixed(4)}, {vehicle.longitude.toFixed(4)}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FleetTrackingTest;