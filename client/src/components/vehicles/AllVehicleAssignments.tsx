import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Trash, 
  PenSquare, 
  X, 
  CheckCircle, 
  Truck, 
  Clock, 
  Package, 
  CalendarCheck 
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";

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

export default function AllVehicleAssignments() {
  const [deleteAssignmentId, setDeleteAssignmentId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: assignments, isLoading } = useQuery<ShipmentAssignment[]>({
    queryKey: ["/api/shipment-vehicle-assignments"],
    staleTime: 30000, // 30 seconds
  });

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const renderStatusBadge = (status: string) => {
    const variant = 
      status === "active" ? "success" : 
      status === "completed" ? "outline" : 
      status === "cancelled" ? "destructive" : 
      "default";
    
    return (
      <Badge variant={variant as any}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleDelete = async (assignmentId: number) => {
    try {
      await apiRequest("DELETE", `/api/shipment-vehicle-assignments/${assignmentId}`);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/shipment-vehicle-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      
      toast({
        title: "Assignment deleted",
        description: "Vehicle assignment has been successfully removed",
      });
      
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error deleting assignment:", error);
      toast({
        title: "Error",
        description: "Failed to delete the assignment",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div>
      {!assignments || assignments.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-gray-50 dark:bg-gray-900">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium">No assignments found</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Start by assigning shipments to vehicles using the "New Assignment" button above.
          </p>
        </div>
      ) : (
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Shipment</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Assigned By</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{assignment.shipment.trackingNumber}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                        {assignment.shipment.origin} to {assignment.shipment.destination}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Truck className="h-4 w-4 mr-2 text-gray-400" />
                      <div>
                        <div>{assignment.vehicle.type}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{assignment.vehicle.licensePlate}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{assignment.assignedByUser.fullName}</TableCell>
                  <TableCell>
                    <Badge variant={
                      assignment.priority > 7 ? "destructive" : 
                      assignment.priority > 4 ? "secondary" : 
                      "default"
                    }>
                      {assignment.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <CalendarCheck className="h-4 w-4 mr-2 text-gray-400" />
                      {formatDate(assignment.assignedAt)}
                    </div>
                  </TableCell>
                  <TableCell>{renderStatusBadge(assignment.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          // Edit functionality would go here
                          toast({
                            title: "Edit not implemented",
                            description: "The edit functionality is coming soon",
                          });
                        }}
                      >
                        <PenSquare className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => {
                          setDeleteAssignmentId(assignment.id);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      )}

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this shipment-vehicle assignment.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteAssignmentId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteAssignmentId && handleDelete(deleteAssignmentId)}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}