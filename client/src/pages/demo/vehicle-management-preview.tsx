import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, FileText, PenSquare, Truck, CheckCircle2, AlertCircle, Check, AlertTriangle, X, ArrowLeft } from "lucide-react";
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
import { Link } from "wouter";

// Demo vehicles data
const demoVehicles = [
  {
    id: 1,
    type: "Truck",
    model: "Volvo FH16",
    licensePlate: "TR-2023-01",
    capacity: 34000,
    maxWeight: 45000,
    manufacturingYear: 2021,
    features: "GPS tracking, temperature control",
    status: "active",
    trackingEnabled: true,
    carrier: {
      id: 1,
      name: "FastTrucks Logistics"
    },
    category: {
      id: 1,
      name: "Heavy Duty Trucks"
    },
    adminUser: {
      id: 1,
      username: "admin",
      fullName: "Admin User",
      email: "admin@logitrack.com"
    }
  },
  {
    id: 2,
    type: "Van",
    model: "Mercedes Sprinter",
    licensePlate: "VN-2022-15",
    capacity: 12000,
    maxWeight: 5500,
    manufacturingYear: 2022,
    features: "GPS tracking, backup camera",
    status: "active",
    trackingEnabled: true,
    carrier: {
      id: 1,
      name: "FastTrucks Logistics"
    },
    category: {
      id: 2,
      name: "Delivery Vans"
    },
    adminUser: null
  },
  {
    id: 3,
    type: "Truck",
    model: "Scania R580",
    licensePlate: "TR-2021-08",
    capacity: 30000,
    maxWeight: 42000,
    manufacturingYear: 2020,
    features: "GPS tracking, sleep cabin",
    status: "maintenance",
    trackingEnabled: false,
    carrier: {
      id: 2,
      name: "Global Transport Services"
    },
    category: {
      id: 1,
      name: "Heavy Duty Trucks"
    },
    adminUser: {
      id: 4,
      username: "johndoe",
      fullName: "John Doe",
      email: "john@driver.com"
    }
  },
  {
    id: 4,
    type: "Container",
    model: "Maersk Standard 40ft",
    licensePlate: "CN-2023-42",
    capacity: 65000,
    maxWeight: 30000,
    manufacturingYear: 2023,
    features: "Waterproof, insulated",
    status: "inactive",
    trackingEnabled: false,
    carrier: {
      id: 3,
      name: "Marine Shipping Co."
    },
    category: {
      id: 3,
      name: "Shipping Containers"
    },
    adminUser: null
  }
];

// Demo assignment data
const demoAssignments = [
  {
    id: 1,
    shipmentId: 15,
    vehicleId: 1,
    assignedBy: 1,
    assignedAt: "2023-05-10T08:30:00Z",
    status: "active",
    priority: 1,
    notes: "Deliver with caution, fragile items",
    startTime: "2023-05-10T09:15:00Z",
    endTime: null,
    shipment: {
      id: 15,
      trackingNumber: "SHP-23051001",
      origin: "Los Angeles, CA",
      destination: "San Francisco, CA",
      status: "in_transit"
    },
    vehicle: {
      id: 1,
      type: "Truck",
      licensePlate: "TR-2023-01",
      carrier: {
        id: 1,
        name: "FastTrucks Logistics"
      }
    },
    assignedByUser: {
      id: 1,
      username: "admin",
      fullName: "Admin User"
    }
  },
  {
    id: 2,
    shipmentId: 22,
    vehicleId: 2,
    assignedBy: 1,
    assignedAt: "2023-05-12T10:45:00Z",
    status: "pending",
    priority: 2,
    notes: "Express delivery, high priority",
    startTime: null,
    endTime: null,
    shipment: {
      id: 22,
      trackingNumber: "SHP-23051202",
      origin: "Seattle, WA",
      destination: "Portland, OR",
      status: "pending"
    },
    vehicle: {
      id: 2,
      type: "Van",
      licensePlate: "VN-2022-15",
      carrier: {
        id: 1,
        name: "FastTrucks Logistics"
      }
    },
    assignedByUser: {
      id: 1,
      username: "admin",
      fullName: "Admin User"
    }
  }
];

export default function VehicleManagementPreview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const renderStatusBadge = (status) => {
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

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h2 className="text-xl font-semibold">Design Preview Only</h2>
      </div>
      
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
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Vehicle
              </Button>
            </CardHeader>
            <CardContent className="relative">
              <ScrollArea className="h-[450px]">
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
                    {demoVehicles.map((vehicle) => (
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
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Assign
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                            >
                              <PenSquare className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="categories" className="space-y-6">
          <Card className="relative overflow-hidden border-gray-200 dark:border-gray-700 shadow-md">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-900/50 dark:to-gray-800/50"></div>
            <CardHeader className="flex flex-row items-center justify-between relative">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span>Vehicle Categories</span>
                  <Badge variant="outline" className="ml-2 text-xs py-0 h-5 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                    Organized
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Manage categories to better organize your fleet
                </CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </CardHeader>
            <CardContent className="relative">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Vehicle Count</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Heavy Duty Trucks</TableCell>
                    <TableCell>Large trucks for heavy freight transportation</TableCell>
                    <TableCell>2</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <PenSquare className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Delivery Vans</TableCell>
                    <TableCell>Medium sized vans for urban deliveries</TableCell>
                    <TableCell>1</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <PenSquare className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Shipping Containers</TableCell>
                    <TableCell>Maritime containers for overseas shipping</TableCell>
                    <TableCell>1</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <PenSquare className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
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
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Assignment
              </Button>
            </CardHeader>
            <CardContent className="relative">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shipment</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Assigned By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {demoAssignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{assignment.shipment.trackingNumber}</span>
                          <span className="text-xs text-muted-foreground">
                            {assignment.shipment.origin} → {assignment.shipment.destination}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{assignment.vehicle.type}</span>
                          <span className="text-xs text-muted-foreground">{assignment.vehicle.licensePlate}</span>
                        </div>
                      </TableCell>
                      <TableCell>{assignment.assignedByUser.fullName}</TableCell>
                      <TableCell>{formatDate(assignment.assignedAt)}</TableCell>
                      <TableCell>
                        <Badge variant={assignment.priority === 1 ? "default" : "secondary"}>
                          {assignment.priority === 1 ? "High" : "Medium"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {renderStatusBadge(assignment.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <PenSquare className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}