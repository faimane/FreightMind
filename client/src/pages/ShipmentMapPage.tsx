import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  ArrowRight,
  Filter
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

export default function ShipmentMapPage() {
  const [activeTab, setActiveTab] = useState("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all_statuses");
  const [typeFilter, setTypeFilter] = useState("all_types");
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  // Filter shipments based on search and filters
  const filteredShipments = shipments.filter((shipment: Shipment) => {
    const matchesSearch = searchTerm === "" || 
      shipment.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.destination.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all_statuses" || shipment.status === statusFilter;
    const matchesType = typeFilter === "all_types" || shipment.shipmentType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Create shipment mutation
  const createShipmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/shipments', data);
      if (!response.ok) throw new Error('Failed to create shipment');
      return response.json();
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
    },
    onError: (error: any) => {
      let description = "Failed to create shipment";
      
      // Handle authentication errors specifically
      if (error.message && error.message.includes('Authentication required')) {
        description = "Please log in to create shipments. Click the user icon in the top right to sign in.";
      } else if (error.message) {
        description = error.message;
      }

      toast({
        title: "Error Creating Shipment",
        description: description,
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

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'delivered';
      case 'in_transit':
        return 'in_transit';
      case 'pending':
        return 'pending';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Shipment Tracking</h1>
          <p className="text-gray-400 mt-2">Track and manage your shipments with real-time map visualization</p>
        </div>
        <Button 
          onClick={() => setActiveTab("create")}
          className="bg-cyan-600 hover:bg-cyan-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Shipment
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList className="grid w-full sm:w-auto grid-cols-3 bg-slate-800/50">
            <TabsTrigger value="list" className="text-white data-[state=active]:bg-cyan-600">
              List View
            </TabsTrigger>
            <TabsTrigger value="map" className="text-white data-[state=active]:bg-cyan-600">
              Map View
            </TabsTrigger>
            <TabsTrigger value="create" className="text-white data-[state=active]:bg-cyan-600">
              Create New
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="list" className="space-y-6">
          {/* Filters Section */}
          <GlassCard className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by tracking number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-700/50 border-slate-600 text-white placeholder-gray-400"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_statuses">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_types">All Types</SelectItem>
                  <SelectItem value="express">Express</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="freight">Freight</SelectItem>
                  <SelectItem value="overnight">Overnight</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all_statuses");
                  setTypeFilter("all_types");
                }}
                variant="outline"
                className="border-slate-600 text-white hover:bg-slate-700"
              >
                Clear Filters
              </Button>
            </div>
          </GlassCard>

          {/* Shipments Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <GlassCard key={i} className="p-6 animate-pulse">
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-600 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-600 rounded w-1/2"></div>
                    <div className="h-3 bg-slate-600 rounded w-2/3"></div>
                  </div>
                </GlassCard>
              ))
            ) : filteredShipments.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">No shipments found</h3>
                <p className="text-gray-400 mb-4">No shipments match your current filters.</p>
                <Button onClick={() => setActiveTab("create")} className="bg-cyan-600 hover:bg-cyan-700">
                  Create First Shipment
                </Button>
              </div>
            ) : (
              filteredShipments.map((shipment: Shipment) => (
                <div
                  key={shipment.id}
                  onClick={() => setSelectedShipment(shipment)}
                  className="cursor-pointer"
                >
                  <GlassCard 
                    className={`p-6 hover:bg-slate-800/30 transition-colors ${
                      selectedShipment?.id === shipment.id ? 'ring-2 ring-cyan-500' : ''
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-white text-lg">
                            {shipment.trackingNumber}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {shipment.customerName}
                          </p>
                        </div>
                        <Badge 
                          variant={getStatusVariant(shipment.status)}
                          className="ml-2"
                        >
                          {shipment.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>

                      {/* Route */}
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-gray-300 truncate">{shipment.origin}</span>
                        <ArrowRight className="h-4 w-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                        <MapPin className="h-4 w-4 text-red-500 flex-shrink-0" />
                        <span className="text-gray-300 truncate">{shipment.destination}</span>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4 text-cyan-500" />
                          <span className="text-gray-300">{shipment.shipmentType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-cyan-500" />
                          <span className="text-gray-300">
                            {formatDate(shipment.estimatedDelivery)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Weight className="h-4 w-4 text-cyan-500" />
                          <span className="text-gray-300">{shipment.weight} lbs</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-green-500" />
                          <span className="text-gray-300">${shipment.cost}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedShipment(shipment);
                            setActiveTab("map");
                          }}
                        >
                          View on Map
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1 text-xs">
                          Track
                        </Button>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="map" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Shipments List */}
            <div className="lg:col-span-1">
              <GlassCard className="p-4">
                <h3 className="font-semibold text-white mb-4">Select Shipment</h3>
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {filteredShipments.map((shipment: Shipment) => (
                    <div
                      key={shipment.id}
                      onClick={() => setSelectedShipment(shipment)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedShipment?.id === shipment.id 
                          ? 'bg-cyan-600/20 border border-cyan-500' 
                          : 'bg-slate-800/50 hover:bg-slate-700/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-white text-sm">{shipment.trackingNumber}</span>
                        <Badge variant={getStatusVariant(shipment.status)} className="text-xs">
                          {shipment.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-400">
                        <div className="flex items-center gap-1 mb-1">
                          <MapPin className="h-3 w-3 text-green-500" />
                          <span className="truncate">{shipment.origin}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-red-500" />
                          <span className="truncate">{shipment.destination}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Map */}
            <div className="lg:col-span-2">
              <ShipmentMap 
                selectedShipment={selectedShipment}
                shipments={filteredShipments}
                onShipmentSelect={setSelectedShipment}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="create" className="space-y-6">
          <GlassCard className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Plus className="h-5 w-5 text-cyan-500" />
                Create New Shipment
              </h2>
              <p className="text-gray-400">
                Fill in the details below to create a new shipment
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="origin" className="text-white">Origin Address *</Label>
                  <AddressAutocomplete
                    value={formData.origin}
                    onChange={(value) => setFormData(prev => ({ ...prev, origin: value }))}
                    placeholder="Enter pickup address"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="destination" className="text-white">Destination Address *</Label>
                  <AddressAutocomplete
                    value={formData.destination}
                    onChange={(value) => setFormData(prev => ({ ...prev, destination: value }))}
                    placeholder="Enter delivery address"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="weight" className="text-white">Weight (lbs) *</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="Enter weight"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="dimensions" className="text-white">Dimensions</Label>
                  <Input
                    id="dimensions"
                    value={formData.dimensions}
                    onChange={(e) => setFormData(prev => ({ ...prev, dimensions: e.target.value }))}
                    placeholder="L x W x H (inches)"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="shipmentType" className="text-white">Shipment Type *</Label>
                  <Select value={formData.shipmentType} onValueChange={(value) => setFormData(prev => ({ ...prev, shipmentType: value }))}>
                    <SelectTrigger className="mt-1 bg-slate-700/50 border-slate-600 text-white">
                      <SelectValue placeholder="Select shipment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="express">Express</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="freight">Freight</SelectItem>
                      <SelectItem value="overnight">Overnight</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="customerName" className="text-white">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                    placeholder="Enter customer name"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="contactPhone" className="text-white">Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                    placeholder="Enter phone number"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="contactEmail" className="text-white">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                    placeholder="Enter email address"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button
                onClick={() => setActiveTab("list")}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <GradientButton
                onClick={handleCreateShipment}
                disabled={createShipmentMutation.isPending}
                className="flex-1"
              >
                {createShipmentMutation.isPending ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Package className="h-4 w-4 mr-2" />
                    Create Shipment
                  </>
                )}
              </GradientButton>
            </div>
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}