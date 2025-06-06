import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, FileText, PenSquare, Truck, CheckCircle2, AlertCircle, Check, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import VehicleCategoryList from "@/components/vehicles/VehicleCategoryList";
import VehicleAssignmentForm from "@/components/vehicles/VehicleAssignmentForm";
import VehicleForm from "@/components/vehicles/VehicleForm";
import AllVehicleAssignments from "@/components/vehicles/AllVehicleAssignments";

interface Vehicle {
  id: number;
  type: string;
  model: string;
  licensePlate: string;
  capacity: number | null;
  maxWeight: number | null;
  manufacturingYear: number | null;
  features: string | null;
  status: string;
  trackingEnabled: boolean;
  carrier: {
    id: number;
    name: string;
  };
  category?: {
    id: number;
    name: string;
  } | null;
  adminUser?: {
    id: number;
    username: string;
    fullName: string;
    email: string;
  } | null;
  currentLocation?: {
    id: number;
    name: string;
    address: string;
  } | null;
  shipmentAssignments?: Array<{
    id: number;
    shipmentId: number;
    status: string;
    priority: number;
    assignedAt: string;
    shipment: {
      trackingNumber: string;
      origin: string;
      destination: string;
      status: string;
    };
  }>;
}

interface ShipmentAssignment {
  id: number;
  shipmentId: number;
  vehicleId: number;
  assignedBy: number;
  assignedAt: string;
  status: string;
  priority: number;
  notes: string | null;
  startTime: string | null;
  endTime: string | null;
  shipment: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
  };
  vehicle: {
    id: number;
    type: string;
    licensePlate: string;
    carrier: {
      id: number;
      name: string;
    };
  };
  assignedByUser: {
    id: number;
    username: string;
    fullName: string;
  };
}

export default function VehicleManagement() {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const { toast } = useToast();

  const { data: vehicles, isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
    staleTime: 60000, // 1 minute
  });

  const handleAssign = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setOpenDialog(true);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const renderStatusBadge = (status: string) => {
    const variant = 
      status === "active" ? "success" : 
      status === "maintenance" ? "warning" : 
      status === "completed" ? "success" : 
      "destructive";
    
    return (
      <Badge variant={variant as any}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="relative mb-8 rounded-xl bg-gradient-to-r from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-800 p-6 shadow-lg overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        
        <div className="relative">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Vehicle Management
          </h1>
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">
              Monitor and manage your fleet with enhanced security and tracking
            </p>
            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>Protected</span>
            </Badge>
          </div>
        </div>
      </div>
      
      <Tabs defaultValue="vehicles" className="w-full">
        <TabsList className="mb-6 p-1 bg-gray-100/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-lg">
          <TabsTrigger value="vehicles" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">Vehicles</TabsTrigger>
          <TabsTrigger value="categories" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">Categories</TabsTrigger>
          <TabsTrigger value="assignments" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">Assignments</TabsTrigger>
        </TabsList>
        
        <TabsContent value="vehicles" className="space-y-6">
          <Card className="relative overflow-hidden border-gray-200 dark:border-gray-700 shadow-md">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-900/50 dark:to-gray-800/50"></div>
            <CardHeader className="flex flex-row items-center justify-between relative">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-primary" />
                  <span>Available Vehicles</span>
                  <Badge variant="outline" className="ml-2 text-xs py-0 h-5 bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30">
                    Fleet Management
                  </Badge>
                </CardTitle>
                <CardDescription>
                  View and manage your fleet of vehicles with secure tracking
                </CardDescription>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Vehicle
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] lg:max-w-[800px]">
                  <DialogHeader>
                    <DialogTitle className="text-xl">
                      <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Add New Vehicle</span>
                    </DialogTitle>
                    <DialogDescription>
                      Use our enhanced vehicle selector to choose from our comprehensive database of vehicles
                    </DialogDescription>
                  </DialogHeader>
                  <Separator />
                  <div className="py-4">
                    <VehicleForm onSuccess={() => setOpenDialog(false)} />
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[650px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>License Plate</TableHead>
                      <TableHead>Carrier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehicles && vehicles.length > 0 ? (
                      vehicles.map((vehicle) => (
                        <TableRow key={vehicle.id}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{vehicle.type}</span>
                              {vehicle.model && (
                                <span className="text-gray-500">{vehicle.model}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {vehicle.category?.name || "Uncategorized"}
                          </TableCell>
                          <TableCell>{vehicle.licensePlate}</TableCell>
                          <TableCell>{vehicle.carrier.name}</TableCell>
                          <TableCell>
                            {renderStatusBadge(vehicle.status)}
                          </TableCell>
                          <TableCell>
                            {vehicle.adminUser ? (
                              <div className="flex items-center space-x-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback>
                                    {vehicle.adminUser.fullName.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{vehicle.adminUser.fullName}</span>
                              </div>
                            ) : (
                              <span className="text-gray-500">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAssign(vehicle)}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Assign
                              </Button>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                  >
                                    <PenSquare className="h-4 w-4 mr-1" />
                                    Edit
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[700px] lg:max-w-[800px]">
                                  <DialogHeader>
                                    <DialogTitle className="text-xl">
                                      <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Edit Vehicle</span>
                                    </DialogTitle>
                                    <DialogDescription>
                                      Update vehicle details or select a different vehicle type from our comprehensive database
                                    </DialogDescription>
                                  </DialogHeader>
                                  <Separator />
                                  <div className="py-4">
                                    <VehicleForm 
                                      isEdit={true}
                                      vehicleId={vehicle.id}
                                      initialData={{
                                        type: vehicle.type,
                                        model: vehicle.model || "",
                                        licensePlate: vehicle.licensePlate,
                                        capacity: vehicle.capacity || undefined,
                                        maxWeight: vehicle.maxWeight || undefined,
                                        manufacturingYear: vehicle.manufacturingYear || undefined,
                                        features: vehicle.features || "",
                                        status: vehicle.status as "active" | "maintenance" | "inactive",
                                        carrierId: vehicle.carrier.id,
                                        categoryId: vehicle.category?.id || null,
                                        adminUserId: vehicle.adminUser?.id || null,
                                        trackingEnabled: vehicle.trackingEnabled
                                      }}
                                    />
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          No vehicles found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="categories">
          <VehicleCategoryList />
        </TabsContent>

        <TabsContent value="assignments" className="space-y-6">
          <Card className="relative overflow-hidden border-gray-200 dark:border-gray-700 shadow-md">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-900/50 dark:to-gray-800/50"></div>
            <CardHeader className="flex flex-row items-center justify-between relative">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span>Vehicle Assignments</span>
                  <Badge variant="outline" className="ml-2 text-xs py-0 h-5 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                    Secure Tracking
                  </Badge>
                </CardTitle>
                <CardDescription>
                  View and manage shipment assignments to vehicles with enhanced security
                </CardDescription>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Assignment
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Assign Shipment to Vehicle</DialogTitle>
                    <DialogDescription>
                      Select a shipment and a vehicle to create a new assignment
                    </DialogDescription>
                  </DialogHeader>
                  <Separator />
                  <div className="py-4">
                    <VehicleAssignmentForm onSuccess={() => {
                      toast({
                        title: "Assignment created",
                        description: "Shipment has been successfully assigned to a vehicle",
                      });
                    }} />
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <AllVehicleAssignments />
              
              {selectedVehicle && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-medium mb-4">
                    Assignments for {selectedVehicle.type} {selectedVehicle.model} ({selectedVehicle.licensePlate})
                  </h3>
                  
                  {selectedVehicle.shipmentAssignments && 
                   selectedVehicle.shipmentAssignments.length > 0 ? (
                    <div className="space-y-4">
                      {selectedVehicle.shipmentAssignments.map((assignment) => (
                        <Card key={assignment.id}>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-md">
                              {assignment.shipment.trackingNumber}
                            </CardTitle>
                            <CardDescription>
                              {assignment.shipment.origin} to {assignment.shipment.destination}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pb-2">
                            <div className="flex justify-between">
                              <div>
                                <p className="text-sm">
                                  <span className="font-medium">Priority:</span> {assignment.priority}
                                </p>
                                <p className="text-sm">
                                  <span className="font-medium">Assigned:</span> {formatDate(assignment.assignedAt)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm">
                                  <span className="font-medium">Status:</span> {renderStatusBadge(assignment.status)}
                                </p>
                                <p className="text-sm">
                                  <span className="font-medium">Shipment Status:</span> {renderStatusBadge(assignment.shipment.status)}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No shipments assigned to this vehicle</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              Assign Shipment to {selectedVehicle?.type} {selectedVehicle?.model}
            </DialogTitle>
            <DialogDescription>
              Select a shipment to assign to this vehicle
            </DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="py-4">
            <VehicleAssignmentForm
              onSuccess={() => setOpenDialog(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}