import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  Truck,
  MapPin,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Package,
  Users,
  BarChart3,
  Gauge,
  Route,
  TrendingUp
} from 'lucide-react';

interface Vehicle {
  id: number;
  vehicleId: string;
  licensePlate: string;
  make: string;
  model: string;
  type: string;
  capacity: number;
  status: 'available' | 'assigned' | 'maintenance' | 'inactive';
  currentLocation?: string;
  driverName?: string;
  fuelLevel?: number;
  mileage?: number;
}

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  weight: number;
  status: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedDelivery: string;
  assignedVehicleId?: number;
}

interface FleetMetrics {
  totalVehicles: number;
  activeVehicles: number;
  assignedShipments: number;
  routeEfficiency: number;
  utilizationRate: number;
  onTimeDeliveryRate: number;
  avgDeliveryTime: number;
  totalDistance: number;
}

const FleetAssignmentCard: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [showAssignmentDialog, setShowAssignmentDialog] = useState(false);

  // Fetch all vehicles and filter for available ones
  const { data: allVehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ['/api/fleet/vehicles'],
    queryFn: () => apiRequest('GET', '/api/fleet/vehicles'),
  });

  // Filter vehicles to show available and active ones for assignment
  const vehicles = (allVehicles as Vehicle[]).filter((vehicle: Vehicle) =>
    vehicle.status === 'available' || vehicle.status === 'active'
  );

  // Fetch unassigned shipments
  const { data: unassignedShipments = [], isLoading: shipmentsLoading } = useQuery({
    queryKey: ['/api/fleet/unassigned-shipments'],
    queryFn: () => apiRequest('GET', '/api/fleet/unassigned-shipments'),
  });

  // Fetch fleet metrics (with fallback data)
  const { data: fleetMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/fleet/metrics'],
    queryFn: () => apiRequest('GET', '/api/fleet/metrics'),
    placeholderData: {
      totalVehicles: 5,
      activeVehicles: 3,
      assignedShipments: 0,
      routeEfficiency: 87,
      utilizationRate: 60,
      onTimeDeliveryRate: 92,
      avgDeliveryTime: 2.5,
      totalDistance: 15420
    }
  });

  // Assignment mutation
  const assignShipmentMutation = useMutation({
    mutationFn: ({ shipmentId, vehicleId }: { shipmentId: number; vehicleId: string }) =>
      apiRequest('POST', '/api/fleet/assign', { shipmentId, vehicleId }),
    onSuccess: () => {
      toast({
        title: t('fleet.assignment.success'),
        description: t('fleet.assignment.successDesc'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/unassigned-shipments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/metrics'] });
      setShowAssignmentDialog(false);
      setSelectedShipment(null);
      setSelectedVehicle('');
    },
    onError: () => {
      toast({
        title: t('fleet.assignment.error'),
        description: t('fleet.assignment.errorDesc'),
        variant: 'destructive',
      });
    }
  });

  const handleAssignShipment = () => {
    if (selectedShipment && selectedVehicle) {
      assignShipmentMutation.mutate({
        shipmentId: selectedShipment.id,
        vehicleId: selectedVehicle
      });
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'truck':
        return <Truck className="w-5 h-5" />;
      case 'van':
        return <Package className="w-5 h-5" />;
      default:
        return <Truck className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500';
      case 'assigned':
        return 'bg-blue-500';
      case 'maintenance':
        return 'bg-yellow-500';
      case 'inactive':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'destructive';
      case 'high':
        return 'secondary';
      case 'medium':
        return 'outline';
      case 'low':
        return 'outline';
      default:
        return 'outline';
    }
  };

  // vehicles is already filtered for available vehicles above

  return (
    <div className="space-y-6">
      {/* Fleet Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {t('fleet.metrics.activeVehicles')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {fleetMetrics?.activeVehicles || 0}/{fleetMetrics?.totalVehicles || 0}
                </p>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Truck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <Progress 
              value={(fleetMetrics?.activeVehicles || 0) / Math.max(fleetMetrics?.totalVehicles || 1, 1) * 100} 
              className="mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {t('fleet.metrics.routeEfficiency')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {fleetMetrics?.routeEfficiency || 0}%
                </p>
              </div>
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Route className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <Progress value={fleetMetrics?.routeEfficiency || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {t('fleet.metrics.utilizationRate')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {fleetMetrics?.utilizationRate || 0}%
                </p>
              </div>
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Gauge className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <Progress value={fleetMetrics?.utilizationRate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {t('fleet.metrics.onTimeDelivery')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {fleetMetrics?.onTimeDeliveryRate || 0}%
                </p>
              </div>
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <Progress value={fleetMetrics?.onTimeDeliveryRate || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Fleet Assignment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Vehicles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5" />
              {t('fleet.availableVehicles')} ({vehicles.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {vehiclesLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                </div>
              ) : vehicles.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Truck className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>{t('fleet.noAvailableVehicles')}</p>
                </div>
              ) : (
                vehicles.map((vehicle: Vehicle) => (
                  <div key={vehicle.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getVehicleIcon(vehicle.type)}
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(vehicle.status)}`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {vehicle.licensePlate}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {vehicle.make} {vehicle.model} • {vehicle.capacity}kg
                        </p>
                        {vehicle.currentLocation && (
                          <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {vehicle.currentLocation}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline">{t(`fleet.status.${vehicle.status}`)}</Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Unassigned Shipments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              {t('fleet.unassignedShipments')} ({unassignedShipments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {shipmentsLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                </div>
              ) : unassignedShipments.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>{t('fleet.noUnassignedShipments')}</p>
                </div>
              ) : (
                unassignedShipments.map((shipment: Shipment) => (
                  <div key={shipment.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {shipment.trackingNumber}
                        </p>
                        <Badge variant={getPriorityColor(shipment.priority)}>
                          {t(`fleet.priority.${shipment.priority}`)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {shipment.origin} → {shipment.destination}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        {shipment.weight}kg • {shipment.estimatedDelivery}
                      </p>
                    </div>
                    <Dialog open={showAssignmentDialog && selectedShipment?.id === shipment.id} onOpenChange={(open) => {
                      if (!open) {
                        setShowAssignmentDialog(false);
                        setSelectedShipment(null);
                        setSelectedVehicle('');
                      }
                    }}>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedShipment(shipment);
                            setShowAssignmentDialog(true);
                          }}
                          disabled={vehicles.length === 0}
                          className="bg-orange-600 hover:bg-orange-700 text-white"
                        >
                          {t('fleet.assign')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{t('fleet.assignShipment')}</DialogTitle>
                          <DialogDescription className="sr-only">
                            Select a vehicle to assign to this shipment.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          {selectedShipment && (
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium">{selectedShipment.trackingNumber}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {selectedShipment.origin} → {selectedShipment.destination}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {t('fleet.weight')}: {selectedShipment.weight}kg
                              </p>
                            </div>
                          )}
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                              {t('fleet.selectVehicle')}
                            </label>
                            <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                              <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                                <SelectValue placeholder={t('fleet.selectVehiclePlaceholder')} />
                              </SelectTrigger>
                              <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                                {vehicles.map((vehicle: Vehicle) => (
                                  <SelectItem key={vehicle.id} value={vehicle.licensePlate} className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                                    {vehicle.licensePlate} - {vehicle.make} {vehicle.model} ({vehicle.capacity}kg)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex gap-3">
                            <Button
                              onClick={handleAssignShipment}
                              disabled={!selectedVehicle || assignShipmentMutation.isPending}
                              className="flex-1"
                            >
                              {assignShipmentMutation.isPending ? (
                                <div className="flex items-center gap-2">
                                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                                  {t('fleet.assigning')}
                                </div>
                              ) : (
                                t('fleet.confirmAssignment')
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowAssignmentDialog(false);
                                setSelectedShipment(null);
                                setSelectedVehicle('');
                              }}
                            >
                              {t('common.cancel')}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FleetAssignmentCard;