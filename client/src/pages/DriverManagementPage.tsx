import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  User, 
  Phone, 
  Car, 
  Navigation, 
  Clock, 
  Battery, 
  MapPin,
  Smartphone,
  QrCode,
  RefreshCw,
  UserPlus,
  Search,
  Filter,
  Calendar,
  Settings,
  CheckCircle,
  Map
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface DriverProfile {
  id: number;
  phoneNumber: string;
  driverLicenseNumber: string;
  status: 'offline' | 'online' | 'driving' | 'break';
  vehicleId?: number;
  lastLocationUpdate?: string;
  deviceId?: string;
  isActive: boolean;
  createdAt: string;
}

interface DriverLocation {
  id: number;
  userId: number;
  vehicleId?: number | null;
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number | null;
  heading?: number;
  speed?: number;
  locationSource?: string;
  deviceId?: string | null;
  notes?: string | null;
  batteryLevel?: number;
  timestamp: string;
}

interface DriverShift {
  id: number;
  driverId: number;
  vehicleId?: number;
  shiftStart: string;
  shiftEnd?: string;
  totalDistance?: number;
  totalDuration?: number;
  status: 'active' | 'completed' | 'interrupted';
}

interface GenerateCodeResponse {
  success: boolean;
  registrationCode: string;
  expiresAt: string;
  message: string;
}

const mapContainerStyle = {
  width: '100%',
  height: '500px'
};

const center = {
  lat: 40.7128,
  lng: -74.0060
};

export default function DriverManagementPage() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);
  const [generateCodeForm, setGenerateCodeForm] = useState({
    phoneNumber: '',
    driverLicenseNumber: ''
  });
  const [showGenerateForm, setShowGenerateForm] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<GenerateCodeResponse | null>(null);
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [deviceForm, setDeviceForm] = useState({
    registrationCode: '',
    deviceId: '',
    deviceName: '',
    deviceType: 'mobile'
  });
  const [selectedLocation, setSelectedLocation] = useState<DriverLocation | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const mapRef = useRef<google.maps.Map | null>(null);

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onUnmount = useCallback(() => {
    mapRef.current = null;
  }, []);

  // Fetch driver profiles
  const { data: drivers = [], isLoading: driversLoading, refetch: refetchDrivers } = useQuery({
    queryKey: ['/api/driver/profiles'],
    queryFn: () => apiRequest('GET', '/api/driver/profiles').then(res => res.json()),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch driver locations
  const { data: locations = [], isLoading: locationsLoading } = useQuery({
    queryKey: ['/api/driver/locations'],
    queryFn: () => apiRequest('GET', '/api/driver/locations').then(res => res.json()),
    refetchInterval: 10000 // Refresh every 10 seconds for real-time tracking
  });

  // Fetch active shifts
  const { data: shifts = [], isLoading: shiftsLoading } = useQuery({
    queryKey: ['/api/driver/shifts/active'],
    queryFn: () => apiRequest('GET', '/api/driver/shifts/active').then(res => res.json()),
    refetchInterval: 60000 // Refresh every minute
  });

  // Fetch registered devices
  const { data: devices = [], isLoading: devicesLoading } = useQuery({
    queryKey: ['/api/driver/devices'],
    queryFn: () => apiRequest('GET', '/api/driver/devices').then(res => res.json()).then(data => data.devices),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Generate registration code mutation
  const generateCodeMutation = useMutation({
    mutationFn: async (data: { phoneNumber: string; driverLicenseNumber: string }) => {
      const response = await apiRequest('POST', '/api/driver/generate-code', data);
      return response.json() as Promise<GenerateCodeResponse>;
    },
    onSuccess: (data) => {
      setGeneratedCode(data);
      toast({
        title: "Registration Code Generated",
        description: `Code: ${data.registrationCode} (expires in 24 hours)`,
      });
      setShowGenerateForm(false);
      setGenerateCodeForm({ phoneNumber: '', driverLicenseNumber: '' });
      refetchDrivers();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate registration code",
        variant: "destructive",
      });
    }
  });

  // Update driver status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ driverId, status }: { driverId: number; status: string }) => {
      const response = await apiRequest('PATCH', `/api/driver/${driverId}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Driver status has been updated successfully",
      });
      refetchDrivers();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to update driver status",
        variant: "destructive",
      });
    }
  });

  // Device registration mutation
  const registerDeviceMutation = useMutation({
    mutationFn: async (data: { registrationCode: string; deviceId: string; deviceName: string; deviceType: string }) => {
      const response = await apiRequest('POST', '/api/driver/register-device', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Device Registered",
        description: `Device ${data.device.deviceName} registered successfully`,
      });
      setShowDeviceForm(false);
      setDeviceForm({ registrationCode: '', deviceId: '', deviceName: '', deviceType: 'mobile' });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/devices'] });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register device",
        variant: "destructive",
      });
    }
  });

  const filteredDrivers = drivers.filter((driver: DriverProfile) => {
    const matchesSearch = driver.phoneNumber.includes(searchTerm) ||
                         driver.driverLicenseNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || driver.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'driving': return 'bg-blue-500';
      case 'break': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const getLocationForDriver = (driverId: number) => {
    return locations.find((loc: DriverLocation) => loc.userId === driverId);
  };

  const getActiveShiftForDriver = (driverId: number) => {
    return shifts.find((shift: DriverShift) => shift.driverId === driverId && shift.status === 'active');
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleGenerateCode = () => {
    if (!generateCodeForm.phoneNumber || !generateCodeForm.driverLicenseNumber) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    generateCodeMutation.mutate(generateCodeForm);
  };

  const handleRegisterDevice = () => {
    if (!deviceForm.registrationCode || !deviceForm.deviceId || !deviceForm.deviceName) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    registerDeviceMutation.mutate(deviceForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Driver Management</h1>
          <p className="text-gray-600 mt-2">Manage mobile driver registrations and live tracking</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            onClick={() => setShowGenerateForm(true)}
            className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Generate Driver Code
          </Button>
          <Button 
            onClick={() => setShowDeviceForm(true)}
            variant="outline"
            className="border-[#0E2C54] text-[#0E2C54] hover:bg-[#0E2C54] hover:text-white"
          >
            <Smartphone className="h-4 w-4 mr-2" />
            Register Device
          </Button>
        </div>
      </div>

      {/* Generated Code Display */}
      {generatedCode && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-800">
              <CheckCircle className="h-5 w-5 mr-2" />
              Registration Code Generated Successfully
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-4 rounded-lg border border-green-200">
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-green-700 mb-2">
                  {generatedCode.registrationCode}
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Expires: {new Date(generatedCode.expiresAt).toLocaleString()}
                </p>
                <p className="text-sm text-green-600">
                  {generatedCode.message}
                </p>
              </div>
              <div className="mt-4 flex justify-center space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => navigator.clipboard.writeText(generatedCode.registrationCode)}
                  className="text-green-700 border-green-300"
                >
                  Copy Code
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setGeneratedCode(null)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Device Registration Form */}
      {showDeviceForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Smartphone className="h-5 w-5 mr-2" />
              Register Mobile Device
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Registration Code</label>
                <Input
                  placeholder="Enter 6-digit code"
                  value={deviceForm.registrationCode}
                  onChange={(e) => setDeviceForm(prev => ({ ...prev, registrationCode: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Device Name</label>
                <Input
                  placeholder="e.g., John's iPhone"
                  value={deviceForm.deviceName}
                  onChange={(e) => setDeviceForm(prev => ({ ...prev, deviceName: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Device ID</label>
                <Input
                  placeholder="Unique device identifier"
                  value={deviceForm.deviceId}
                  onChange={(e) => setDeviceForm(prev => ({ ...prev, deviceId: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Device Type</label>
                <select 
                  value={deviceForm.deviceType} 
                  onChange={(e) => setDeviceForm(prev => ({ ...prev, deviceType: e.target.value }))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="mobile">Mobile Phone</option>
                  <option value="tablet">Tablet</option>
                  <option value="gps_tracker">GPS Tracker</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                onClick={handleRegisterDevice}
                disabled={registerDeviceMutation.isPending}
                className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
              >
                {registerDeviceMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Smartphone className="h-4 w-4 mr-2" />
                )}
                Register Device
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowDeviceForm(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generate Registration Code Form */}
      {showGenerateForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <QrCode className="h-5 w-5 mr-2" />
              Generate Mobile Registration Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <Input
                  type="tel"
                  placeholder="+1-555-0123"
                  value={generateCodeForm.phoneNumber}
                  onChange={(e) => setGenerateCodeForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Driver License Number</label>
                <Input
                  placeholder="DL123456789"
                  value={generateCodeForm.driverLicenseNumber}
                  onChange={(e) => setGenerateCodeForm(prev => ({ ...prev, driverLicenseNumber: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                onClick={handleGenerateCode}
                disabled={generateCodeMutation.isPending}
                className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
              >
                {generateCodeMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <QrCode className="h-4 w-4 mr-2" />
                )}
                Generate Code
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowGenerateForm(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by phone number or license..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="relative w-48">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-9 w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="all">All Status</option>
                <option value="online">Online</option>
                <option value="driving">Driving</option>
                <option value="break">On Break</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Driver Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <User className="h-8 w-8 text-[#24A8AF]" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Drivers</p>
                <p className="text-2xl font-bold">{drivers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Navigation className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Drivers</p>
                <p className="text-2xl font-bold">
                  {drivers.filter((d: DriverProfile) => ['online', 'driving'].includes(d.status)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Car className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">On Duty</p>
                <p className="text-2xl font-bold">
                  {drivers.filter((d: DriverProfile) => d.status === 'driving').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Smartphone className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Connected Devices</p>
                <p className="text-2xl font-bold">
                  {drivers.filter((d: DriverProfile) => d.deviceId).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Driver List/Map View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Active Drivers</span>
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <User className="h-4 w-4 mr-1" />
                List
              </Button>
              <Button
                variant={viewMode === 'map' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('map')}
              >
                <Map className="h-4 w-4 mr-1" />
                Map
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  refetchDrivers();
                  queryClient.invalidateQueries({ queryKey: ['/api/driver/locations'] });
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {driversLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : viewMode === 'map' ? (
            <div className="h-[600px] w-full">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={center}
                  zoom={10}
                  onLoad={onLoad}
                  onUnmount={onUnmount}
                  options={{
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: true,
                    fullscreenControl: true,
                  }}
                >
                  {locations
                    .filter((location: DriverLocation) => 
                      filteredDrivers.some((driver: DriverProfile) => driver.id === location.userId)
                    )
                    .map((location: DriverLocation) => {
                      const driver = filteredDrivers.find((d: DriverProfile) => d.id === location.userId);
                      if (!driver) return null;

                      return (
                        <Marker
                          key={location.id}
                          position={{
                            lat: location.latitude,
                            lng: location.longitude
                          }}
                          onClick={() => setSelectedLocation(location)}
                          icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 8,
                            fillColor: driver.status === 'driving' ? '#22c55e' : 
                                     driver.status === 'online' ? '#3b82f6' :
                                     driver.status === 'break' ? '#f59e0b' : '#ef4444',
                            fillOpacity: 0.8,
                            strokeWeight: 2,
                            strokeColor: '#ffffff'
                          }}
                        />
                      );
                    })}

                  {selectedLocation && (
                    <InfoWindow
                      position={{
                        lat: selectedLocation.latitude,
                        lng: selectedLocation.longitude
                      }}
                      onCloseClick={() => setSelectedLocation(null)}
                    >
                      <div className="p-2">
                        <div className="font-semibold mb-2">
                          Driver #{selectedLocation.userId}
                        </div>
                        <div className="text-sm space-y-1">
                          <div>Location: {selectedLocation.latitude.toFixed(4)}, {selectedLocation.longitude.toFixed(4)}</div>
                          {selectedLocation.speed !== undefined && (
                            <div>Speed: {Math.round(selectedLocation.speed)} km/h</div>
                          )}
                          {selectedLocation.batteryLevel !== undefined && (
                            <div>Battery: {selectedLocation.batteryLevel}%</div>
                          )}
                          <div>Last Update: {new Date(selectedLocation.timestamp).toLocaleString()}</div>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-100 rounded">
                  <div className="text-center">
                    <Map className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Loading Google Maps...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDrivers.map((driver: DriverProfile) => {
                const location = getLocationForDriver(driver.id);
                const activeShift = getActiveShiftForDriver(driver.id);
                
                return (
                  <div 
                    key={driver.id} 
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(driver.status)}`} />
                        <div>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">{driver.phoneNumber}</span>
                            <Badge variant="outline">{driver.driverLicenseNumber}</Badge>
                          </div>
                          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                            <span className="capitalize">{driver.status}</span>
                            {driver.vehicleId && (
                              <span className="flex items-center">
                                <Car className="h-4 w-4 mr-1" />
                                Vehicle #{driver.vehicleId}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        {/* Location Info */}
                        {location && (
                          <div className="text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</span>
                              {location.speed && (
                                <Badge variant="secondary">{Math.round(location.speed)} km/h</Badge>
                              )}
                            </div>
                            {location.batteryLevel && (
                              <div className="flex items-center space-x-1 mt-1">
                                <Battery className="h-4 w-4" />
                                <span>{location.batteryLevel}%</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Shift Info */}
                        {activeShift && (
                          <div className="text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4" />
                              <span>Started: {formatTimestamp(activeShift.shiftStart)}</span>
                            </div>
                            {activeShift.totalDistance && (
                              <div className="mt-1">
                                Distance: {Math.round(activeShift.totalDistance)}km
                              </div>
                            )}
                          </div>
                        )}

                        {/* Last Update */}
                        {driver.lastLocationUpdate && (
                          <div className="text-xs text-gray-500">
                            Last update: {formatTimestamp(driver.lastLocationUpdate)}
                          </div>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDriver(driver.id)}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredDrivers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No drivers found matching your criteria
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Registered Devices Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Smartphone className="h-5 w-5 mr-2" />
            Registered Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          {devicesLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {devices.map((device: any) => (
                <div key={device.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Smartphone className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{device.deviceName}</h3>
                        <p className="text-sm text-gray-600">ID: {device.deviceId}</p>
                        <p className="text-sm text-gray-600">Type: {device.deviceType}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        className={device.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                      >
                        {device.status}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        Registered: {new Date(device.registeredAt).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Last active: {new Date(device.lastActiveAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t text-sm text-gray-600">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="font-medium">Phone:</span> {device.phoneNumber}
                      </div>
                      <div>
                        <span className="font-medium">License:</span> {device.driverLicenseNumber}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {devices.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No devices registered yet. Use the "Register Device" button to add a device.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}