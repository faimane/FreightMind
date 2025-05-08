import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import EnhancedShipmentMap from "@/components/ui/enhanced-shipment-map";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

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
  
  // Get current user to filter shipments by current admin
  const { data: userData } = useQuery<any>({
    queryKey: ['/api/user'],
  });
  
  // Get admin's own shipments
  const { data, isLoading, isError } = useQuery<{ 
    shipments: Shipment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>({ 
    queryKey: [`/api/shipments?page=${page}&limit=5&userId=${userData?.id || ''}`],
    enabled: !!userData?.id,
  });

  console.info("Dashboard shipment data received:", data);
  
  const adminId = userData?.id;
  const shipments: Shipment[] = data?.shipments || [];
  const pagination = {
    page: data?.page || 1,
    limit: data?.limit || 5,
    total: data?.total || 0,
    totalPages: data?.totalPages || 0
  };

  if (isError) {
    toast({
      title: "Error",
      description: "Failed to load shipment data",
      variant: "destructive",
    });
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'in_transit':
        return "bg-success bg-opacity-10 text-success";
      case 'delivered':
        return "bg-green-500 bg-opacity-10 text-green-500";
      case 'delayed':
        return "bg-warning bg-opacity-10 text-warning";
      case 'cancelled':
        return "bg-destructive bg-opacity-10 text-destructive";
      default:
        return "bg-gray-500 bg-opacity-10 text-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_transit':
        return "In Transit";
      case 'pending':
        return "Pending";
      case 'delivered':
        return "Delivered";
      case 'delayed':
        return "Delayed";
      case 'cancelled':
        return "Cancelled";
      default:
        return status.replace('_', ' ');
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
    <Card className="mb-6">
      <CardHeader className="px-6 py-4 border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-800">Live Shipment Tracking</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {/* Alert explaining the filtered view */}
        <Alert className="mb-4 bg-blue-50 text-blue-800 border-blue-100">
          <AlertCircle className="h-4 w-4 mr-2" />
          <AlertDescription>
            Showing only shipments created by your account. {userData?.role === 'admin' && "As an admin, you can view all shipments from the Shipments page."}
          </AlertDescription>
        </Alert>
        
        {/* Show full-width map with admin's shipments */}
        <div className="mb-4">
          {shipments.length > 0 ? (
            <EnhancedShipmentMap 
              shipments={shipments.map(shipment => ({
                id: shipment.id,
                trackingNumber: shipment.trackingNumber,
                origin: shipment.origin,
                destination: shipment.destination,
                status: shipment.status,
                estimatedDelivery: shipment.estimatedDelivery
              }))} 
              className="h-[350px]"
              enableDeviceTracking={true}
              title="Live Shipment Map"
              description="View all active shipments in real-time"
            />
          ) : (
            <div className="flex items-center justify-center h-[350px] bg-gray-50 rounded-md">
              <p className="text-gray-500">No shipments to display on map</p>
            </div>
          )}
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">Shipment ID</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">Origin</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">Destination</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">Status</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">ETA</TableHead>
                <TableHead className="text-xs font-medium text-gray-500 uppercase">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-200">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-4 text-center">Loading shipments...</TableCell>
                </TableRow>
              ) : shipments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-4 text-center">No shipments found</TableCell>
                </TableRow>
              ) : (
                shipments.map((shipment) => (
                  <TableRow key={shipment.id}>
                    <TableCell className="font-medium text-primary">
                      #{shipment.trackingNumber}
                    </TableCell>
                    <TableCell className="text-sm text-gray-700">{shipment.origin}</TableCell>
                    <TableCell className="text-sm text-gray-700">{shipment.destination}</TableCell>
                    <TableCell>
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(shipment.status)}`}>
                        {getStatusLabel(shipment.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-700">
                      {formatDate(shipment.estimatedDelivery)}
                    </TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/shipments/${shipment.id}`}>
                        <Button variant="link" className="text-primary hover:text-primary-dark p-0 h-auto">
                          View Details
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{pagination.total > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0}</span> to <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of <span className="font-medium">{pagination.total}</span> shipments
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="text-sm"
            >
              <ChevronLeftIcon className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={page >= pagination.totalPages}
              className="text-sm"
            >
              Next
              <ChevronRightIcon className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
