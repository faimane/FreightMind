import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import SimpleShipmentMap from "@/components/ui/simple-shipment-map";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  ChevronLeft as ChevronLeftIcon, 
  ChevronRight as ChevronRightIcon, 
  AlertCircle, 
  Package, 
  Shield, 
  MapPin, 
  ArrowRight, 
  CheckCircle,
  Clock as ClockIcon,
  Truck as TruckIcon,
  XCircle,
} from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
}

export default function ShipmentTracker() {
  const [page, setPage] = useState(1);
  const { toast } = useToast();
  
  // Get shipments without filtering by user ID first, fix later if authenticated
  const { data, isLoading, isError } = useQuery<{ 
    shipments: Shipment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>({ 
    queryKey: [`/api/shipments?page=${page}&limit=5`],
  });

  // Get current user data separately
  const { data: userData } = useQuery<any>({
    queryKey: ['/api/user'],
  });
  
  const shipments: Shipment[] = data?.shipments || [];
  const pagination = {
    page: data?.page || 1,
    limit: data?.limit || 5,
    total: data?.total || 0,
    totalPages: data?.totalPages || 0
  };

  // Use useEffect for side effects like showing toast messages
  useEffect(() => {
    if (isError) {
      toast({
        title: "Error",
        description: "Failed to load shipment data",
        variant: "destructive",
      });
    }
  }, [isError, toast]);

  // Get status details
  const getStatusDetails = (status: string): { 
    bg: string, 
    text: string, 
    icon: JSX.Element, 
    label: string 
  } => {
    switch (status) {
      case 'in_transit':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/20',
          text: 'text-blue-700 dark:text-blue-400',
          icon: <TruckIcon className="h-3 w-3 mr-1" />,
          label: "In Transit"
        };
      case 'delivered':
        return {
          bg: 'bg-green-100 dark:bg-green-900/20',
          text: 'text-green-700 dark:text-green-400',
          icon: <CheckCircle className="h-3 w-3 mr-1" />,
          label: "Delivered"
        };
      case 'pending':
        return {
          bg: 'bg-amber-100 dark:bg-amber-900/20',
          text: 'text-amber-700 dark:text-amber-400',
          icon: <ClockIcon className="h-3 w-3 mr-1" />,
          label: "Pending"
        };
      case 'delayed':
        return {
          bg: 'bg-red-100 dark:bg-red-900/20',
          text: 'text-red-700 dark:text-red-400',
          icon: <AlertCircle className="h-3 w-3 mr-1" />,
          label: "Delayed"
        };
      case 'cancelled':
        return {
          bg: 'bg-gray-100 dark:bg-gray-800',
          text: 'text-gray-700 dark:text-gray-400',
          icon: <XCircle className="h-3 w-3 mr-1" />,
          label: "Cancelled"
        };
      default:
        return {
          bg: 'bg-gray-100 dark:bg-gray-800',
          text: 'text-gray-700 dark:text-gray-400',
          icon: <Package className="h-3 w-3 mr-1" />,
          label: status.replace('_', ' ')
        };
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch (e) {
      return "Invalid Date";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Shipment Tracking</h2>
          <p className="text-muted-foreground">Monitor all your active shipments in real time</p>
        </div>
        <Link href="/shipments">
          <Button variant="outline" className="rounded-full gap-1 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary">
            <span>View All Shipments</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    
      {/* Map Card */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-lg">
        <CardHeader className="pb-3 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold">Live Tracking Map</CardTitle>
              <CardDescription>Real-time location of all your active shipments</CardDescription>
            </div>
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 self-start">
              <Shield className="h-3 w-3 mr-1 text-primary" />
              <span className="text-xs font-medium">Secure Tracking</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0 mt-2">
          {userData && (
            <div className="px-6 mb-4">
              <Alert className="bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50 rounded-xl">
                <div className="flex gap-2">
                  <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <AlertDescription className="text-sm">
                    {userData?.role === 'admin' 
                      ? "As an admin, you can view all shipments. For a filtered view, visit the Shipments page."
                      : "Showing only shipments created by your account."}
                  </AlertDescription>
                </div>
              </Alert>
            </div>
          )}
          
          <SimpleShipmentMap 
            shipments={shipments} 
            className="h-[350px] w-full rounded-b-2xl"
          />
        </CardContent>
      </Card>
      
      {/* Shipments Table */}
      <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
        <CardHeader className="pb-2 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-bold">Active Shipments</CardTitle>
              <CardDescription>Your most recent package deliveries and their status</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-medium">Tracking #</TableHead>
                  <TableHead className="font-medium hidden md:table-cell">Route</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="font-medium hidden md:table-cell">ETA</TableHead>
                  <TableHead className="font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="relative w-10 h-10">
                          <div className="absolute top-0 left-0 w-full h-full rounded-full border-2 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
                          <Package className="w-6 h-6 text-primary absolute inset-0 m-auto" />
                        </div>
                        <p className="text-sm text-muted-foreground">Loading your shipments...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : shipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="p-3 bg-muted/30 rounded-full">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div className="text-center space-y-1">
                          <p className="font-medium">No shipments found</p>
                          <p className="text-sm text-muted-foreground">Create a new shipment to get started with tracking</p>
                        </div>
                        <Button variant="default" className="rounded-lg mt-2">Create Shipment</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  shipments.map((shipment) => {
                    const statusDetails = getStatusDetails(shipment.status);
                    return (
                      <TableRow key={shipment.id} className="hover:bg-muted/20">
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="text-primary font-medium">
                              #{shipment.trackingNumber}
                            </span>
                            <span className="text-xs text-muted-foreground md:hidden">
                              {formatDate(shipment.estimatedDelivery)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-1 text-sm">
                            <div className="flex items-center">
                              <MapPin className="h-3 w-3 text-primary mr-1" />
                              <span className="text-muted-foreground">{shipment.origin}</span>
                            </div>
                            <ArrowRight className="h-3 w-3 text-muted-foreground mx-1" />
                            <div className="flex items-center">
                              <MapPin className="h-3 w-3 text-secondary mr-1" />
                              <span className="text-muted-foreground">{shipment.destination}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusDetails.bg} ${statusDetails.text}`}>
                            {statusDetails.icon}
                            {statusDetails.label}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">{formatDate(shipment.estimatedDelivery)}</TableCell>
                        <TableCell className="text-right">
                          <Link href={`/shipments/${shipment.id}`}>
                            <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
                              View Details
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          
          {shipments.length > 0 && (
            <div className="mt-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div className="text-sm text-muted-foreground order-2 md:order-1">
                Showing {pagination.total > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} shipments
              </div>
              <div className="flex justify-end space-x-2 order-1 md:order-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1 || isLoading}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                >
                  <ChevronLeftIcon className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= pagination.totalPages || isLoading}
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                >
                  Next
                  <ChevronRightIcon className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
