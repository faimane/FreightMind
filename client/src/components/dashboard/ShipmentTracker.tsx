import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import BasicShipmentMap from "./BasicShipmentMap";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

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
  const { data, isLoading, isError } = useQuery<{ 
    shipments: Shipment[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>({ 
    queryKey: [`/api/shipments?page=${page}&limit=5`],
  });

  const shipments: Shipment[] = data?.shipments || [];
  const pagination = data?.pagination || { page: 1, limit: 5, total: 0, totalPages: 0 };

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
        {/* Show the map with a more prominent active shipment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <BasicShipmentMap 
            shipments={shipments} 
            className="h-full" 
          />
          
          {/* Active shipments summary */}
          <div className="bg-gray-50 rounded-md border p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Active Shipments</h3>
            <div className="space-y-2">
              {shipments.slice(0, 3).map(shipment => (
                <div key={shipment.id} className="bg-white p-2 rounded border flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    shipment.status === 'in_transit' ? 'bg-blue-500' : 
                    shipment.status === 'delivered' ? 'bg-green-500' : 
                    shipment.status === 'delayed' ? 'bg-amber-500' : 
                    'bg-gray-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">#{shipment.trackingNumber}</p>
                    <p className="text-xs text-gray-500 truncate">{shipment.origin} → {shipment.destination}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800' : 
                      shipment.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                      shipment.status === 'delayed' ? 'bg-amber-100 text-amber-800' : 
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {shipment.status === 'in_transit' ? 'In Transit' : 
                       shipment.status === 'delivered' ? 'Delivered' : 
                       shipment.status === 'delayed' ? 'Delayed' : 
                       shipment.status}
                    </span>
                  </div>
                </div>
              ))}
              
              {shipments.length > 3 && (
                <div className="text-center text-xs text-gray-500 mt-2">
                  +{shipments.length - 3} more shipments
                </div>
              )}
              
              {shipments.length === 0 && (
                <div className="text-center text-xs text-gray-500 py-6">
                  No active shipments found
                </div>
              )}
            </div>
          </div>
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
