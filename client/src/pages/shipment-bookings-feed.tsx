import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";

// Components and UI
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle
} from "@/components/ui/dialog";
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
  Filter,
  Heart,
  MessageCircle,
  Share,
  Bookmark,
  MoreHorizontal,
  ArrowRight,
  DollarSign,
  TrendingUp,
  Eye,
  UserCheck
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";

// Define booking status badge colors with X/Twitter style
const statusColors = {
  pending: "bg-gradient-to-r from-yellow-400 to-orange-500 text-white",
  offered: "bg-gradient-to-r from-blue-500 to-blue-600 text-white",
  approved: "bg-gradient-to-r from-green-500 to-emerald-600 text-white",
  cancelled: "bg-gradient-to-r from-red-500 to-red-600 text-white",
  expired: "bg-gradient-to-r from-gray-500 to-gray-600 text-white",
  completed: "bg-gradient-to-r from-purple-500 to-purple-600 text-white",
};

// For type safety
type BookingStatus = keyof typeof statusColors;

// Social media style engagement animations
const EngagementButton = ({ 
  icon: Icon, 
  count, 
  active = false, 
  onClick, 
  className = "",
  activeColor = "text-red-500"
}: {
  icon: LucideIcon;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  activeColor?: string;
}) => (
  <button
    onClick={onClick}
    className={`
      group flex items-center space-x-1 px-3 py-1.5 rounded-full transition-all duration-200 
      hover:bg-muted/50 active:scale-95 ${className}
      ${active ? activeColor : 'text-muted-foreground hover:text-foreground'}
    `}
  >
    <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${active ? activeColor : ''}`} />
    {count !== undefined && (
      <span className="text-sm font-medium min-w-[20px] text-left">
        {count > 999 ? `${(count / 1000).toFixed(1)}k` : count}
      </span>
    )}
  </button>
);

// Beautiful gradient avatar for users
const UserAvatar = ({ user, size = "default" }: { user?: any; size?: "sm" | "default" | "lg" }) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    default: "h-10 w-10", 
    lg: "h-12 w-12"
  };
  
  const gradients = [
    "from-pink-500 to-rose-500",
    "from-blue-500 to-cyan-500", 
    "from-green-500 to-emerald-500",
    "from-purple-500 to-violet-500",
    "from-orange-500 to-red-500",
    "from-teal-500 to-blue-500"
  ];
  
  const userGradient = gradients[(user?.id || 0) % gradients.length];
  
  return (
    <Avatar className={sizeClasses[size]}>
      <AvatarImage src={user?.avatar} />
      <AvatarFallback className={`bg-gradient-to-br ${userGradient} text-white font-semibold`}>
        {user?.username ? user.username.slice(0, 2).toUpperCase() : 'FM'}
      </AvatarFallback>
    </Avatar>
  );
};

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
    <div className="min-h-screen bg-background">
      {/* Header section with Twitter-like styling */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Package className="h-6 w-6 text-primary" />
                Shipment Feed
              </h1>
              <p className="text-sm text-muted-foreground">
                {bookings.length} active bookings
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Posts</SelectItem>
                  <SelectItem value="pending">🟡 Pending</SelectItem>
                  <SelectItem value="offered">🔵 Offered</SelectItem>
                  <SelectItem value="approved">🟢 Approved</SelectItem>
                  <SelectItem value="cancelled">🔴 Cancelled</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="ghost" size="sm" onClick={() => refetchBookings()}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Feed container */}
      <div className="container max-w-2xl mx-auto px-4 py-6 space-y-4">
        {bookings.length === 0 ? (
          <Card className="border-none shadow-none">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No bookings yet</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                {statusFilter === 'all'
                  ? "New shipment requests will appear here"
                  : `No shipments with ${formatStatus(statusFilter)} status`}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {bookings.map((booking: any) => (
              <Card key={booking.id} className="overflow-hidden border border-border/50 hover:border-border transition-colors duration-200 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-0">
                  {/* Post header */}
                  <div className="flex items-start justify-between p-4 pb-3">
                    <div className="flex items-start space-x-3">
                      <UserAvatar user={{ id: booking.userId, username: booking.username || 'Customer' }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-sm truncate">
                            {booking.username || 'Anonymous Customer'}
                          </h3>
                          <UserCheck className="h-4 w-4 text-blue-500" />
                          <Badge 
                            variant="secondary" 
                            className={`text-xs px-2 py-0.5 ${statusColors[booking.status as BookingStatus] || "bg-gray-500"}`}
                          >
                            {formatStatus(booking.status)}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {booking.createdAt ? format(new Date(booking.createdAt), 'MMM d, h:mm a') : 'Just now'} • Booking #{booking.id}
                        </p>
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Post content */}
                  <div className="px-4 pb-3">
                    <div className="space-y-3">
                      {/* Route information */}
                      <div className="bg-muted/30 rounded-lg p-3 border border-border/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">Route</span>
                          <div className="flex items-center gap-1">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm capitalize">
                              {booking.requestedShipmentType?.replace('_', ' ') || 'Standard'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{booking.origin}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{booking.destination}</p>
                          </div>
                        </div>
                      </div>

                      {/* Additional details */}
                      {(booking.weight || booking.estimatedValue || booking.specialRequirements) && (
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {booking.weight && (
                            <div className="flex items-center space-x-2">
                              <Scale className="h-4 w-4 text-muted-foreground" />
                              <span>{booking.weight} kg</span>
                            </div>
                          )}
                          {booking.estimatedValue && (
                            <div className="flex items-center space-x-2">
                              <DollarSign className="h-4 w-4 text-muted-foreground" />
                              <span>${booking.estimatedValue?.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {booking.specialRequirements && (
                        <p className="text-sm text-muted-foreground bg-muted/20 rounded p-2 border-l-2 border-primary/30">
                          💬 {booking.specialRequirements}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Engagement bar */}
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
                    <div className="flex items-center space-x-1">
                      <EngagementButton 
                        icon={Eye} 
                        count={Math.floor(Math.random() * 50) + 10}
                        onClick={() => handleViewDetails(booking)}
                      />
                      <EngagementButton 
                        icon={MessageCircle} 
                        count={Math.floor(Math.random() * 5)}
                      />
                      <EngagementButton 
                        icon={TrendingUp} 
                        count={Math.floor(Math.random() * 3)}
                        activeColor="text-green-500"
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <EngagementButton icon={Share} />
                      <EngagementButton icon={Bookmark} />
                      {booking.status === 'pending' && (
                        <Button 
                          size="sm" 
                          className="ml-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                          onClick={() => handleCreateProposal(booking)}
                        >
                          <PenSquare className="h-4 w-4 mr-1" />
                          Make Offer
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Load more button */}
            {pagination.pages > page && (
              <div className="flex justify-center py-6">
                <Button 
                  variant="outline" 
                  onClick={() => handlePageChange(page + 1)}
                  className="w-full max-w-xs"
                >
                  Load more bookings
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>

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