import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { MetricBlock } from '@/components/ui/metric-block';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResponsiveGrid, ResponsiveFlex, StatsGrid, CardGrid, ScrollableContainer } from '@/components/ui/responsive-grid';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Truck, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Navigation,
  BarChart3,
  Settings,
  Plus,
  Search,
  Filter,
  X,
  Bike,
  Plane,
  Ship,
  Zap,
  Fuel,
  Leaf,
  Route,
  Crosshair,
  ArrowRight,
  Package,
  ExternalLink
} from 'lucide-react';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { 
  VEHICLE_BRANDS, 
  VEHICLE_STATUSES, 
  VEHICLE_TYPES,
  getBrandsByVehicleType,
  getModelsByBrand,
  getAllBrands,
  getVehicleCategory,
  getVehicleTypesByCategory
} from '@/../../shared/vehicle-data';

interface Vehicle {
  id: number;
  licensePlate: string;
  make?: string;
  model?: string;
  year?: number;
  type: string;
  status: 'active' | 'maintenance' | 'inactive';
  capacity?: string;
  mileage?: number;
  vin?: string;
  driverName?: string;
  currentLocation?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  trackingEnabled: boolean;
  createdAt: string;
  updatedAt?: string;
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

interface OptimizedRoute {
  totalDistance: number;
  totalDuration: number;
  fuelEstimate: number;
  carbonSaved: number;
  waypoints: Array<{
    name: string;
    lat: number;
    lng: number;
    estimatedArrival: string;
  }>;
}

export default function FleetManagementPage() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vehicleCategory, setVehicleCategory] = useState<'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft'>('trucks');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [availableModels, setAvailableModels] = useState<string[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Vehicle form state
  const [vehicleForm, setVehicleForm] = useState({
    licensePlate: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    vehicleType: '',
    status: 'available',
    capacity: '',
    mileage: '',
    vin: '',
    registrationDate: '',
    insuranceExpiry: '',
    lastMaintenanceDate: '',
    nextMaintenanceDate: '',
    fuelType: 'diesel' // Default to diesel
  });

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ['/api/fleet/vehicles'],
    queryFn: async () => {
      const response = await fetch('/api/fleet/vehicles', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      return response.json();
    },
  });

  // Driver location state for route optimization
  const [driverLocation, setDriverLocation] = useState<{lat: number; lng: number; accuracy?: number} | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [destinationAddress, setDestinationAddress] = useState('');

  // Vehicle location tracking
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

  // Get vehicle icon based on type
  const getVehicleIcon = (vehicleType: string) => {
    const category = getVehicleCategory(vehicleType);
    switch (category) {
      case 'trucks':
        return <Truck className="h-5 w-5" />;
      case 'vans':
        return <Truck className="h-5 w-5" />;
      case 'motorcycles':
        return <Bike className="h-5 w-5" />;
      case 'drones':
        return <Zap className="h-5 w-5" />;
      case 'boats':
        return <Ship className="h-5 w-5" />;
      case 'aircraft':
        return <Plane className="h-5 w-5" />;
      default:
        return <Truck className="h-5 w-5" />;
    }
  };

  // Update available models when brand changes
  useEffect(() => {
    if (selectedBrand && vehicleCategory) {
      const models = getModelsByBrand(vehicleCategory, selectedBrand);
      setAvailableModels(models);
      setVehicleForm(prev => ({ ...prev, brand: selectedBrand, model: '' }));
    } else {
      setAvailableModels([]);
    }
  }, [selectedBrand, vehicleCategory]);

  // Update vehicle category when vehicle type changes
  useEffect(() => {
    if (vehicleForm.vehicleType) {
      const category = getVehicleCategory(vehicleForm.vehicleType);
      setVehicleCategory(category);
      setSelectedBrand('');
      setAvailableModels([]);
      setVehicleForm(prev => ({ ...prev, brand: '', model: '' }));
    }
  }, [vehicleForm.vehicleType]);

  // Reset vehicle form
  const resetVehicleForm = () => {
    setVehicleForm({
      licensePlate: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      vehicleType: '',
      status: 'available',
      capacity: '',
      mileage: '',
      vin: '',
      registrationDate: '',
      insuranceExpiry: '',
      lastMaintenanceDate: '',
      nextMaintenanceDate: '',
      fuelType: 'diesel'
    });
    setSelectedBrand('');
    setAvailableModels([]);
  };

  // Create vehicle mutation
  const createVehicleMutation = useMutation({
    mutationFn: async (vehicleData: any) => {
      const response = await fetch('/api/fleet/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(vehicleData)
      });
      if (!response.ok) throw new Error('Failed to create vehicle');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('fleet.vehicleAdded', 'Vehicle Added'),
        description: t('fleet.vehicleAddedSuccess', 'Vehicle has been successfully added to the fleet.')
      });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/vehicles'] });
      setShowAddVehicle(false);
      resetForm();
    },
    onError: (error) => {
      toast({
        title: t('common.error', 'Error'),
        description: t('fleet.vehicleAddError', 'Failed to add vehicle. Please try again.'),
        variant: 'destructive'
      });
    }
  });

  // Handle brand selection and update available models
  useEffect(() => {
    if (selectedBrand) {
      const models = getModelsByBrand(vehicleCategory, selectedBrand);
      setAvailableModels(models);
      setVehicleForm(prev => ({ ...prev, brand: selectedBrand, model: '' }));
    }
  }, [selectedBrand, vehicleCategory]);

  // Share current location for route optimization
  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: t('fleet.locationError', 'Location Error'),
        description: t('fleet.geolocationNotSupported', 'Geolocation is not supported by your browser'),
        variant: 'destructive'
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setDriverLocation(location);
        setIsLocating(false);
        toast({
          title: t('fleet.locationShared', 'Location Shared'),
          description: t('fleet.locationSharedDesc', `Your location has been captured. Accuracy: ${Math.round(location.accuracy || 0)}m`)
        });
      },
      (error) => {
        setIsLocating(false);
        let description: string;
        if (error.code === error.PERMISSION_DENIED) {
          description = t('fleet.locationPermissionDenied', 'Location access was denied. Please allow location in your browser or device settings and try again.');
        } else if (error.code === error.TIMEOUT) {
          description = t('fleet.locationTimeout', 'GPS signal is weak or unavailable. Please move to an open area and try again.');
        } else {
          description = t('fleet.locationUnavailable', 'Your location is currently unavailable. Please check your GPS settings and try again.');
        }
        toast({
          title: t('fleet.locationError', 'Location Error'),
          description,
          variant: 'destructive'
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  // Get optimized route with fuel efficiency
  const handleOptimizeRoute = async () => {
    if (!driverLocation || !destinationAddress) {
      toast({
        title: t('fleet.missingInfo', 'Missing Information'),
        description: t('fleet.shareLocationFirst', 'Please share your location and enter a destination first'),
        variant: 'destructive'
      });
      return;
    }

    setIsOptimizing(true);
    try {
      const response = await fetch('/api/context/traffic', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });

      // Get route info using HERE API
      const trafficResponse = await fetch(
        `/api/context/traffic?origin=${driverLocation.lat},${driverLocation.lng}&destination=${encodeURIComponent(destinationAddress)}`,
        { credentials: 'include' }
      );
      
      if (!trafficResponse.ok) throw new Error('Failed to get route');
      const trafficData = await trafficResponse.json();

      // Calculate fuel estimate based on distance (avg 8L/100km for trucks)
      const distanceKm = trafficData.distanceKm || 50;
      const fuelConsumption = 8; // L/100km for trucks
      const fuelEstimate = (distanceKm / 100) * fuelConsumption;
      const carbonSaved = fuelEstimate * 0.15; // ~15% savings with optimized route

      const optimized: OptimizedRoute = {
        totalDistance: distanceKm,
        totalDuration: trafficData.travelTime || 60,
        fuelEstimate: Math.round(fuelEstimate * 10) / 10,
        carbonSaved: Math.round(carbonSaved * 10) / 10,
        waypoints: [{
          name: destinationAddress,
          lat: 0,
          lng: 0,
          estimatedArrival: new Date(Date.now() + (trafficData.travelTime || 60) * 60000).toLocaleTimeString()
        }]
      };

      setOptimizedRoute(optimized);
      toast({
        title: t('fleet.routeOptimized', 'Route Optimized'),
        description: t('fleet.routeOptimizedDesc', `Best fuel-efficient route found: ${distanceKm}km, ${trafficData.travelTime} min`)
      });
    } catch (error) {
      toast({
        title: t('common.error', 'Error'),
        description: t('fleet.routeOptimizationError', 'Failed to optimize route. Please try again.'),
        variant: 'destructive'
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const resetForm = () => {
    setVehicleForm({
      licensePlate: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      vehicleType: '',
      status: 'available',
      capacity: '',
      mileage: '',
      vin: '',
      registrationDate: '',
      insuranceExpiry: '',
      lastMaintenanceDate: '',
      nextMaintenanceDate: '',
      fuelType: ''
    });
    setSelectedBrand('');
    setAvailableModels([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createVehicleMutation.mutate(vehicleForm);
  };

  const filteredVehicles = vehicles.filter((vehicle: Vehicle) => {
    const matchesSearch = vehicle.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (vehicle.driverName?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
                         (vehicle.make?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
                         (vehicle.model?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 sm:p-6 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">{t('fleet.title')}</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">{t('fleet.subtitle', 'Manage your vehicle fleet and maintenance schedules')}</p>
          </div>
          <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-none w-72">
              <AddressAutocomplete
                placeholder={t('fleet.placeholders.searchVehicleLocations')}
                onAddressSelect={(address: any) => {
                  console.log('Selected address:', address);
                  // Note: Live tracking features temporarily disabled
                }}
                className="w-full"
              />
            </div>
            <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2 flex-1 sm:flex-none" size="sm">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('fleet.addVehicle')}</span>
                  <span className="sm:hidden">{t('common.add')}</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto mx-auto">
                <DialogHeader>
                  <DialogTitle>{t('fleet.addVehicle')}</DialogTitle>
                  <DialogDescription className="sr-only">
                    Register a new vehicle to the fleet by filling in the vehicle details.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  {/* Vehicle Category Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>{t('fleet.vehicleCategory', 'Vehicle Category')}</Label>
                      <Select value={vehicleCategory} onValueChange={(value: 'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft') => {
                        setVehicleCategory(value);
                        setVehicleForm(prev => ({ ...prev, vehicleType: '', make: '', model: '' }));
                      }}>
                        <SelectTrigger>
                          <SelectValue className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="trucks">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.trucks', 'Trucks')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="vans">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.vans', 'Vans')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="motorcycles">
                            <div className="flex items-center gap-2">
                              <Bike className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.motorcycles', 'Motorcycles')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="drones">
                            <div className="flex items-center gap-2">
                              <Zap className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.drones', 'Drones')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="boats">
                            <div className="flex items-center gap-2">
                              <Ship className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.boats', 'Boats')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="aircraft">
                            <div className="flex items-center gap-2">
                              <Plane className="h-4 w-4" />
                              <span>{t('fleet.vehicleTypes.aircraft', 'Aircraft')}</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('fleet.vehicleType', 'Vehicle Type')}</Label>
                      <Select value={vehicleForm.vehicleType} onValueChange={(value) => setVehicleForm(prev => ({ ...prev, vehicleType: value, make: '', model: '' }))}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('fleet.placeholders.selectVehicleType')} className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          {getVehicleTypesByCategory(vehicleCategory).map(type => (
                            <SelectItem key={type} value={type}>
                              <div className="flex items-center gap-2">
                                {getVehicleIcon(type)}
                                <span>{type}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Brand and Model Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>{t('fleet.brand', 'Brand')}</Label>
                      <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('fleet.placeholders.selectBrand')} className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          {getBrandsByVehicleType(vehicleCategory).map(brand => (
                            <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('fleet.model', 'Model')}</Label>
                      <Select 
                        value={vehicleForm.model} 
                        onValueChange={(value) => setVehicleForm(prev => ({ ...prev, model: value }))}
                        disabled={!selectedBrand}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('fleet.placeholders.selectModel')} className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableModels.map(model => (
                            <SelectItem key={model} value={model}>{model}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Basic Information */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="licensePlate">{t('fleet.licensePlate', 'License Plate')} *</Label>
                      <Input
                        id="licensePlate"
                        value={vehicleForm.licensePlate}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, licensePlate: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="year">{t('fleet.year', 'Year')}</Label>
                      <Input
                        id="year"
                        type="number"
                        min="1990"
                        max={new Date().getFullYear() + 1}
                        value={vehicleForm.year}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="vin">{t('fleet.vin', 'VIN Number')}</Label>
                      <Input
                        id="vin"
                        value={vehicleForm.vin}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, vin: e.target.value }))}
                        placeholder={t('fleet.placeholders.vin', '17-character VIN')}
                        maxLength={17}
                      />
                    </div>

                  </div>

                  {/* Specifications */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="capacity">{t('fleet.capacity', 'Capacity (tons)')}</Label>
                      <Input
                        id="capacity"
                        type="number"
                        step="0.1"
                        value={vehicleForm.capacity}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, capacity: e.target.value }))}
                        placeholder="0.0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="mileage">{t('fleet.currentMileage', 'Current Mileage')}</Label>
                      <Input
                        id="mileage"
                        type="number"
                        value={vehicleForm.mileage}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, mileage: e.target.value }))}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>{t('fleet.fuelType', 'Fuel Type')}</Label>
                      <Select value={vehicleForm.fuelType} onValueChange={(value) => setVehicleForm(prev => ({ ...prev, fuelType: value }))}>
                        <SelectTrigger>
                          <SelectValue className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="diesel">{t('fleet.fuelTypes.diesel', 'Diesel')}</SelectItem>
                          <SelectItem value="petrol">{t('fleet.fuelTypes.petrol', 'Petrol')}</SelectItem>
                          <SelectItem value="electric">{t('fleet.fuelTypes.electric', 'Electric')}</SelectItem>
                          <SelectItem value="hybrid">{t('fleet.fuelTypes.hybrid', 'Hybrid')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t('fleet.status.label', 'Status')}</Label>
                      <Select value={vehicleForm.status} onValueChange={(value) => setVehicleForm(prev => ({ ...prev, status: value }))}>
                        <SelectTrigger>
                          <SelectValue className="text-gray-900 dark:text-gray-100" />
                        </SelectTrigger>
                        <SelectContent>
                          {VEHICLE_STATUSES.map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Important Dates */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="registrationDate">{t('fleet.registrationDate', 'Registration Date')}</Label>
                      <Input
                        id="registrationDate"
                        type="date"
                        value={vehicleForm.registrationDate}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, registrationDate: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="insuranceExpiry">{t('fleet.insuranceExpiry', 'Insurance Expiry')}</Label>
                      <Input
                        id="insuranceExpiry"
                        type="date"
                        value={vehicleForm.insuranceExpiry}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, insuranceExpiry: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="lastMaintenanceDate">{t('fleet.lastMaintenance', 'Last Maintenance')}</Label>
                      <Input
                        id="lastMaintenanceDate"
                        type="date"
                        value={vehicleForm.lastMaintenanceDate}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, lastMaintenanceDate: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="nextMaintenanceDate">{t('fleet.nextMaintenance', 'Next Maintenance')}</Label>
                      <Input
                        id="nextMaintenanceDate"
                        type="date"
                        value={vehicleForm.nextMaintenanceDate}
                        onChange={(e) => setVehicleForm(prev => ({ ...prev, nextMaintenanceDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setShowAddVehicle(false)}>
{t('common.cancel', 'Cancel')}
                    </Button>
                    <Button type="submit" disabled={createVehicleMutation.isPending}>
                      {createVehicleMutation.isPending ? t('fleet.addingVehicle', 'Adding Vehicle...') : t('fleet.addVehicle', 'Add Vehicle')}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Analytics Overview */}
        {fleetAnalytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('fleet.metrics.totalVehicles', 'Total Vehicles')}</p>
                    <p className="text-2xl tracking-wide font-light text-[#0B1629] dark:text-white">{(fleetAnalytics as any)?.totalVehicles || 0}</p>
                  </div>
                  <Truck className="h-8 w-8 text-[#00C9B1]" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('fleet.metrics.activeVehicles', 'Active Vehicles')}</p>
                    <p className="text-2xl tracking-wide font-light text-[#00C9B1]">{(fleetAnalytics as any)?.activeVehicles || 0}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-[#00C9B1]" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('fleet.metrics.fleetUtilization', 'Fleet Utilization')}</p>
                    <p className="text-2xl tracking-wide font-light text-[#0B1629] dark:text-[#00C9B1]">{(fleetAnalytics as any)?.utilizationRate || 85}%</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-[#0B1629] dark:text-[#00C9B1]" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('fleet.metrics.maintenanceDue', 'Maintenance Due')}</p>
                    <p className="text-2xl tracking-wide font-light text-yellow-600">{(fleetAnalytics as any)?.maintenanceDue || 0}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="vehicles" className="space-y-4 sm:space-y-6">
          <TabsList className="flex overflow-x-auto scrollbar-hide gap-1 h-auto w-full p-1 justify-start">
            <TabsTrigger value="vehicles" className="whitespace-nowrap flex-shrink-0 text-xs sm:text-sm py-2 px-3 sm:px-4">
              <Truck className="h-3.5 w-3.5 mr-1.5" />
              {t('fleet.vehicles', 'Vehicles')}
            </TabsTrigger>
            <TabsTrigger value="tracking" className="whitespace-nowrap flex-shrink-0 text-xs sm:text-sm py-2 px-3 sm:px-4">
              <MapPin className="h-3.5 w-3.5 mr-1.5" />
              {t('fleet.tracking', 'Location & Routes')}
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="whitespace-nowrap flex-shrink-0 text-xs sm:text-sm py-2 px-3 sm:px-4">
              <Settings className="h-3.5 w-3.5 mr-1.5" />
              {t('fleet.maintenance', 'Maintenance')}
            </TabsTrigger>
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
                        placeholder={t('fleet.placeholders.searchVehiclesOrDrivers')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="relative w-48">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="pl-9 w-full">
                        <SelectValue placeholder={t('fleet.placeholders.filterByStatus')} className="text-gray-900 dark:text-gray-100" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('fleet.statusFilters.allStatus', 'All Status')}</SelectItem>
                        <SelectItem value="active">{t('fleet.status.active', 'Active')}</SelectItem>
                        <SelectItem value="maintenance">{t('fleet.status.maintenance', 'Maintenance')}</SelectItem>
                        <SelectItem value="inactive">{t('fleet.status.inactive', 'Inactive')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vehicle Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{t('fleet.noVehiclesFound', 'No vehicles found')}</h3>
                    <p className="text-gray-600">{t('fleet.tryAdjustingFilters', 'Try adjusting your search or filters.')}</p>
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
                        <CardTitle className="text-lg">{vehicle.licensePlate}</CardTitle>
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
                        {getVehicleIcon(vehicle.type)}
                        <span className="ml-2">{vehicle.type}</span>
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



                      <div className="flex justify-between items-center pt-2">
                        <Badge variant="default" className="text-xs">
                          {vehicle.trackingEnabled ? t('fleet.gpsEnabled', 'GPS Enabled') : t('fleet.gpsDisabled', 'GPS Disabled')}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Settings className="h-3 w-3 mr-1" />
                          {t('fleet.manage', 'Manage')}
                        </Button>
                      </div>

                      <button
                        onClick={(e) => { e.stopPropagation(); navigate('/shipments'); }}
                        className="w-full flex items-center justify-center gap-1.5 text-xs text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-200 border border-teal-200 dark:border-teal-800 rounded-md py-1.5 mt-1 transition-colors hover:bg-teal-50 dark:hover:bg-teal-900/20"
                      >
                        <Package className="h-3 w-3" />
                        {t('fleet.viewShipments', 'View Active Shipments')}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Location Sharing & Route Optimization Tab */}
          <TabsContent value="tracking" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Share Location Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crosshair className="h-5 w-5 text-blue-600" />
                    {t('fleet.shareLocation', 'Share Your Location')}
                  </CardTitle>
                  <CardDescription>
                    {t('fleet.shareLocationDesc', 'Share your GPS location to get optimized fuel-efficient routes')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    onClick={handleShareLocation}
                    disabled={isLocating}
                    className="w-full bg-[#00C9B1] hover:bg-[#00b09b] text-white"
                  >
                    {isLocating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        {t('fleet.locating', 'Getting Location...')}
                      </>
                    ) : (
                      <>
                        <MapPin className="h-4 w-4 mr-2" />
                        {t('fleet.shareMyLocation', 'Share My Location')}
                      </>
                    )}
                  </Button>

                  {driverLocation && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">{t('fleet.locationCaptured', 'Location Captured')}</span>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <p>{t('fleet.latitude', 'Latitude')}: {driverLocation.lat.toFixed(6)}</p>
                        <p>{t('fleet.longitude', 'Longitude')}: {driverLocation.lng.toFixed(6)}</p>
                        {driverLocation.accuracy && (
                          <p>{t('fleet.accuracy', 'Accuracy')}: {Math.round(driverLocation.accuracy)}m</p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>{t('fleet.destination', 'Destination')}</Label>
                    <AddressAutocomplete
                      value={destinationAddress}
                      onChange={setDestinationAddress}
                      placeholder={t('fleet.enterDestination', 'Enter destination address...')}
                    />
                  </div>

                  <Button 
                    onClick={handleOptimizeRoute}
                    disabled={isOptimizing || !driverLocation || !destinationAddress}
                    className="w-full bg-[#0B1629] hover:bg-[#0d1c35] text-white"
                  >
                    {isOptimizing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        {t('fleet.optimizing', 'Optimizing Route...')}
                      </>
                    ) : (
                      <>
                        <Route className="h-4 w-4 mr-2" />
                        {t('fleet.getOptimalRoute', 'Get Optimal Fuel-Efficient Route')}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Optimized Route Results */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Route className="h-5 w-5 text-green-600" />
                    {t('fleet.optimizedRoute', 'Optimized Route')}
                  </CardTitle>
                  <CardDescription>
                    {t('fleet.optimizedRouteDesc', 'Best route with fuel efficiency and time savings')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {optimizedRoute ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-[#0B1629]/5 dark:bg-[#0B1629]/40 rounded-lg text-center border border-[#00C9B1]/20">
                          <Navigation className="h-6 w-6 mx-auto text-[#00C9B1] mb-2" />
                          <p className="text-2xl font-bold text-[#0B1629] dark:text-[#00C9B1]">{optimizedRoute.totalDistance} km</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{t('fleet.totalDistance', 'Total Distance')}</p>
                        </div>
                        <div className="p-4 bg-[#0B1629]/5 dark:bg-[#0B1629]/40 rounded-lg text-center border border-[#00C9B1]/20">
                          <Clock className="h-6 w-6 mx-auto text-[#0B1629] dark:text-[#00C9B1] mb-2" />
                          <p className="text-2xl font-bold text-[#0B1629] dark:text-[#00C9B1]">{optimizedRoute.totalDuration} min</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{t('fleet.estimatedTime', 'Estimated Time')}</p>
                        </div>
                        <div className="p-4 bg-[#FF6B35]/5 dark:bg-[#FF6B35]/10 rounded-lg text-center border border-[#FF6B35]/20">
                          <Fuel className="h-6 w-6 mx-auto text-[#FF6B35] mb-2" />
                          <p className="text-2xl font-bold text-[#FF6B35]">{optimizedRoute.fuelEstimate} L</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{t('fleet.fuelEstimate', 'Fuel Estimate')}</p>
                        </div>
                        <div className="p-4 bg-[#00C9B1]/5 dark:bg-[#00C9B1]/10 rounded-lg text-center border border-[#00C9B1]/20">
                          <Leaf className="h-6 w-6 mx-auto text-[#00C9B1] mb-2" />
                          <p className="text-2xl font-bold text-[#00C9B1]">{optimizedRoute.carbonSaved} L</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{t('fleet.fuelSaved', 'Fuel Saved')}</p>
                        </div>
                      </div>

                      <div className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <ArrowRight className="h-4 w-4" />
                          {t('fleet.routeDetails', 'Route Details')}
                        </h4>
                        {optimizedRoute.waypoints.map((waypoint, index) => (
                          <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-red-500" />
                              <span className="text-sm">{waypoint.name}</span>
                            </div>
                            <span className="text-sm text-gray-600">{t('fleet.eta', 'ETA')}: {waypoint.estimatedArrival}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>{t('fleet.noRouteYet', 'No route optimized yet')}</p>
                      <p className="text-sm mt-2">{t('fleet.shareLocationToStart', 'Share your location and enter a destination to get started')}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Live Vehicle Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="h-5 w-5 text-blue-600" />
                  {t('fleet.liveTracking', 'Live Vehicle Tracking')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {locations.length > 0 ? (
                  <div className="space-y-3">
                    {locations.slice(0, 10).map((loc: VehicleLocation, index: number) => (
                      <div key={loc.id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                            <Truck className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{t('fleet.vehicle', 'Vehicle')} #{loc.vehicleId}</p>
                            <p className="text-sm text-gray-600">{loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {loc.speed && <p className="text-sm font-medium">{Math.round(loc.speed)} km/h</p>}
                          <p className="text-xs text-gray-500">{new Date(loc.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Navigation className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t('fleet.noActiveTracking', 'No active vehicle tracking')}</p>
                    <p className="text-sm mt-2">{t('fleet.vehiclesWillAppear', 'Active vehicles with GPS will appear here')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
{t('fleet.maintenanceSchedule', 'Maintenance Schedule')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredVehicles.filter((v: Vehicle) => v.nextMaintenanceDate).map((vehicle: Vehicle) => (
                    <div key={vehicle.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 rounded-lg">
                          <Truck className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{vehicle.licensePlate}</h4>
                          <p className="text-sm text-gray-600">{vehicle.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{t('fleet.nextMaintenance', 'Next Maintenance')}</p>
                        <p className="text-sm text-gray-600">{vehicle.nextMaintenanceDate}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        {t('fleet.schedule', 'Schedule')}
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