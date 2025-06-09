import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Truck, 
  MapPin, 
  Fuel, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Navigation,
  BarChart3,
  Settings,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface Vehicle {
  id: number;
  vehicleNumber: string;
  type: string;
  status: 'active' | 'maintenance' | 'inactive';
  driverName?: string;
  currentLocation?: string;
  fuelLevel?: number;
  mileage?: number;
  lastMaintenance?: string;
  nextMaintenance?: string;
  trackingEnabled: boolean;
  createdAt: string;
}

interface VehicleLocation {
  id: number;
  vehicleId: number;
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  timestamp: string;
}

export default function FleetManagementPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showMap, setShowMap] = useState(false);

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ['/api/fleet/vehicles'],
    queryFn: async () => {
      const response = await fetch('/api/fleet/vehicles', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      return response.json();
    },
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['/api/fleet/locations'],
    queryFn: async () => {
      const response = await fetch('/api/fleet/locations', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch locations');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds for real-time tracking
  });

  const { data: fleetAnalytics = {} } = useQuery({
    queryKey: ['/api/fleet/analytics'],
    queryFn: async () => {
      const response = await fetch('/api/fleet/analytics', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch fleet analytics');
      return response.json();
    },
  });

  const filteredVehicles = vehicles.filter((vehicle: Vehicle) => {
    const matchesSearch = vehicle.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (vehicle.driverName?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'maintenance': return 'bg-yellow-500';
      case 'inactive': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'maintenance': return <AlertTriangle className="h-4 w-4" />;
      case 'inactive': return <Clock className="h-4 w-4" />;
      default: return <Truck className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Fleet Management</h1>
            <p className="text-gray-600 mt-1">Monitor and manage your vehicle fleet in real-time</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setShowMap(!showMap)}
              className="flex items-center gap-2"
            >
              <MapPin className="h-4 w-4" />
              {showMap ? 'Hide Map' : 'Show Map'}
            </Button>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Vehicle
            </Button>
          </div>
        </div>

        {/* Analytics Overview */}
        {fleetAnalytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Vehicles</p>
                    <p className="text-2xl font-bold text-gray-900">{(fleetAnalytics as any)?.totalVehicles || 0}</p>
                  </div>
                  <Truck className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Vehicles</p>
                    <p className="text-2xl font-bold text-green-600">{(fleetAnalytics as any)?.activeVehicles || 0}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Fuel Level</p>
                    <p className="text-2xl font-bold text-blue-600">{(fleetAnalytics as any)?.avgFuelLevel || 75}%</p>
                  </div>
                  <Fuel className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Maintenance Due</p>
                    <p className="text-2xl font-bold text-yellow-600">{(fleetAnalytics as any)?.maintenanceDue || 0}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="vehicles" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="tracking">Live Tracking</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          </TabsList>

          <TabsContent value="vehicles" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search vehicles or drivers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="relative w-48">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    <Select 
                      value={statusFilter} 
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="pl-9 w-full"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="inactive">Inactive</option>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vehicle Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehiclesLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredVehicles.length === 0 ? (
                <Card className="col-span-full">
                  <CardContent className="p-8 text-center">
                    <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No vehicles found</h3>
                    <p className="text-gray-600">Try adjusting your search or filters.</p>
                  </CardContent>
                </Card>
              ) : (
                filteredVehicles.map((vehicle: Vehicle) => (
                  <Card 
                    key={vehicle.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{vehicle.vehicleNumber}</CardTitle>
                        <Badge className={`${getStatusColor(vehicle.status)} text-white`}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(vehicle.status)}
                            <span className="capitalize">{vehicle.status}</span>
                          </div>
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <Truck className="h-4 w-4 mr-2" />
                        <span>{vehicle.type}</span>
                      </div>
                      
                      {vehicle.driverName && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Navigation className="h-4 w-4 mr-2" />
                          <span>{vehicle.driverName}</span>
                        </div>
                      )}

                      {vehicle.currentLocation && (
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span className="truncate">{vehicle.currentLocation}</span>
                        </div>
                      )}

                      {vehicle.fuelLevel !== undefined && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Fuel className="h-4 w-4 mr-2" />
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <span>Fuel Level</span>
                              <span>{vehicle.fuelLevel}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  vehicle.fuelLevel > 50 ? 'bg-green-500' : 
                                  vehicle.fuelLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${vehicle.fuelLevel}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-2">
                        <Badge variant="outline" className="text-xs">
                          {vehicle.trackingEnabled ? 'GPS Enabled' : 'GPS Disabled'}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Settings className="h-3 w-3 mr-1" />
                          Manage
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="tracking" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Live Vehicle Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-100 rounded-lg p-8 text-center">
                  <Navigation className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Interactive Map Coming Soon</h3>
                  <p className="text-gray-600 mb-4">
                    Real-time GPS tracking with route optimization and geofencing capabilities.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {locations.map((location: VehicleLocation, index: number) => (
                      <div key={location.id} className="bg-white p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Vehicle #{location.vehicleId}</span>
                          <Badge variant="outline">Live</Badge>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Lat: {location.latitude.toFixed(6)}</p>
                          <p>Lng: {location.longitude.toFixed(6)}</p>
                          {location.speed && <p>Speed: {location.speed} km/h</p>}
                          <p className="text-xs">
                            Updated: {new Date(location.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Maintenance Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredVehicles.filter((v: Vehicle) => v.nextMaintenance).map((vehicle: Vehicle) => (
                    <div key={vehicle.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 rounded-lg">
                          <Truck className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{vehicle.vehicleNumber}</h4>
                          <p className="text-sm text-gray-600">{vehicle.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">Next Maintenance</p>
                        <p className="text-sm text-gray-600">{vehicle.nextMaintenance}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        Schedule
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}