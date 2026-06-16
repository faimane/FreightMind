import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { FleetMapTracking } from '@/components/FleetMapTracking';
import FleetTrackingTest from '@/components/FleetTrackingTest';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import FleetAssignmentCard from './FleetAssignmentCard';
import { 
  Truck, 
  Users, 
  MapPin, 
  Settings, 
  Plus, 
  Search, 
  Filter,
  Navigation,
  Fuel,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Package,
  BarChart3,
  UserCheck,
  Wrench,
  Route,
  Target,
  FlaskConical,
  Eye
} from 'lucide-react';

interface Vehicle {
  id: number;
  licensePlate: string;
  make: string;
  model: string;
  year: number;
  type: string;
  capacity: string;
  status: 'active' | 'maintenance' | 'out_of_service' | 'available';
  currentLocation?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  mileage: number;
  insuranceExpiry?: string;
  vin?: string;
  registrationDate?: string;
  driverName?: string;
  trackingEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface Driver {
  id: number;
  driverId: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseClass: string;
  licenseExpiry: string;
  dateOfBirth: string;
  address: string;
  status: 'active' | 'inactive' | 'on_leave' | 'suspended';
  currentVehicleId?: number;
  totalMiles: number;
  safetyScore: number;
  performanceRating: number;
  medicalCertExpiry?: string;
  emergencyContact: string;
  emergencyPhone: string;
  createdAt?: string;
  updatedAt?: string;
}

interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  type: 'routine' | 'repair' | 'inspection' | 'emergency';
  description: string;
  cost: number;
  performedBy: string;
  performedDate: string;
  nextServiceDate?: string;
  partsReplaced?: string;
  laborHours: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  createdAt?: string;
}

interface FleetAnalytics {
  totalVehicles: number;
  activeVehicles: number;
  maintenanceVehicles: number;
  availableVehicles: number;
  totalDrivers: number;
  activeDrivers: number;
  avgFuelEfficiency: number;
  totalMaintenanceCost: number;
  utilizationRate: number;
  safetyScore: number;
}

export function FleetManagement() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'overview' | 'vehicles' | 'drivers' | 'maintenance' | 'tracking' | 'test' | 'assignment' | 'assigned'>('overview');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showDriverForm, setShowDriverForm] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch fleet data
  const { data: vehicles = [], isLoading: vehiclesLoading, error: vehiclesError } = useQuery({
    queryKey: ['/api/fleet/vehicles'],
    queryFn: () => apiRequest('GET', '/api/fleet/vehicles'),
  });

  const { data: drivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ['/api/fleet/drivers'],
    queryFn: () => apiRequest('GET', '/api/fleet/drivers'),
  });

  const { data: maintenance = [], isLoading: maintenanceLoading } = useQuery({
    queryKey: ['/api/fleet/maintenance'],
    queryFn: () => apiRequest('GET', '/api/fleet/maintenance'),
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/fleet/analytics'],
    queryFn: () => apiRequest('GET', '/api/fleet/analytics'),
  });

  // Vehicle form state
  const [vehicleForm, setVehicleForm] = useState({
    licensePlate: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    type: 'truck',
    capacity: '',
    status: 'active',
    mileage: 0,
    driverName: '',
    currentLocation: '',
    vin: '',
    trackingEnabled: true,
    insuranceExpiry: '',
  });

  // Driver form state
  const [driverForm, setDriverForm] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    licenseClass: '',
    licenseExpiry: '',
    dateOfBirth: '',
    address: '',
    status: 'active' as Driver['status'],
    medicalCertExpiry: '',
    emergencyContact: '',
    emergencyPhone: ''
  });

  // Maintenance form state
  const [maintenanceForm, setMaintenanceForm] = useState({
    vehicleId: 0,
    type: 'routine' as MaintenanceRecord['type'],
    description: '',
    cost: 0,
    performedBy: '',
    performedDate: '',
    nextServiceDate: '',
    partsReplaced: '',
    laborHours: 0
  });

  // Predefined maintenance tasks
  const maintenanceTasks = [
    { value: 'Oil Change', cost: 150, hours: 1 },
    { value: 'Tire Rotation', cost: 80, hours: 1 },
    { value: 'Brake Inspection', cost: 200, hours: 2 },
    { value: 'Engine Tune-up', cost: 500, hours: 4 },
    { value: 'Transmission Service', cost: 300, hours: 3 },
    { value: 'Air Filter Replacement', cost: 50, hours: 0.5 },
    { value: 'Coolant Flush', cost: 120, hours: 1.5 },
    { value: 'Battery Replacement', cost: 200, hours: 1 },
    { value: 'Exhaust System Check', cost: 150, hours: 2 },
    { value: 'Suspension Inspection', cost: 250, hours: 2.5 },
    { value: 'Annual Safety Inspection', cost: 100, hours: 2 },
    { value: 'Custom Task', cost: 0, hours: 0 }
  ];

  const handleMaintenanceTaskChange = (selectedTask: string) => {
    const task = maintenanceTasks.find(t => t.value === selectedTask);
    if (task && task.value !== 'Custom Task') {
      setMaintenanceForm({
        ...maintenanceForm,
        description: task.value,
        cost: task.cost,
        laborHours: task.hours
      });
    } else {
      setMaintenanceForm({
        ...maintenanceForm,
        description: selectedTask === 'Custom Task' ? '' : selectedTask
      });
    }
  };

  // Create vehicle mutation
  const createVehicleMutation = useMutation({
    mutationFn: (data: typeof vehicleForm) => apiRequest('POST', '/api/fleet/vehicles', data),
    onSuccess: () => {
      toast({
        title: 'Vehicle Added',
        description: 'Vehicle has been successfully added to the fleet.'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/vehicles'] });
      setShowVehicleForm(false);
      setVehicleForm({
        licensePlate: '', make: '', model: '',
        year: new Date().getFullYear(), type: 'truck', capacity: '',
        status: 'active', mileage: 0, driverName: '',
        currentLocation: '', vin: '', trackingEnabled: true, insuranceExpiry: '',
      });
    }
  });

  // Create driver mutation
  const createDriverMutation = useMutation({
    mutationFn: (data: typeof driverForm) => apiRequest('POST', '/api/fleet/drivers', data),
    onSuccess: () => {
      toast({
        title: 'Driver Added',
        description: 'Driver has been successfully added to the fleet.'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/drivers'] });
      setShowDriverForm(false);
      setDriverForm({
        name: '',
        email: '',
        phone: '',
        licenseNumber: '',
        licenseClass: '',
        licenseExpiry: '',
        dateOfBirth: '',
        address: '',
        status: 'active',
        medicalCertExpiry: '',
        emergencyContact: '',
        emergencyPhone: ''
      });
    }
  });

  // Create maintenance mutation
  const createMaintenanceMutation = useMutation({
    mutationFn: (data: typeof maintenanceForm) => apiRequest('POST', '/api/fleet/maintenance', data),
    onSuccess: () => {
      toast({
        title: 'Maintenance Scheduled',
        description: 'Maintenance record has been created successfully.'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/maintenance'] });
      setShowMaintenanceForm(false);
      setMaintenanceForm({
        vehicleId: 0,
        type: 'routine',
        description: '',
        cost: 0,
        performedBy: '',
        performedDate: '',
        nextServiceDate: '',
        partsReplaced: '',
        laborHours: 0
      });
    }
  });

  const formatLabel = (str: string) =>
    (str || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'available':
      case 'completed':
        return 'bg-green-100 dark:bg-green-500/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-500/30';
      case 'maintenance':
      case 'in_progress':
      case 'scheduled':
        return 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-500/30';
      case 'out_of_service':
      case 'suspended':
      case 'overdue':
        return 'bg-red-100 dark:bg-red-500/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-500/30';
      case 'on_leave':
      case 'inactive':
        return 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10';
      default:
        return 'bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30';
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'truck':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM21 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1-1V9H9a1 1 0 00-1 1v3a1 1 0 001 1h3a1 1 0 001-1V10a1 1 0 011-1h3a1 1 0 011 1v6a1 1 0 01-1 1h-1" />
          </svg>
        );
      case 'van':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17a2 2 0 11-4 0 2 2 0 014 0zM20 17a2 2 0 11-4 0 2 2 0 014 0zM5 9h14l-2-7H7l-2 7zM5 9v8a1 1 0 001 1h1m12 0h1a1 1 0 001-1V9m-2 0V7" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation — scrollable on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex space-x-1.5 rounded-xl p-1.5 min-w-max sm:min-w-0" style={{ backgroundColor: 'var(--theme-nav)' }}>
          {[
            { id: 'overview', name: t('fleet.fleetOverview', 'Fleet Overview'), icon: <BarChart3 size={18} /> },
            { id: 'vehicles', name: t('fleet.vehicles', 'Vehicles'), icon: <Truck size={18} /> },
            { id: 'drivers', name: t('fleet.drivers', 'Drivers'), icon: <UserCheck size={18} /> },
            { id: 'assignment', name: t('fleet.shipmentAssignment', 'Shipment Assignment'), icon: <Package size={18} /> },
            { id: 'assigned', name: t('fleet.assignedShipments', 'Assigned Shipments'), icon: <CheckCircle size={18} /> },
            { id: 'maintenance', name: t('fleet.maintenance', 'Maintenance'), icon: <Wrench size={18} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="flex items-center space-x-1.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap min-h-[44px]"
              style={activeTab === tab.id
                ? { backgroundColor: 'var(--theme-card)', color: 'var(--theme-accent)', borderBottom: '2px solid var(--theme-accent)', fontWeight: '600' }
                : { color: 'var(--theme-text-muted)', backgroundColor: 'transparent' }
              }
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fleet Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--theme-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('fleet.metrics.totalVehicles', 'Total Vehicles')}</p>
                  <p style={{ fontSize: '36px', fontWeight: '800', color: 'var(--theme-text)' }}>{analytics?.totalVehicles || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0,212,255,0.1)' }}>
                  <Truck className="w-6 h-6" style={{ color: '#00D4FF' }} />
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--theme-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('fleet.metrics.activeVehicles', 'Active Vehicles')}</p>
                  <p style={{ fontSize: '36px', fontWeight: '800', color: 'var(--theme-text)' }}>{analytics?.activeVehicles || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(16,185,129,0.1)' }}>
                  <CheckCircle className="w-6 h-6" style={{ color: '#10B981' }} />
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--theme-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('fleet.metrics.totalDrivers', 'Total Drivers')}</p>
                  <p style={{ fontSize: '36px', fontWeight: '800', color: 'var(--theme-text)' }}>{analytics?.totalDrivers || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0,201,177,0.1)' }}>
                  <Users className="w-6 h-6" style={{ color: '#00C9B1' }} />
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--theme-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('fleet.metrics.utilizationRate', 'Utilization Rate')}</p>
                  <p style={{ fontSize: '36px', fontWeight: '800', color: 'var(--theme-text)' }}>{analytics?.utilizationRate || 0}%</p>
                </div>
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(255,107,53,0.1)' }}>
                  <TrendingUp className="w-6 h-6" style={{ color: '#FF6B35' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="mb-4">
                <h3 className="text-base font-semibold" style={{ color: 'var(--theme-text)' }}>{t('fleet.fleetPerformance', 'Fleet Performance')}</h3>
                <p className="text-sm mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{t('fleet.keyPerformanceIndicators', 'Key performance indicators')}</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span style={{ color: 'var(--theme-text-body)' }}>{t('fleet.averageFuelEfficiency', 'Average Fuel Efficiency')}</span>
                  <span style={{ color: 'var(--theme-text)', fontWeight: '600' }}>{analytics?.avgFuelEfficiency || 0} L/100km</span>
                </div>
                <div className="flex justify-between items-center">
                  <span style={{ color: 'var(--theme-text-body)' }}>{t('fleet.safetyScore', 'Safety Score')}</span>
                  <span style={{ color: 'var(--theme-text)', fontWeight: '600' }}>{analytics?.safetyScore || 0}/100</span>
                </div>
                <div className="flex justify-between items-center">
                  <span style={{ color: 'var(--theme-text-body)' }}>{t('fleet.maintenanceCostMonthly', 'Maintenance Cost (Monthly)')}</span>
                  <span style={{ color: 'var(--theme-text)', fontWeight: '600' }}>${Number(analytics?.totalMaintenanceCost || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px', padding: '24px' }}>
              <div className="mb-4">
                <h3 className="text-base font-semibold" style={{ color: 'var(--theme-text)' }}>{t('fleet.recentMaintenance', 'Recent Maintenance')}</h3>
                <p className="text-sm mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{t('fleet.latestMaintenanceActivities', 'Latest maintenance activities')}</p>
              </div>
              <div className="space-y-3">
                {maintenance.slice(0, 5).map((record: MaintenanceRecord) => {
                  const matchedVehicle = (vehicles as Vehicle[]).find(v => v.id === record.vehicleId);
                  const vehicleLabel = matchedVehicle
                    ? `${matchedVehicle.licensePlate} — ${matchedVehicle.make} ${matchedVehicle.model}`
                    : '—';
                  const statusStyle = record.status === 'completed'
                    ? { backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '20px', padding: '4px 12px', fontSize: '11px', fontWeight: '600' }
                    : record.status === 'scheduled'
                    ? { backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '20px', padding: '4px 12px', fontSize: '11px', fontWeight: '600' }
                    : { backgroundColor: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '20px', padding: '4px 12px', fontSize: '11px', fontWeight: '600' };
                  return (
                  <div key={record.id} className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--theme-accent)' }}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--theme-text)' }}>{record.description || formatLabel(record.type)}</p>
                      <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{vehicleLabel}</p>
                    </div>
                    <span style={statusStyle}>{formatLabel(record.status)}</span>
                  </div>
                );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vehicles Tab */}
      {activeTab === 'vehicles' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Truck className="w-7 h-7 text-green-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Vehicle Management</h2>
            </div>
            <Button onClick={() => setShowVehicleForm(true)} className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          </div>

          {/* Error display */}
          {vehiclesError && (
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-4">
              <p className="text-red-600 dark:text-red-400 font-medium text-sm">Fleet API Error</p>
              <p className="text-red-500 dark:text-red-300 text-xs mt-1">{(vehiclesError as any)?.message || 'Failed to load vehicles'}</p>
            </div>
          )}

          {/* Vehicle Grid */}
          {vehiclesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="rounded-2xl p-5 animate-pulse" style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)' }}>
                  <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-1/2 mb-4" />
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {[1,2,3,4].map(j => <div key={j} className="h-10 bg-gray-100 dark:bg-white/5 rounded-xl" />)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.length === 0 && !vehiclesError && (
              <div className="col-span-3 text-center py-12">
                <Truck className="w-12 h-12 text-gray-200 dark:text-white/10 mx-auto mb-3" />
                <p className="text-gray-400 dark:text-gray-500 font-medium">No vehicles found</p>
                <p className="text-gray-300 dark:text-gray-600 text-sm mt-1">Add your first vehicle to get started</p>
              </div>
            )}
            {(Array.isArray(vehicles) ? vehicles : []).map((vehicle: Vehicle) => (
              <div
                key={vehicle.id}
                onClick={() => setSelectedVehicle(vehicle)}
                className="rounded-2xl p-5 cursor-pointer transition-all"
                style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-border)', borderRadius: '12px' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.border = '1px solid var(--theme-accent)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--theme-glow)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.border = '1px solid var(--theme-border)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--theme-text)' }}>
                      {vehicle.make} {vehicle.model}
                    </p>
                    <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                      {vehicle.licensePlate}{vehicle.year ? ` · ${vehicle.year}` : ''}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full font-semibold" style={
                    vehicle.status === 'active'
                      ? { backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }
                      : vehicle.status === 'maintenance'
                      ? { backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }
                      : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--theme-text-muted)', border: '1px solid var(--theme-border)' }
                  }>
                    {formatLabel(vehicle.status)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { label: 'Type', value: vehicle.type || '—' },
                    { label: 'Capacity', value: vehicle.capacity || '—' },
                    { label: 'Mileage', value: vehicle.mileage ? `${Number(vehicle.mileage).toLocaleString()} km` : '—' },
                    { label: 'Driver', value: vehicle.driverName || 'Unassigned' },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl p-2">
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</p>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white truncate mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>

                {vehicle.currentLocation && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-teal-500 dark:text-teal-400 shrink-0" />
                    {vehicle.currentLocation}
                  </p>
                )}

                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    vehicle.trackingEnabled ? 'bg-teal-400 animate-pulse' : 'bg-gray-300 dark:bg-gray-600'
                  }`} />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {vehicle.trackingEnabled ? 'GPS Active' : 'GPS Disabled'}
                  </span>
                </div>

                <div className="flex flex-col xs:flex-row gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedVehicle(vehicle); }}
                    className="flex-1 min-h-[44px] py-2 text-xs text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-500/30 rounded-xl hover:bg-teal-50 dark:hover:bg-teal-500/10 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setActiveTab('maintenance'); }}
                    className="flex-1 min-h-[44px] py-2 text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                  >
                    Maintenance
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* Add Vehicle Form */}
          {showVehicleForm && (
            <Card>
              <CardHeader>
                <CardTitle>Add New Vehicle</CardTitle>
                <CardDescription>Register a new vehicle to the fleet</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => { e.preventDefault(); createVehicleMutation.mutate(vehicleForm); }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="licensePlate">License Plate *</Label>
                    <Input id="licensePlate" value={vehicleForm.licensePlate} onChange={(e) => setVehicleForm({...vehicleForm, licensePlate: e.target.value})} placeholder="e.g., FM-TRK-009" required />
                  </div>
                  <div>
                    <Label htmlFor="make">Make *</Label>
                    <Input id="make" value={vehicleForm.make} onChange={(e) => setVehicleForm({...vehicleForm, make: e.target.value})} placeholder="e.g., Volvo" required />
                  </div>
                  <div>
                    <Label htmlFor="model">Model *</Label>
                    <Input id="model" value={vehicleForm.model} onChange={(e) => setVehicleForm({...vehicleForm, model: e.target.value})} placeholder="e.g., FH16" required />
                  </div>
                  <div>
                    <Label htmlFor="year">Year</Label>
                    <Input id="year" type="number" value={vehicleForm.year} onChange={(e) => setVehicleForm({...vehicleForm, year: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <Label htmlFor="type">Vehicle Type</Label>
                    <select id="type" value={vehicleForm.type} onChange={(e) => setVehicleForm({...vehicleForm, type: e.target.value})} className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-background px-3 py-2 text-sm dark:bg-gray-800 dark:text-white">
                      <option value="truck">Truck</option>
                      <option value="van">Van</option>
                      <option value="trailer">Trailer</option>
                      <option value="container">Container</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input id="capacity" value={vehicleForm.capacity} onChange={(e) => setVehicleForm({...vehicleForm, capacity: e.target.value})} placeholder="e.g., 20 tons" />
                  </div>
                  <div>
                    <Label htmlFor="driverName">Driver Name</Label>
                    <Input id="driverName" value={vehicleForm.driverName} onChange={(e) => setVehicleForm({...vehicleForm, driverName: e.target.value})} placeholder="e.g., Klaus Hoffmann" />
                  </div>
                  <div>
                    <Label htmlFor="mileage">Current Mileage (km)</Label>
                    <Input id="mileage" type="number" value={vehicleForm.mileage} onChange={(e) => setVehicleForm({...vehicleForm, mileage: parseInt(e.target.value) || 0})} />
                  </div>
                  <div>
                    <Label htmlFor="currentLocation">Current Location</Label>
                    <Input id="currentLocation" value={vehicleForm.currentLocation} onChange={(e) => setVehicleForm({...vehicleForm, currentLocation: e.target.value})} placeholder="e.g., Hamburg, Germany" />
                  </div>
                  <div>
                    <Label htmlFor="vin">VIN</Label>
                    <Input id="vin" value={vehicleForm.vin} onChange={(e) => setVehicleForm({...vehicleForm, vin: e.target.value})} placeholder="Vehicle Identification Number" />
                  </div>
                  <div className="md:col-span-2 flex justify-end space-x-3">
                    <Button type="button" variant="outline" onClick={() => setShowVehicleForm(false)}>Cancel</Button>
                    <Button type="submit" disabled={createVehicleMutation.isPending}>
                      {createVehicleMutation.isPending ? 'Adding...' : 'Add Vehicle'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Drivers Tab */}
      {activeTab === 'drivers' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <UserCheck className="w-7 h-7 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Driver Management</h2>
            </div>
            <Button onClick={() => setShowDriverForm(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Driver
            </Button>
          </div>

          {/* Driver Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drivers.map((driver: Driver) => (
              <Card key={driver.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedDriver(driver)}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">
                          {driver.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{driver.name}</h3>
                        <p className="text-sm text-gray-500">{driver.licenseClass} License</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(driver.status)}>
                      {formatLabel(driver.status)}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>License #:</span>
                      <span>{driver.licenseNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Miles:</span>
                      <span>{Number(driver.totalMiles || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Safety Score:</span>
                      <span>{driver.safetyScore}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Performance:</span>
                      <span>{driver.performanceRating}/5 ⭐</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add Driver Form */}
          {showDriverForm && (
            <Card>
              <CardHeader>
                <CardTitle>Add New Driver</CardTitle>
                <CardDescription>Register a new driver to the fleet</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  createDriverMutation.mutate(driverForm);
                }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="driverName">Full Name</Label>
                    <Input
                      id="driverName"
                      value={driverForm.name}
                      onChange={(e) => setDriverForm({...driverForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="driverEmail">Email</Label>
                    <Input
                      id="driverEmail"
                      type="email"
                      value={driverForm.email}
                      onChange={(e) => setDriverForm({...driverForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="driverPhone">Phone</Label>
                    <Input
                      id="driverPhone"
                      value={driverForm.phone}
                      onChange={(e) => setDriverForm({...driverForm, phone: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="licenseNumber">License Number</Label>
                    <Input
                      id="licenseNumber"
                      value={driverForm.licenseNumber}
                      onChange={(e) => setDriverForm({...driverForm, licenseNumber: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="licenseClass">License Class</Label>
                    <Input
                      id="licenseClass"
                      value={driverForm.licenseClass}
                      onChange={(e) => setDriverForm({...driverForm, licenseClass: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="licenseExpiry">License Expiry</Label>
                    <Input
                      id="licenseExpiry"
                      type="date"
                      value={driverForm.licenseExpiry}
                      onChange={(e) => setDriverForm({...driverForm, licenseExpiry: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={driverForm.dateOfBirth}
                      onChange={(e) => setDriverForm({...driverForm, dateOfBirth: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      value={driverForm.emergencyContact}
                      onChange={(e) => setDriverForm({...driverForm, emergencyContact: e.target.value})}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="driverAddress">Address</Label>
                    <AddressAutocomplete
                      value={driverForm.address}
                      onChange={(address) => setDriverForm({...driverForm, address})}
                      placeholder="Enter driver address worldwide"
                      className="w-full"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2 flex justify-end space-x-3">
                    <Button type="button" variant="outline" onClick={() => setShowDriverForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createDriverMutation.isPending}>
                      {createDriverMutation.isPending ? 'Adding...' : 'Add Driver'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Wrench className="w-7 h-7 text-red-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Maintenance Management</h2>
            </div>
            <Button onClick={() => setShowMaintenanceForm(true)} className="bg-red-600 hover:bg-red-700">
              <Plus className="w-4 h-4 mr-2" />
              Schedule Maintenance
            </Button>
          </div>

          {/* Maintenance Records */}
          <div className="space-y-4">
            {maintenance.map((record: MaintenanceRecord) => (
              <Card key={record.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        🔧
                      </div>
                      <div>
                        <h3 className="font-semibold">{record.description}</h3>
                        <p className="text-sm text-gray-500">Vehicle ID: {record.vehicleId} • {formatLabel(record.type)}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(record.status)}>
                      {formatLabel(record.status)}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Performed By:</span>
                      <p className="font-medium">{record.performedBy}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Date:</span>
                      <p className="font-medium">{new Date(record.performedDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Cost:</span>
                      <p className="font-medium">${Number(record.cost || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Labor Hours:</span>
                      <p className="font-medium">{record.laborHours}h</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Enhanced Schedule Maintenance Form */}
          {showMaintenanceForm && (
            <Card className="border-2 border-blue-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Wrench className="w-5 h-5 text-blue-600" />
                  Schedule Maintenance
                </CardTitle>
                <CardDescription>Select a vehicle and maintenance task to schedule</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  createMaintenanceMutation.mutate(maintenanceForm);
                }} className="space-y-6">
                  
                  {/* Vehicle & Task Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maintenanceVehicleId" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-green-600" />
                          Select Vehicle
                        </div>
                      </Label>
                      <select
                        id="maintenanceVehicleId"
                        value={maintenanceForm.vehicleId}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, vehicleId: parseInt(e.target.value)})}
                        className="flex h-12 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white px-4 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/30"
                        required
                      >
                        <option value={0}>Choose a vehicle...</option>
                        {vehicles.map((vehicle: Vehicle) => (
                          <option key={vehicle.id} value={vehicle.id}>
                            {vehicle.licensePlate} - {vehicle.make} {vehicle.model} ({vehicle.status})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <Label htmlFor="maintenanceTask" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Settings className="w-4 h-4 text-orange-600" />
                          Maintenance Task
                        </div>
                      </Label>
                      <select
                        id="maintenanceTask"
                        value={maintenanceForm.description}
                        onChange={(e) => handleMaintenanceTaskChange(e.target.value)}
                        className="flex h-12 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white px-4 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/30"
                        required
                      >
                        <option value="">Choose maintenance task...</option>
                        {maintenanceTasks.map((task) => (
                          <option key={task.value} value={task.value}>
                            {task.value} {task.value !== 'Custom Task' ? `($${task.cost} - ${task.hours}h)` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Custom Description (if Custom Task is selected) */}
                  {maintenanceForm.description === '' && (
                    <div>
                      <Label htmlFor="customDescription" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Plus className="w-4 h-4 text-purple-600" />
                          Custom Task Description
                        </div>
                      </Label>
                      <Textarea
                        id="customDescription"
                        placeholder="Describe the custom maintenance task..."
                        value={maintenanceForm.description}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, description: e.target.value})}
                        className="mt-1"
                        required
                      />
                    </div>
                  )}

                  {/* Date & Personnel */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="performedDate" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          Maintenance Date
                        </div>
                      </Label>
                      <Input
                        id="performedDate"
                        type="date"
                        value={maintenanceForm.performedDate}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, performedDate: e.target.value})}
                        className="h-12"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="performedBy" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-indigo-600" />
                          Performed By
                        </div>
                      </Label>
                      <Input
                        id="performedBy"
                        placeholder="Mechanic name or service center"
                        value={maintenanceForm.performedBy}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, performedBy: e.target.value})}
                        className="h-12"
                        required
                      />
                    </div>
                  </div>

                  {/* Type & Cost */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="maintenanceType" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-emerald-600" />
                          Maintenance Type
                        </div>
                      </Label>
                      <select
                        id="maintenanceType"
                        value={maintenanceForm.type}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, type: e.target.value as MaintenanceRecord['type']})}
                        className="flex h-12 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white px-4 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/30"
                      >
                        <option value="routine">Routine Maintenance</option>
                        <option value="repair">Repair Work</option>
                        <option value="inspection">Safety Inspection</option>
                        <option value="emergency">Emergency Repair</option>
                      </select>
                    </div>
                    
                    <div>
                      <Label htmlFor="maintenanceCost" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-green-600" />
                          Estimated Cost ($)
                        </div>
                      </Label>
                      <Input
                        id="maintenanceCost"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={maintenanceForm.cost}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, cost: parseFloat(e.target.value) || 0})}
                        className="h-12"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="laborHours" className="text-sm font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-600" />
                          Labor Hours
                        </div>
                      </Label>
                      <Input
                        id="laborHours"
                        type="number"
                        step="0.5"
                        placeholder="0.0"
                        value={maintenanceForm.laborHours}
                        onChange={(e) => setMaintenanceForm({...maintenanceForm, laborHours: parseFloat(e.target.value) || 0})}
                        className="h-12"
                        required
                      />
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => {
                      setShowMaintenanceForm(false);
                      setMaintenanceForm({
                        vehicleId: 0,
                        type: 'routine',
                        description: '',
                        cost: 0,
                        performedBy: '',
                        performedDate: '',
                        nextServiceDate: '',
                        partsReplaced: '',
                        laborHours: 0
                      });
                    }}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createMaintenanceMutation.isPending}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {createMaintenanceMutation.isPending ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                          Creating...
                        </div>
                      ) : (
                        'Schedule Maintenance'
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* DISABLED: GPS Tracking features temporarily unavailable */}
      {/* {activeTab === 'tracking' && (
        <FleetMapTracking />
      )} */}

      {/* Fleet Assignment Tab */}
      {activeTab === 'assignment' && (
        <div className="space-y-6">
          <FleetAssignmentCard />
        </div>
      )}

      {/* Assigned Shipments Tab */}
      {activeTab === 'assigned' && (
        <AssignedShipmentsView />
      )}

      {/* Vehicle Details Modal */}
      <Dialog open={!!selectedVehicle} onOpenChange={(open) => { if (!open) setSelectedVehicle(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              {selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model}` : ''}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Vehicle details including plate number, assigned driver, location, mileage, and maintenance history.
            </DialogDescription>
          </DialogHeader>
          {selectedVehicle && (
            <div className="space-y-5 pt-2">
              {/* Status & GPS row */}
              <div className="flex items-center gap-3 flex-wrap">
                <Badge className={getStatusColor(selectedVehicle.status)}>
                  {formatLabel(selectedVehicle.status)}
                </Badge>
                {selectedVehicle.trackingEnabled ? (
                  <span className="flex items-center gap-1.5 text-xs text-teal-600 dark:text-teal-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                    GPS Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-gray-400" />
                    GPS Inactive
                  </span>
                )}
              </div>

              {/* Core Details grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'License Plate', value: selectedVehicle.licensePlate },
                  { label: 'Year', value: selectedVehicle.year || '—' },
                  { label: 'Make / Model', value: `${selectedVehicle.make || '—'} ${selectedVehicle.model || ''}`.trim() },
                  { label: 'Type', value: selectedVehicle.type ? selectedVehicle.type.charAt(0).toUpperCase() + selectedVehicle.type.slice(1) : '—' },
                  { label: 'Capacity', value: selectedVehicle.capacity || '—' },
                  { label: 'Mileage', value: selectedVehicle.mileage ? `${Number(selectedVehicle.mileage).toLocaleString()} km` : '—' },
                  { label: 'Assigned Driver', value: selectedVehicle.driverName || '—' },
                  { label: 'Current Location', value: selectedVehicle.currentLocation || '—' },
                  { label: 'VIN', value: selectedVehicle.vin || '—' },
                  { label: 'Insurance Expiry', value: selectedVehicle.insuranceExpiry ? new Date(selectedVehicle.insuranceExpiry).toLocaleDateString() : '—' },
                  { label: 'Last Maintenance', value: selectedVehicle.lastMaintenanceDate ? new Date(selectedVehicle.lastMaintenanceDate).toLocaleDateString() : '—' },
                  { label: 'Next Maintenance', value: selectedVehicle.nextMaintenanceDate ? new Date(selectedVehicle.nextMaintenanceDate).toLocaleDateString() : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{String(value)}</p>
                  </div>
                ))}
              </div>

              {/* Recent Maintenance */}
              <div>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recent Maintenance</p>
                {(maintenance as MaintenanceRecord[])
                  .filter(r => r.vehicleId === selectedVehicle.id)
                  .slice(0, 3)
                  .length === 0 ? (
                  <p className="text-sm text-gray-400 dark:text-gray-500 italic">No maintenance records found.</p>
                ) : (
                  <div className="space-y-2">
                    {(maintenance as MaintenanceRecord[])
                      .filter(r => r.vehicleId === selectedVehicle.id)
                      .slice(0, 3)
                      .map(r => (
                        <div key={r.id} className="flex items-center justify-between bg-gray-50 dark:bg-white/5 rounded-xl px-3 py-2">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{r.description || r.type}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{r.performedDate ? new Date(r.performedDate).toLocaleDateString() : '—'} • ${Number(r.cost || 0).toLocaleString()}</p>
                          </div>
                          <Badge className={`${getStatusColor(r.status)} text-xs`}>{formatLabel(r.status)}</Badge>
                        </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button variant="outline" onClick={() => setSelectedVehicle(null)}
                  className="border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}

// Assigned Shipments View Component
function AssignedShipmentsView() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch assigned shipments
  const { data: assignedShipments = [], isLoading: assignedLoading } = useQuery({
    queryKey: ['/api/fleet/assigned-shipments'],
    queryFn: () => apiRequest('GET', '/api/fleet/assigned-shipments'),
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-7 h-7 text-emerald-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Assigned Shipments</h2>
            <p className="text-gray-600 dark:text-gray-400">View all shipments assigned to vehicles</p>
          </div>
        </div>
        <Badge variant="outline" className="text-lg px-3 py-1">
          {assignedShipments.length} Assigned
        </Badge>
      </div>

      {assignedLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading assigned shipments...</p>
        </div>
      ) : assignedShipments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Assigned Shipments</h3>
            <p className="text-gray-600 dark:text-gray-400">
              No shipments have been assigned to vehicles yet. Use the Shipment Assignment tab to assign shipments.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {assignedShipments.map((shipment: any) => (
            <Card key={shipment.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Package className="w-6 h-6 text-blue-600" />
                    <div>
                      <CardTitle className="text-lg">{shipment.trackingNumber}</CardTitle>
                      <CardDescription className="text-sm">
                        {shipment.origin} → {shipment.destination}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getPriorityColor(shipment.priority)}>
                      {shipment.priority}
                    </Badge>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {shipment.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Shipment Details */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <Package className="w-4 h-4 text-blue-600" />
                      Shipment Details
                    </h4>
                    <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <p><span className="font-medium text-gray-900 dark:text-white">Customer:</span> {shipment.customerName}</p>
                      <p><span className="font-medium text-gray-900 dark:text-white">Weight:</span> {shipment.weight} kg</p>
                      <p><span className="font-medium text-gray-900 dark:text-white">Created:</span> {formatDate(shipment.createdAt)}</p>
                      {shipment.estimatedDelivery && (
                        <p><span className="font-medium text-gray-900 dark:text-white">Est. Delivery:</span> {formatDate(shipment.estimatedDelivery)}</p>
                      )}
                    </div>
                  </div>

                  {/* Vehicle Details */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <Truck className="w-4 h-4 text-green-600" />
                      Assigned Vehicle
                    </h4>
                    {shipment.assignedVehicle ? (
                      <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-green-600" />
                          <span className="font-medium text-gray-900 dark:text-white">{shipment.assignedVehicle.licensePlate}</span>
                        </div>
                        <p><span className="font-medium text-gray-900 dark:text-white">Vehicle:</span> {shipment.assignedVehicle.make} {shipment.assignedVehicle.model}</p>
                        <p><span className="font-medium text-gray-900 dark:text-white">Location:</span> {shipment.assignedVehicle.currentLocation}</p>
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Vehicle details not available</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}