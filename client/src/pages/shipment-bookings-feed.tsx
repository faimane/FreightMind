import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";

// Components and UI
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/language-context";
import { LocalizedValues } from "@/components/i18n/LocalizedValues";
import { 
  Loader2, 
  MapPin, 
  Calendar, 
  Package, 
  Scale, 
  Truck, 
  PenSquare, 
  Clock, 
  Info, 
  User,
  LucideIcon, 
  RefreshCw,
  Filter
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";

// Define booking status badge colors
const statusColors = {
  pending: "bg-yellow-500 hover:bg-yellow-600",
  offered: "bg-blue-500 hover:bg-blue-600",
  approved: "bg-green-500 hover:bg-green-600",
  cancelled: "bg-red-500 hover:bg-red-600",
  expired: "bg-gray-500 hover:bg-gray-600",
  completed: "bg-purple-500 hover:bg-purple-600",
};

// For type safety
type BookingStatus = keyof typeof statusColors;

// Simple proposal form component (extracted for clarity)
function ProposalForm({ 
  booking, 
  onClose,
  onSubmitSuccess
}: {
  booking: any;
  onClose: () => void;
  onSubmitSuccess: () => void;
}) {
  const [proposedPrice, setProposedPrice] = useState("");
  const [proposedShipmentType, setProposedShipmentType] = useState(booking.requestedShipmentType || "standard");
  const [estimatedPickupDate, setEstimatedPickupDate] = useState("");
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState("");
  const [carrier, setCarrier] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [notes, setNotes] = useState("");

  const { toast } = useToast();
  const { t } = useLanguage();

  // Create proposal mutation
  const createProposalMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/shipment-proposals", data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create proposal");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: t("booking.proposal_created", "Proposal Created"),
        description: t(
          "booking.proposal_created_description",
          "Your price proposal has been submitted to the customer."
        ),
      });
      onClose();
      onSubmitSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: t("booking.proposal_create_error", "Error Creating Proposal"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!proposedPrice || !estimatedDeliveryDate) {
      toast({
        title: t("booking.missing_fields", "Missing Required Fields"),
        description: t(
          "booking.please_fill_required",
          "Please fill in all required fields."
        ),
        variant: "destructive",
      });
      return;
    }

    createProposalMutation.mutate({
      bookingId: booking.id,
      proposedShipmentType,
      proposedPrice: parseFloat(proposedPrice),
      estimatedPickupDate: estimatedPickupDate || null,
      estimatedDeliveryDate,
      carrier: carrier || null,
      vehicleType: vehicleType || null,
      notes: notes || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="proposedPrice">
            {t("booking.proposed_price", "Proposed Price")} *
          </Label>
          <Input
            id="proposedPrice"
            type="number"
            min="0"
            step="0.01"
            value={proposedPrice}
            onChange={(e) => setProposedPrice(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <Label htmlFor="proposedShipmentType">
            {t("booking.shipment_type", "Shipment Type")} *
          </Label>
          <Select 
            value={proposedShipmentType} 
            onValueChange={setProposedShipmentType}
          >
            <SelectTrigger id="proposedShipmentType">
              <SelectValue placeholder={t("booking.select_shipment_type", "Select shipment type")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">{t("booking.standard", "Standard")}</SelectItem>
              <SelectItem value="express">{t("booking.express", "Express")}</SelectItem>
              <SelectItem value="priority">{t("booking.priority", "Priority")}</SelectItem>
              <SelectItem value="economy">{t("booking.economy", "Economy")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="estimatedPickupDate">
            {t("booking.estimated_pickup", "Estimated Pickup Date")}
          </Label>
          <Input
            id="estimatedPickupDate"
            type="date"
            value={estimatedPickupDate}
            onChange={(e) => setEstimatedPickupDate(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="estimatedDeliveryDate">
            {t("booking.estimated_delivery", "Estimated Delivery Date")} *
          </Label>
          <Input
            id="estimatedDeliveryDate"
            type="date"
            value={estimatedDeliveryDate}
            onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="carrier">
            {t("booking.carrier", "Carrier")}
          </Label>
          <Input
            id="carrier"
            type="text"
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            placeholder={t("booking.carrier_placeholder", "e.g., FreightMind Express")}
          />
        </div>

        <div>
          <Label htmlFor="vehicleType">
            {t("booking.vehicle_type", "Vehicle Type")}
          </Label>
          <Input
            id="vehicleType"
            type="text"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            placeholder={t("booking.vehicle_type_placeholder", "e.g., Box Truck")}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">
          {t("booking.notes", "Notes to Customer")}
        </Label>
        <Input
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t("booking.notes_placeholder", "Any additional information for the customer")}
        />
      </div>

      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button type="submit" disabled={createProposalMutation.isPending}>
          {createProposalMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {t("booking.submit_proposal", "Submit Proposal")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ShipmentBookingsFeedPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isCreateProposalOpen, setIsCreateProposalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  // Get all bookings (admin/warehouse staff) with enhanced fetch using apiRequest
  const { 
    data: bookingsResponse, 
    isLoading: isBookingsLoading,
    error: bookingsError,
    refetch: refetchBookings
  } = useQuery({
    queryKey: ["/api/admin/shipment-bookings", page, statusFilter],
    queryFn: async () => {
      try {
        // Add cache-busting timestamp and proper credentials
        const timestamp = new Date().getTime();
        const url = `/api/admin/shipment-bookings?page=${page}&limit=10${statusFilter !== 'all' ? `&status=${statusFilter}` : ''}&_=${timestamp}`;
        
        console.log("Fetching bookings from:", url);
        
        // Use apiRequest for consistent handling with credentials
        const response = await apiRequest("GET", url);
        
        console.log("Bookings response status:", response.status);
        
        // Request was unauthorized - likely session issue
        if (response.status === 401) {
          console.error("Unauthorized access to bookings endpoint");
          throw new Error("You are not authorized to view this information. Please log in again.");
        }
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Error response:", errorData);
          throw new Error(`Error fetching bookings: ${errorData.message || response.statusText}`);
        }
        
        const data = await response.json();
        console.log("Bookings data received:", data);
        
        // Make sure we have the expected data structure
        if (!data || (data.data && !Array.isArray(data.data))) {
          console.warn("Unexpected data format:", data);
          return { data: [], pagination: { total: 0, page: 1, pages: 1, limit: 10 } };
        }
        
        return data;
      } catch (error) {
        console.error("Error in bookings query:", error);
        throw error;
      }
    },
    // Add proper retry behavior
    retry: 1,
    retryDelay: 1000,
    // Refresh when window regains focus
    refetchOnWindowFocus: true,
    // Keep data fresh
    staleTime: 30000,
  });

  const bookings = bookingsResponse?.data || [];
  const pagination = bookingsResponse?.pagination || { total: 0, page: 1, pages: 1, limit: 10 };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1); // Reset to first page when filter changes
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= pagination.pages) {
      setPage(newPage);
    }
  };

  const handleViewDetails = (booking: any) => {
    setSelectedBooking(booking);
    setIsDetailsOpen(true);
  };

  const handleCreateProposal = (booking: any) => {
    setSelectedBooking(booking);
    setIsCreateProposalOpen(true);
  };

  const handleProposalSubmitSuccess = () => {
    refetchBookings();
  };

  // Format the status for display
  const formatStatus = (status: string) => {
    switch (status) {
      case 'pending': return t("booking.status_pending", "Pending");
      case 'offered': return t("booking.status_offered", "Offers Available");
      case 'approved': return t("booking.status_approved", "Approved");
      case 'cancelled': return t("booking.status_cancelled", "Cancelled");
      case 'expired': return t("booking.status_expired", "Expired");
      case 'completed': return t("booking.status_completed", "Completed");
      default: return status;
    }
  };

  // Icons for each booking detail
  const DetailItem = ({ icon: Icon, label, value }: { icon: LucideIcon, label: string, value: React.ReactNode }) => (
    <div className="flex items-start space-x-2 mb-2">
      <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-sm text-muted-foreground">{value}</p>
      </div>
    </div>
  );

  if (isBookingsLoading) {
    return (
      <div className="container max-w-6xl mx-auto py-10">
        <div className="flex flex-col items-center justify-center py-10">
          <Loader2 className="mr-2 h-8 w-8 animate-spin" />
          <p>{t("booking.loading_bookings", "Loading bookings...")}</p>
        </div>
      </div>
    );
  }

  // If there's an error loading bookings
  if (bookingsError) {
    return (
      <div className="container max-w-6xl mx-auto py-10">
        <Alert variant="destructive">
          <AlertTitle>{t("booking.error_loading", "Error Loading Bookings")}</AlertTitle>
          <AlertDescription>
            {(bookingsError as Error).message || t("booking.error_loading_description", "There was an error loading bookings. Please try again later.")}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button onClick={() => refetchBookings()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("common.retry", "Retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold">
          {t("booking.shipment_bookings_feed", "Shipment Bookings Feed")}
        </h1>
        
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full md:w-auto">
          <div className="flex items-center space-x-1">
            <Filter className="h-4 w-4 mr-1" />
            <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t("booking.filter_by_status", "Filter by Status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("booking.all_statuses", "All Statuses")}</SelectItem>
                <SelectItem value="pending">{t("booking.status_pending", "Pending")}</SelectItem>
                <SelectItem value="offered">{t("booking.status_offered", "Offered")}</SelectItem>
                <SelectItem value="approved">{t("booking.status_approved", "Approved")}</SelectItem>
                <SelectItem value="cancelled">{t("booking.status_cancelled", "Cancelled")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button variant="outline" onClick={() => refetchBookings()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("common.refresh", "Refresh")}
          </Button>
        </div>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              {statusFilter === 'all'
                ? t("booking.no_bookings", "No shipment booking requests found.")
                : t("booking.no_bookings_with_status", "No shipment booking requests with status: {{status}}", {
                    status: formatStatus(statusFilter)
                  })}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("booking.id", "ID")}</TableHead>
                    <TableHead>{t("booking.customer", "Customer")}</TableHead>
                    <TableHead>{t("booking.route", "Route")}</TableHead>
                    <TableHead>{t("booking.shipment_type", "Type")}</TableHead>
                    <TableHead>{t("booking.status", "Status")}</TableHead>
                    <TableHead>{t("booking.date", "Date")}</TableHead>
                    <TableHead className="text-right">{t("common.actions", "Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking: any) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">#{booking.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {booking.contactName || t("booking.unknown_customer", "Unknown")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[180px] truncate" title={`${booking.origin} to ${booking.destination}`}>
                          <span className="font-medium">{booking.origin.split(',')[0]}</span> → <span className="font-medium">{booking.destination.split(',')[0]}</span>
                        </div>
                      </TableCell>
                      <TableCell>{booking.requestedShipmentType}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[booking.status as BookingStatus] || "bg-gray-500"}>
                          {formatStatus(booking.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <LocalizedValues.Date date={booking.createdAt} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewDetails(booking)}
                          >
                            <Info className="h-4 w-4 mr-1" />
                            {t("common.details", "Details")}
                          </Button>
                          
                          {booking.status === 'pending' && (
                            <Button 
                              variant="default" 
                              size="sm"
                              onClick={() => handleCreateProposal(booking)}
                            >
                              <PenSquare className="h-4 w-4 mr-1" />
                              {t("booking.make_offer", "Make Offer")}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          <div className="mt-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => handlePageChange(page - 1)}
                    className={page <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  const pageNum = i + 1;
                  // If we have more than 5 pages, show ellipsis and last page
                  if (pagination.pages > 5 && i === 3) {
                    return (
                      <PaginationItem key="ellipsis">
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  // If we have more than 5 pages, show first few and last page
                  if (pagination.pages > 5 && i === 4) {
                    return (
                      <PaginationItem key={pagination.pages}>
                        <PaginationLink 
                          onClick={() => handlePageChange(pagination.pages)}
                          isActive={page === pagination.pages}
                        >
                          {pagination.pages}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  }
                  // Otherwise show regular page numbers
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink 
                        onClick={() => handlePageChange(pageNum)}
                        isActive={page === pageNum}
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => handlePageChange(page + 1)}
                    className={page >= pagination.pages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      )}

      {/* Booking Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {t("booking.booking_details", "Booking Details")} #{selectedBooking.id}
                </DialogTitle>
                <DialogDescription>
                  <Badge className={statusColors[selectedBooking.status as BookingStatus] || "bg-gray-500"}>
                    {formatStatus(selectedBooking.status)}
                  </Badge>
                  <p className="mt-2">
                    <Clock className="inline-block h-4 w-4 mr-1" />
                    <LocalizedValues.Date date={selectedBooking.createdAt} />
                  </p>
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {t("booking.shipment_information", "Shipment Information")}
                  </h3>
                  
                  <DetailItem 
                    icon={MapPin} 
                    label={t("booking.origin", "Origin")} 
                    value={selectedBooking.origin} 
                  />
                  
                  <DetailItem 
                    icon={MapPin} 
                    label={t("booking.destination", "Destination")} 
                    value={selectedBooking.destination} 
                  />
                  
                  <DetailItem 
                    icon={Package} 
                    label={t("booking.items", "Items")} 
                    value={selectedBooking.items || t("booking.not_specified", "Not specified")} 
                  />
                  
                  <DetailItem 
                    icon={Scale} 
                    label={t("booking.weight", "Weight")} 
                    value={selectedBooking.weight ? `${selectedBooking.weight} kg` : t("booking.not_specified", "Not specified")} 
                  />
                  
                  <DetailItem 
                    icon={Truck} 
                    label={t("booking.shipment_type", "Requested Shipment Type")} 
                    value={selectedBooking.requestedShipmentType} 
                  />
                  
                  {selectedBooking.dimensions && (
                    <DetailItem 
                      icon={Package} 
                      label={t("booking.dimensions", "Dimensions")} 
                      value={selectedBooking.dimensions} 
                    />
                  )}
                  
                  {selectedBooking.specialRequirements && (
                    <DetailItem 
                      icon={Info} 
                      label={t("booking.special_requirements", "Special Requirements")} 
                      value={selectedBooking.specialRequirements} 
                    />
                  )}
                  
                  {selectedBooking.estimatedValue && (
                    <DetailItem 
                      icon={Info} 
                      label={t("booking.estimated_value", "Estimated Value")} 
                      value={
                        <LocalizedValues.Currency 
                          value={selectedBooking.estimatedValue} 
                        />
                      } 
                    />
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {t("booking.customer_information", "Customer Information")}
                  </h3>
                  
                  {selectedBooking.contactName && (
                    <DetailItem 
                      icon={User} 
                      label={t("booking.contact_name", "Contact Name")} 
                      value={selectedBooking.contactName} 
                    />
                  )}
                  
                  {selectedBooking.contactPhone && (
                    <DetailItem 
                      icon={User} 
                      label={t("booking.contact_phone", "Contact Phone")} 
                      value={selectedBooking.contactPhone} 
                    />
                  )}
                  
                  {selectedBooking.contactEmail && (
                    <DetailItem 
                      icon={User} 
                      label={t("booking.contact_email", "Contact Email")} 
                      value={selectedBooking.contactEmail} 
                    />
                  )}
                  
                  {selectedBooking.requestedPickupDate && (
                    <DetailItem 
                      icon={Calendar} 
                      label={t("booking.requested_pickup", "Requested Pickup Date")} 
                      value={<LocalizedValues.Date date={selectedBooking.requestedPickupDate} />} 
                    />
                  )}
                  
                  {selectedBooking.requestedDeliveryDate && (
                    <DetailItem 
                      icon={Calendar} 
                      label={t("booking.requested_delivery", "Requested Delivery Date")} 
                      value={<LocalizedValues.Date date={selectedBooking.requestedDeliveryDate} />} 
                    />
                  )}
                  
                  {selectedBooking.budgetRange && (
                    <DetailItem 
                      icon={Info} 
                      label={t("booking.budget_range", "Budget Range")} 
                      value={selectedBooking.budgetRange} 
                    />
                  )}
                </div>
              </div>
              
              <DialogFooter className="mt-6">
                {selectedBooking.status === 'pending' && (
                  <Button 
                    onClick={() => {
                      setIsDetailsOpen(false);
                      setIsCreateProposalOpen(true);
                    }}
                  >
                    <PenSquare className="h-4 w-4 mr-2" />
                    {t("booking.make_offer", "Make Offer")}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Proposal Dialog */}
      <Dialog open={isCreateProposalOpen} onOpenChange={setIsCreateProposalOpen}>
        <DialogContent className="max-w-3xl">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {t("booking.create_proposal", "Create Pricing Proposal")}
                </DialogTitle>
                <DialogDescription>
                  {t("booking.create_proposal_description", "Create a pricing proposal for shipment from {{origin}} to {{destination}}.", {
                    origin: selectedBooking.origin.split(',')[0],
                    destination: selectedBooking.destination.split(',')[0]
                  })}
                </DialogDescription>
              </DialogHeader>

              <ProposalForm 
                booking={selectedBooking} 
                onClose={() => setIsCreateProposalOpen(false)}
                onSubmitSuccess={handleProposalSubmitSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}