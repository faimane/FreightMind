import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  Search, 
  Filter,
  Eye,
  Edit,
  Navigation,
  CheckCircle,
  AlertTriangle,
  Calendar,
  BarChart3,
  RefreshCw,
  Users,
  Building,
  Phone,
  Mail,
  Plus
} from 'lucide-react';

interface Shipment {
  id: number;
  trackingNumber: string;
  reference?: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'delayed' | 'exception';
  origin: string;
  destination: string;
  customerName?: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
  weight?: number;
  dimensions?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  progress: number;
  currentLocation?: string;
  carrier?: string;
  driverName?: string;
  driverPhone?: string;
  createdAt: string;
  updatedAt: string;
  timeline?: TrackingEvent[];
}

interface TrackingEvent {
  id: number;
  timestamp: string;
  status: string;
  location: string;
  description: string;
  signature?: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  status: string[];
  color: string;
  icon: React.ReactNode;
}

// Form validation schema for new shipments
const newShipmentSchema = z.object({
  reference: z.string().optional(),
  customerName: z.string().min(2, "Customer name must be at least 2 characters"),
  customerEmail: z.string().email("Invalid email address").optional(),
  customerPhone: z.string().optional(),
  
  // Origin details
  origin: z.string().min(3, "Origin is required"),
  originAddress: z.string().min(5, "Origin address is required"),
  originCity: z.string().min(2, "Origin city is required"),
  originCountry: z.string().min(2, "Origin country is required"),
  
  // Destination details
  destination: z.string().min(3, "Destination is required"),
  destinationAddress: z.string().min(5, "Destination address is required"),
  destinationCity: z.string().min(2, "Destination city is required"),
  destinationCountry: z.string().min(2, "Destination country is required"),
  
  // Shipment details
  weight: z.coerce.number().min(0.1, "Weight must be greater than 0"),
  dimensions: z.string().optional(),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  shipmentType: z.string().default('standard'),
  declaredValue: z.coerce.number().min(0, "Declared value must be positive").optional(),
  
  // Delivery preferences
  estimatedDelivery: z.string().optional(),
  specialInstructions: z.string().optional(),
});

type NewShipmentFormData = z.infer<typeof newShipmentSchema>;

export function AdvancedShipmentTracking() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [view, setView] = useState<'kanban' | 'list' | 'map'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [isNewShipmentDialogOpen, setIsNewShipmentDialogOpen] = useState(false);

  // Form for new shipment
  const newShipmentForm = useForm<NewShipmentFormData>({
    resolver: zodResolver(newShipmentSchema),
    defaultValues: {
      priority: 'medium',
      shipmentType: 'standard',
      weight: 0,
      declaredValue: 0,
    },
  });

  // Fetch shipments with enhanced data
  const { data: shipments = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/shipments', { search: searchQuery, status: statusFilter, priority: priorityFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      
      const response = await apiRequest('GET', `/api/shipments?${params.toString()}`);
      const data = await response.json();
      return Array.isArray(data) ? data : data.shipments || [];
    },
  });

  // Update shipment status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest('PATCH', `/api/shipments/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      toast({
        title: 'Status Updated',
        description: 'Shipment status has been updated successfully.',
      });
    },
  });

  // Kanban columns configuration
  const kanbanColumns: KanbanColumn[] = [
    {
      id: 'pending',
      title: 'Pending',
      status: ['pending'],
      color: 'bg-gray-100 border-gray-300',
      icon: <Clock className="h-4 w-4 text-gray-500" />
    },
    {
      id: 'in_progress',
      title: 'In Transit',
      status: ['picked_up', 'in_transit'],
      color: 'bg-blue-100 border-blue-300',
      icon: <Truck className="h-4 w-4 text-blue-500" />
    },
    {
      id: 'out_for_delivery',
      title: 'Out for Delivery',
      status: ['out_for_delivery'],
      color: 'bg-yellow-100 border-yellow-300',
      icon: <Navigation className="h-4 w-4 text-yellow-500" />
    },
    {
      id: 'delivered',
      title: 'Delivered',
      status: ['delivered'],
      color: 'bg-green-100 border-green-300',
      icon: <CheckCircle className="h-4 w-4 text-green-500" />
    },
    {
      id: 'exceptions',
      title: 'Exceptions',
      status: ['delayed', 'exception'],
      color: 'bg-red-100 border-red-300',
      icon: <AlertTriangle className="h-4 w-4 text-red-500" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'picked_up': return 'bg-blue-100 text-blue-800';
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'out_for_delivery': return 'bg-yellow-100 text-yellow-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'delayed': return 'bg-red-100 text-red-800';
      case 'exception': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredShipments = shipments.filter((shipment: Shipment) => {
    const matchesSearch = searchQuery === '' || 
      shipment.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shipment.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shipment.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shipment.destination.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || shipment.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const ShipmentCard = ({ shipment }: { shipment: Shipment }) => (
    <Card 
      className="mb-3 hover:shadow-md transition-shadow cursor-pointer border border-gray-200"
      onClick={() => setSelectedShipment(shipment)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${getPriorityColor(shipment.priority)}`} />
            <span className="font-semibold text-sm">{shipment.trackingNumber}</span>
          </div>
          <Badge className={`text-xs ${getStatusColor(shipment.status)}`}>
            {shipment.status.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center text-xs text-gray-600">
            <Package className="h-3 w-3 mr-1" />
            {shipment.customerName || 'Unknown Customer'}
          </div>
          
          <div className="flex items-center text-xs text-gray-600">
            <MapPin className="h-3 w-3 mr-1" />
            {shipment.origin} → {shipment.destination}
          </div>
          
          {shipment.estimatedDelivery && (
            <div className="flex items-center text-xs text-gray-600">
              <Calendar className="h-3 w-3 mr-1" />
              ETA: {new Date(shipment.estimatedDelivery).toLocaleDateString()}
            </div>
          )}
          
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progress</span>
              <span>{shipment.progress}%</span>
            </div>
            <Progress value={shipment.progress} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const KanbanView = () => (
    <div className="grid grid-cols-5 gap-4 h-full">
      {kanbanColumns.map((column) => {
        const columnShipments = filteredShipments.filter((shipment: Shipment) =>
          column.status.includes(shipment.status)
        );
        
        return (
          <div key={column.id} className={`rounded-lg border-2 ${column.color} p-4`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {column.icon}
                <h3 className="font-semibold text-sm">{column.title}</h3>
              </div>
              <Badge variant="secondary" className="text-xs">
                {columnShipments.length}
              </Badge>
            </div>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {columnShipments.map((shipment: Shipment) => (
                <ShipmentCard key={shipment.id} shipment={shipment} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  const ListView = () => (
    <div className="space-y-4">
      {filteredShipments.map((shipment: Shipment) => (
        <Card key={shipment.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-4 h-4 rounded-full ${getPriorityColor(shipment.priority)}`} />
                <div>
                  <h3 className="font-semibold">{shipment.trackingNumber}</h3>
                  <p className="text-sm text-gray-600">{shipment.customerName}</p>
                </div>
                <div className="text-sm text-gray-600">
                  {shipment.origin} → {shipment.destination}
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Badge className={getStatusColor(shipment.status)}>
                  {shipment.status.replace('_', ' ').toUpperCase()}
                </Badge>
                <div className="text-sm text-gray-600">
                  {shipment.progress}%
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedShipment(shipment)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="mt-4">
              <Progress value={shipment.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const ShipmentDetailModal = () => {
    if (!selectedShipment) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-screen overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Shipment Details</h2>
                <p className="text-gray-600">{selectedShipment.trackingNumber}</p>
              </div>
              <Button variant="outline" onClick={() => setSelectedShipment(null)}>
                Close
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Shipment Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipment Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <Badge className={getStatusColor(selectedShipment.status)}>
                        {selectedShipment.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Priority:</span>
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(selectedShipment.priority)}`} />
                        <span className="capitalize">{selectedShipment.priority}</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Customer:</span>
                      <span>{selectedShipment.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Weight:</span>
                      <span>{selectedShipment.weight || 'N/A'} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dimensions:</span>
                      <span>{selectedShipment.dimensions || 'N/A'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Route Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Route Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <span className="text-gray-600">Origin:</span>
                      <p className="font-medium">{selectedShipment.origin}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Destination:</span>
                      <p className="font-medium">{selectedShipment.destination}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Current Location:</span>
                      <p className="font-medium">{selectedShipment.currentLocation || 'Unknown'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Progress:</span>
                      <div className="mt-2">
                        <Progress value={selectedShipment.progress} className="h-3" />
                        <p className="text-sm text-gray-500 mt-1">{selectedShipment.progress}% Complete</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Timeline */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Tracking Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedShipment.timeline?.map((event, index) => (
                    <div key={event.id} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <div className="w-3 h-3 bg-blue-500 rounded-full" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{event.status}</h4>
                            <p className="text-sm text-gray-600">{event.description}</p>
                            <p className="text-sm text-gray-500 mt-1">{event.location}</p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Advanced Shipment Tracking</h1>
          <p className="text-gray-600 mt-2">Real-time shipment monitoring and management</p>
        </div>
        <Button onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {kanbanColumns.map((column) => {
          const count = filteredShipments.filter((s: Shipment) => 
            column.status.includes(s.status)
          ).length;
          
          return (
            <Card key={column.id}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  {column.icon}
                  <div>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-sm text-gray-600">{column.title}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search shipments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="picked_up">Picked Up</option>
            <option value="in_transit">In Transit</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="delayed">Delayed</option>
            <option value="exception">Exception</option>
          </select>
          
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Priority</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex space-x-2">
          <Button
            variant={view === 'kanban' ? 'default' : 'outline'}
            onClick={() => setView('kanban')}
            size="sm"
          >
            Kanban
          </Button>
          <Button
            variant={view === 'list' ? 'default' : 'outline'}
            onClick={() => setView('list')}
            size="sm"
          >
            List
          </Button>
          <Button
            variant={view === 'map' ? 'default' : 'outline'}
            onClick={() => setView('map')}
            size="sm"
          >
            Map
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-96">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : view === 'kanban' ? (
          <KanbanView />
        ) : view === 'list' ? (
          <ListView />
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Interactive Map View</h3>
              <p className="text-gray-600">Real-time shipment locations and route visualization</p>
              <p className="text-sm text-gray-500 mt-2">Map integration coming soon</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Detail Modal */}
      <ShipmentDetailModal />
    </div>
  );
}