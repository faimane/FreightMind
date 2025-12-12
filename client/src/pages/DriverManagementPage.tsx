import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Truck, 
  MapPin, 
  Navigation, 
  Clock, 
  User, 
  FileText, 
  Camera,
  Smartphone,
  Activity,
  CheckCircle,
  AlertCircle,
  Circle
} from "lucide-react";

interface Driver {
  id: number;
  userId: number;
  vehicleType: string;
  vehicleNumber: string;
  licenseNumber: string;
  phone: string;
  status: string;
  isOnDuty: boolean;
  currentLocation: {
    lat: number;
    lng: number;
    timestamp: string;
    address?: string;
  } | null;
  lastLocationUpdate: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    phoneNumber: string;
  };
}

interface DriverAssignment {
  id: number;
  driverId: number;
  shipmentId: number;
  status: string;
  assignedAt: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  shipment: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
    estimatedDelivery: string;
  };
  driver: {
    user: {
      fullName: string;
    };
  };
}

export default function DriverManagementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    driverId: '',
    shipmentId: '',
    notes: ''
  });

  // Fetch drivers
  const { data: drivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ['/api/drivers'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/drivers');
      return response.json();
    }
  });

  // Fetch driver assignments
  const { data: assignments = [], isLoading: assignmentsLoading } = useQuery({
    queryKey: ['/api/driver-assignments'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/driver-assignments');
      return response.json();
    }
  });

  // Fetch available shipments for assignment
  const { data: availableShipments = [] } = useQuery({
    queryKey: ['/api/shipments/available'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/shipments?status=pending');
      return response.json();
    }
  });

  // Create driver assignment mutation
  const createAssignmentMutation = useMutation({
    mutationFn: async (assignmentData: any) => {
      const response = await apiRequest('POST', '/api/driver-assignments', assignmentData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Assignment Created",
        description: "Driver has been assigned to the shipment successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      setAssignmentDialogOpen(false);
      setNewAssignment({ driverId: '', shipmentId: '', notes: '' });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create assignment",
        variant: "destructive",
      });
    }
  });

  // Update driver status mutation
  const updateDriverStatusMutation = useMutation({
    mutationFn: async ({ driverId, status }: { driverId: number; status: string }) => {
      const response = await apiRequest('PUT', `/api/drivers/${driverId}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Driver status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/drivers'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update driver status",
        variant: "destructive",
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: "default" as const, color: "bg-green-500", icon: CheckCircle },
      inactive: { variant: "secondary" as const, color: "bg-gray-500", icon: Circle },
      suspended: { variant: "destructive" as const, color: "bg-red-500", icon: AlertCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const getAssignmentStatusBadge = (status: string) => {
    const statusConfig = {
      assigned: { variant: "outline" as const, color: "text-blue-600" },
      accepted: { variant: "default" as const, color: "text-green-600" },
      started: { variant: "default" as const, color: "text-orange-600" },
      completed: { variant: "default" as const, color: "text-green-700" },
      cancelled: { variant: "destructive" as const, color: "text-red-600" }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.assigned;
    
    return (
      <Badge variant={config.variant}>
        {status}
      </Badge>
    );
  };

  const handleCreateAssignment = () => {
    if (!newAssignment.driverId || !newAssignment.shipmentId) {
      toast({
        title: "Error",
        description: "Please select both driver and shipment",
        variant: "destructive",
      });
      return;
    }

    createAssignmentMutation.mutate({
      driverId: parseInt(newAssignment.driverId),
      shipmentId: parseInt(newAssignment.shipmentId),
      notes: newAssignment.notes || undefined
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (driversLoading || assignmentsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Driver Management</h1>
          <p className="text-muted-foreground">Manage drivers and track mobile app integration</p>
        </div>
        
        <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <User className="h-4 w-4 mr-2" />
              Assign Driver
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Driver to Shipment</DialogTitle>
              <DialogDescription>
                Create a new assignment between a driver and shipment
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="driver">Driver</Label>
                <Select value={newAssignment.driverId} onValueChange={(value) => 
                  setNewAssignment(prev => ({ ...prev, driverId: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Select driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.filter((d: Driver) => d.status === 'active').map((driver: Driver) => (
                      <SelectItem key={driver.id} value={driver.id.toString()}>
                        {driver.user.fullName} - {driver.vehicleNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="shipment">Shipment</Label>
                <Select value={newAssignment.shipmentId} onValueChange={(value) => 
                  setNewAssignment(prev => ({ ...prev, shipmentId: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Select shipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableShipments.map((shipment: any) => (
                      <SelectItem key={shipment.id} value={shipment.id.toString()}>
                        {shipment.trackingNumber} - {shipment.origin} to {shipment.destination}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={newAssignment.notes}
                  onChange={(e) => setNewAssignment(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional instructions or notes..."
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleCreateAssignment} 
                  disabled={createAssignmentMutation.isPending}
                  className="flex-1"
                >
                  {createAssignmentMutation.isPending ? "Creating..." : "Create Assignment"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setAssignmentDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="drivers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="drivers">Active Drivers</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="mobile-app">Mobile App Status</TabsTrigger>
        </TabsList>

        <TabsContent value="drivers" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {drivers.map((driver: Driver) => (
              <Card key={driver.id} className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setSelectedDriver(driver)}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{driver.user.fullName}</CardTitle>
                    {getStatusBadge(driver.status)}
                  </div>
                  <CardDescription>{driver.user.email}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span>{driver.vehicleType} - {driver.vehicleNumber}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    <span>On Duty: {driver.isOnDuty ? "Yes" : "No"}</span>
                  </div>
                  
                  {driver.currentLocation && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>Last Update: {formatTimestamp(driver.lastLocationUpdate)}</span>
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateDriverStatusMutation.mutate({
                          driverId: driver.id,
                          status: driver.status === 'active' ? 'inactive' : 'active'
                        });
                      }}
                    >
                      {driver.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Driver Assignments</CardTitle>
              <CardDescription>Current and recent driver assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Driver</TableHead>
                    <TableHead>Shipment</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment: DriverAssignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell className="font-medium">
                        {assignment.driver.user.fullName}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{assignment.shipment.trackingNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            Est. Delivery: {formatTimestamp(assignment.shipment.estimatedDelivery)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{assignment.shipment.origin}</div>
                          <div className="text-muted-foreground">↓</div>
                          <div>{assignment.shipment.destination}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getAssignmentStatusBadge(assignment.status)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatTimestamp(assignment.assignedAt)}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          <Navigation className="h-4 w-4 mr-1" />
                          Track
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mobile-app" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  FreightMind Driver App
                </CardTitle>
                <CardDescription>Mobile application compatibility status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Backend Integration</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">API Endpoints</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Compatible</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Database Schema</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Synced</Badge>
                </div>
                
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Available Features:</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Real-time GPS tracking</li>
                    <li>• Shipment management</li>
                    <li>• Proof of delivery with photos</li>
                    <li>• Digital signature capture</li>
                    <li>• Document generation</li>
                    <li>• Route optimization</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Real-time Tracking
                </CardTitle>
                <CardDescription>GPS and location monitoring status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-6">
                  <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <h3 className="font-medium mb-2">Location Services Ready</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Drivers can now use the mobile app to track their location and update shipment status in real-time.
                  </p>
                  <Button variant="outline" size="sm">
                    <Navigation className="h-4 w-4 mr-2" />
                    View Live Map
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}