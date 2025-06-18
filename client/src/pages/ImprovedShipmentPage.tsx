import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { ShipmentMap } from '@/components/ui/shipment-map';
import { 
  MapPin, 
  Truck, 
  Clock, 
  Package, 
  Plus, 
  Search, 
  DollarSign,
  Calendar,
  User,
  Phone,
  Mail,
  Weight,
  Ruler,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  shipmentType: string;
  weight: number;
  dimensions: string;
  estimatedDelivery: string;
  cost: number;
  customerName: string;
  contactPhone?: string;
  contactEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export default function ImprovedShipmentPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('track');
  const [trackingNumber, setTrackingNumber] = useState('FM-2024-001');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Form state for creating new shipments
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    weight: '',
    dimensions: '',
    shipmentType: '',
    customerName: '',
    contactPhone: '',
    contactEmail: ''
  });

  // Fetch all shipments
  const { data: shipmentsData, isLoading } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments');
      if (!response.ok) throw new Error('Failed to fetch shipments');
      return response.json();
    }
  });

  const shipments = shipmentsData?.shipments || [];
  const selectedShipment = shipments.find((s: Shipment) => s.trackingNumber === trackingNumber);

  // Create shipment mutation
  const createShipmentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/shipments', data);
    },
    onSuccess: (response: any) => {
      const shipment = response.shipment || response;
      toast({
        title: "Shipment Created Successfully",
        description: `Tracking number: ${shipment.trackingNumber}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      setFormData({
        origin: '',
        destination: '',
        weight: '',
        dimensions: '',
        shipmentType: '',
        customerName: '',
        contactPhone: '',
        contactEmail: ''
      });
      setShowCreateForm(false);
      setTrackingNumber(shipment.trackingNumber);
      setActiveTab('track');
    },
    onError: (error: any) => {
      toast({
        title: "Error Creating Shipment",
        description: error.message || "Failed to create shipment",
        variant: "destructive"
      });
    }
  });

  const handleCreateShipment = () => {
    if (!formData.origin || !formData.destination || !formData.weight || !formData.shipmentType) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    createShipmentMutation.mutate(formData);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-500';
      case 'in_transit':
      case 'in transit':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4" />;
      case 'in_transit':
      case 'in transit':
        return <Truck className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'cancelled':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shipment Management</h1>
          <p className="text-gray-600 mt-2">Track shipments and create new bookings with ease</p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Quick Ship
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-0">
          <TabsTrigger value="track" className="text-sm">Track Shipment</TabsTrigger>
          <TabsTrigger value="browse" className="text-sm">Browse All</TabsTrigger>
          <TabsTrigger value="analytics" className="text-sm">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="track" className="space-y-6">
          {/* Tracking Search */}
          <GlassCard>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Search className="h-5 w-5 text-neon-primary" />
                Track Your Shipment
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Enter your tracking number to get real-time updates
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter tracking number (e.g., FM-2024-001)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="text-base sm:text-lg w-full"
                />
              </div>
              <GradientButton className="px-6 sm:px-8 w-full sm:w-auto">
                <Search className="h-4 w-4 mr-2" />
                Track
              </GradientButton>
            </div>
          </GlassCard>

          {/* Shipment Details */}
          {selectedShipment && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Info */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        {selectedShipment.trackingNumber}
                      </CardTitle>
                      <Badge 
                        className={`${getStatusColor(selectedShipment.status)} text-white flex items-center gap-1`}
                      >
                        {getStatusIcon(selectedShipment.status)}
                        {selectedShipment.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Route */}
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <MapPin className="h-5 w-5 mx-auto text-green-600" />
                            <p className="text-sm font-medium mt-1">Origin</p>
                            <p className="text-xs text-gray-600">{selectedShipment.origin}</p>
                          </div>
                          <ArrowRight className="h-5 w-5 text-gray-400" />
                          <div className="text-center">
                            <MapPin className="h-5 w-5 mx-auto text-red-600" />
                            <p className="text-sm font-medium mt-1">Destination</p>
                            <p className="text-xs text-gray-600">{selectedShipment.destination}</p>
                          </div>
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <Weight className="h-5 w-5 mx-auto text-blue-600 mb-1" />
                          <p className="text-sm font-medium">Weight</p>
                          <p className="text-lg font-bold text-blue-600">{selectedShipment.weight} kg</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <Ruler className="h-5 w-5 mx-auto text-purple-600 mb-1" />
                          <p className="text-sm font-medium">Dimensions</p>
                          <p className="text-sm font-bold text-purple-600">{selectedShipment.dimensions}</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <DollarSign className="h-5 w-5 mx-auto text-green-600 mb-1" />
                          <p className="text-sm font-medium">Cost</p>
                          <p className="text-lg font-bold text-green-600">{formatCurrency(selectedShipment.cost)}</p>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <Calendar className="h-5 w-5 mx-auto text-orange-600 mb-1" />
                          <p className="text-sm font-medium">Est. Delivery</p>
                          <p className="text-sm font-bold text-orange-600">{selectedShipment.estimatedDelivery}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Customer Info */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Customer Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{selectedShipment.customerName}</span>
                    </div>
                    {selectedShipment.contactPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{selectedShipment.contactPhone}</span>
                      </div>
                    )}
                    {selectedShipment.contactEmail && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{selectedShipment.contactEmail}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                {/* Interactive Map */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Live Route Tracking
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-6">
                      <div className="flex items-center justify-center mb-4">
                        <div className="relative">
                          <MapPin className="h-16 w-16 text-blue-500" />
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2 text-center">
                        Real-time Route Visualization
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 text-center">
                        Track shipment progress from {selectedShipment.origin} to {selectedShipment.destination}
                      </p>
                      
                      {/* Route Progress Visualization */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="font-medium">Origin</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span className="font-medium">Destination</span>
                          </div>
                        </div>
                        
                        {/* Dynamic Progress Bar */}
                        <div className="relative">
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div 
                              className="bg-gradient-to-r from-green-500 via-yellow-500 to-blue-500 h-3 rounded-full transition-all duration-1000 relative"
                              style={{ 
                                width: selectedShipment.status === 'delivered' ? '100%' :
                                       selectedShipment.status === 'in_transit' ? '65%' :
                                       selectedShipment.status === 'pending' ? '15%' : '5%'
                              }}
                            >
                              <div className="absolute right-0 top-0 w-3 h-3 bg-white border-2 border-blue-500 rounded-full transform translate-x-1/2"></div>
                            </div>
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>{selectedShipment.origin}</span>
                            <span>{selectedShipment.destination}</span>
                          </div>
                        </div>
                        
                        {/* Status Information */}
                        <div className="flex items-center justify-center gap-4 p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <div className="text-center">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Status</p>
                            <p className="text-lg font-bold capitalize text-gray-900 dark:text-white">
                              {selectedShipment.status.replace('_', ' ')}
                            </p>
                          </div>
                          <div className="w-px h-8 bg-gray-200 dark:bg-gray-600"></div>
                          <div className="text-center">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Progress</p>
                            <p className="text-lg font-bold text-blue-600">
                              {selectedShipment.status === 'delivered' ? '100' :
                               selectedShipment.status === 'in_transit' ? '65' :
                               selectedShipment.status === 'pending' ? '15' : '5'}%
                            </p>
                          </div>
                        </div>
                        
                        {/* Current Location for In-Transit Shipments */}
                        {selectedShipment.status === 'in_transit' && (
                          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="relative">
                                <Truck className="h-5 w-5 text-blue-600" />
                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                              </div>
                              <div>
                                <p className="font-medium text-blue-700 dark:text-blue-300">Currently In Transit</p>
                                <p className="text-sm text-blue-600 dark:text-blue-400">Near Kansas City, MO</p>
                              </div>
                            </div>
                            <div className="text-xs text-blue-600 dark:text-blue-400">
                              Last GPS update: {new Date().toLocaleTimeString()} • Speed: 65 mph
                            </div>
                          </div>
                        )}
                        
                        {/* Delivery Confirmation for Delivered Shipments */}
                        {selectedShipment.status === 'delivered' && (
                          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                            <div className="flex items-center gap-3">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <div>
                                <p className="font-medium text-green-700 dark:text-green-300">Successfully Delivered</p>
                                <p className="text-sm text-green-600 dark:text-green-400">
                                  Delivered on {new Date(selectedShipment.estimatedDelivery).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="browse" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>All Shipments</CardTitle>
              <CardDescription>
                Browse and manage all shipments in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {shipments.map((shipment: Shipment) => (
                    <div 
                      key={shipment.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        setTrackingNumber(shipment.trackingNumber);
                        setActiveTab('track');
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <Badge className={`${getStatusColor(shipment.status)} text-white`}>
                          {shipment.status}
                        </Badge>
                        <div>
                          <p className="font-medium">{shipment.trackingNumber}</p>
                          <p className="text-sm text-gray-600">
                            {shipment.origin} → {shipment.destination}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(shipment.cost)}</p>
                        <p className="text-sm text-gray-600">{shipment.customerName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Shipment Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-6 bg-blue-50 rounded-lg">
                  <Package className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                  <p className="text-2xl font-bold text-blue-600">{shipments.length}</p>
                  <p className="text-sm text-gray-600">Total Shipments</p>
                </div>
                <div className="text-center p-6 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 mx-auto text-green-600 mb-2" />
                  <p className="text-2xl font-bold text-green-600">
                    {shipments.filter((s: Shipment) => s.status === 'delivered').length}
                  </p>
                  <p className="text-sm text-gray-600">Delivered</p>
                </div>
                <div className="text-center p-6 bg-yellow-50 rounded-lg">
                  <Truck className="h-8 w-8 mx-auto text-yellow-600 mb-2" />
                  <p className="text-2xl font-bold text-yellow-600">
                    {shipments.filter((s: Shipment) => s.status === 'in_transit').length}
                  </p>
                  <p className="text-sm text-gray-600">In Transit</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Ship Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Quick Ship - Create New Shipment
              </CardTitle>
              <CardDescription>
                Fill in the details below to create a new shipment booking
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AddressAutocomplete
                  id="origin"
                  label="Origin"
                  placeholder="e.g., New York, NY"
                  value={formData.origin}
                  onChange={(value) => setFormData({ ...formData, origin: value })}
                  required
                />
                <AddressAutocomplete
                  id="destination"
                  label="Destination"
                  placeholder="e.g., Los Angeles, CA"
                  value={formData.destination}
                  onChange={(value) => setFormData({ ...formData, destination: value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg) *</Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="25.5"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="dimensions">Dimensions</Label>
                  <Input
                    id="dimensions"
                    placeholder="12x12x8"
                    value={formData.dimensions}
                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shipmentType">Service Type *</Label>
                  <Select value={formData.shipmentType} onValueChange={(value) => setFormData({ ...formData, shipmentType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard (5-7 days)</SelectItem>
                      <SelectItem value="express">Express (2-3 days)</SelectItem>
                      <SelectItem value="overnight">Overnight (1 day)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    placeholder="John Smith"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Phone</Label>
                  <Input
                    id="contactPhone"
                    placeholder="+1-555-0123"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="contactEmail">Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  onClick={handleCreateShipment}
                  disabled={createShipmentMutation.isPending}
                  className="flex-1"
                >
                  {createShipmentMutation.isPending ? 'Creating...' : 'Create Shipment'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}