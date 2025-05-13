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
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/language-context";
import { LocalizedValues } from "@/components/i18n/LocalizedValues";
import { Loader2, Truck, CheckCircle, XCircle, Calendar, MapPin, Info, Clock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Separator } from "@/components/ui/separator";

// Define booking status badge colors
const statusColors = {
  pending: "bg-yellow-500 hover:bg-yellow-600",
  offered: "bg-blue-500 hover:bg-blue-600",
  approved: "bg-green-500 hover:bg-green-600",
  cancelled: "bg-red-500 hover:bg-red-600",
  expired: "bg-gray-500 hover:bg-gray-600",
  completed: "bg-purple-500 hover:bg-purple-600",
};

const proposalStatusColors = {
  pending: "bg-blue-500 hover:bg-blue-600",
  accepted: "bg-green-500 hover:bg-green-600",
  rejected: "bg-red-500 hover:bg-red-600",
  expired: "bg-gray-500 hover:bg-gray-600",
};

// For type safety
type BookingStatus = keyof typeof statusColors;
type ProposalStatus = keyof typeof proposalStatusColors;

export default function MyBookingsPage() {
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [selectedProposal, setSelectedProposal] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isProposalDetailsOpen, setIsProposalDetailsOpen] = useState(false);
  const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  // Check if user is authenticated
  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ["/api/user"],
    retry: false,
  });

  // Fetch bookings
  const { 
    data: bookings, 
    isLoading: isBookingsLoading,
    error: bookingsError,
    refetch: refetchBookings
  } = useQuery({
    queryKey: ["/api/shipment-bookings"],
    enabled: !!user,
  });

  // Accept proposal mutation
  const acceptProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      const response = await apiRequest("POST", `/api/shipment-bookings/accept-proposal/${proposalId}`, {});
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to accept proposal");
      }
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: t("booking.proposal_accepted", "Proposal Accepted"),
        description: t(
          "booking.proposal_accepted_description",
          "The proposal has been accepted and your shipment has been created."
        ),
      });
      setIsProposalDetailsOpen(false);
      // Refresh bookings data
      refetchBookings();
      // Navigate to shipment details if available
      if (data && data.shipment && data.shipment.id) {
        navigate(`/shipments/${data.shipment.id}`);
      }
    },
    onError: (error: Error) => {
      toast({
        title: t("booking.proposal_accept_error", "Error Accepting Proposal"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reject proposal mutation
  const rejectProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      const response = await apiRequest("POST", `/api/shipment-bookings/reject-proposal/${proposalId}`, {});
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reject proposal");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: t("booking.proposal_rejected", "Proposal Rejected"),
        description: t(
          "booking.proposal_rejected_description",
          "The proposal has been rejected. You can wait for other proposals or create a new booking."
        ),
      });
      setIsProposalDetailsOpen(false);
      // Refresh bookings data
      refetchBookings();
    },
    onError: (error: Error) => {
      toast({
        title: t("booking.proposal_reject_error", "Error Rejecting Proposal"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Cancel booking mutation
  const cancelBookingMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      const response = await apiRequest("PATCH", `/api/shipment-bookings/${bookingId}`, { status: "cancelled" });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to cancel booking");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: t("booking.cancelled", "Booking Cancelled"),
        description: t(
          "booking.cancelled_description",
          "Your booking request has been cancelled successfully."
        ),
      });
      setIsConfirmCancelOpen(false);
      setIsDetailsOpen(false);
      // Refresh bookings data
      refetchBookings();
    },
    onError: (error: Error) => {
      toast({
        title: t("booking.cancel_error", "Error Cancelling Booking"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleViewDetails = (booking: any) => {
    setSelectedBooking(booking);
    setIsDetailsOpen(true);
  };

  const handleViewProposal = (proposal: any) => {
    setSelectedProposal(proposal);
    setIsProposalDetailsOpen(true);
  };

  const handleConfirmCancel = (booking: any) => {
    setSelectedBooking(booking);
    setIsConfirmCancelOpen(true);
  };

  const handleCancelBooking = () => {
    if (selectedBooking) {
      cancelBookingMutation.mutate(selectedBooking.id);
    }
  };

  const handleAcceptProposal = (proposalId: number) => {
    acceptProposalMutation.mutate(proposalId);
  };

  const handleRejectProposal = (proposalId: number) => {
    rejectProposalMutation.mutate(proposalId);
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        <p>{t("common.loading", "Loading...")}</p>
      </div>
    );
  }

  // If user is not authenticated, show login message
  if (!user) {
    return (
      <div className="container max-w-4xl mx-auto py-10">
        <Alert>
          <AlertTitle>{t("auth.login_required", "Login Required")}</AlertTitle>
          <AlertDescription>
            {t(
              "auth.login_to_view_bookings",
              "You need to be logged in to view your bookings. Please log in and try again."
            )}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button onClick={() => navigate("/login")}>
            {t("auth.login", "Log In")}
          </Button>
        </div>
      </div>
    );
  }

  // If bookings are loading
  if (isBookingsLoading) {
    return (
      <div className="container max-w-6xl mx-auto py-10">
        <div className="flex flex-col items-center justify-center py-10">
          <Loader2 className="mr-2 h-8 w-8 animate-spin" />
          <p>{t("booking.loading_bookings", "Loading your bookings...")}</p>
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
            {(bookingsError as Error).message || t("booking.error_loading_description", "There was an error loading your bookings. Please try again later.")}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button onClick={() => refetchBookings()}>
            {t("common.retry", "Retry")}
          </Button>
        </div>
      </div>
    );
  }

  // Get active and past bookings
  const bookingsData: any[] = Array.isArray(bookings) 
    ? bookings 
    : (bookings && typeof bookings === 'object' && bookings !== null && 'data' in bookings 
        ? (bookings.data as any[]) 
        : []);
  
  const activeBookings = bookingsData.filter((booking: any) => 
    booking && booking.status && ['pending', 'offered'].includes(booking.status)
  );
  
  const completedBookings = bookingsData.filter((booking: any) => 
    booking && booking.status && ['approved', 'cancelled', 'expired', 'completed'].includes(booking.status)
  );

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

  const formatProposalStatus = (status: string) => {
    switch (status) {
      case 'pending': return t("booking.proposal_status_pending", "Pending");
      case 'accepted': return t("booking.proposal_status_accepted", "Accepted");
      case 'rejected': return t("booking.proposal_status_rejected", "Rejected");
      case 'expired': return t("booking.proposal_status_expired", "Expired");
      default: return status;
    }
  };

  // Count pending proposals for a booking
  const countPendingProposals = (booking: any) => {
    if (!booking.proposals) return 0;
    return booking.proposals.filter((p: any) => p.status === 'pending').length;
  };

  return (
    <div className="container max-w-6xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          {t("booking.my_bookings", "My Bookings")}
        </h1>
        <Button onClick={() => navigate("/shipment-booking")}>
          {t("booking.new_booking", "New Booking")}
        </Button>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="active">
            {t("booking.active_bookings", "Active Bookings")} ({activeBookings.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            {t("booking.completed_bookings", "Completed Bookings")} ({completedBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {activeBookings.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <Truck className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  {t("booking.no_active_bookings", "You don't have any active booking requests.")}
                </p>
                <Button onClick={() => navigate("/shipment-booking")}>
                  {t("booking.create_booking", "Create a Booking")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeBookings.map((booking: any) => (
                <Card key={booking.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          {t("booking.from_to", "From {{origin}} to {{destination}}", {
                            origin: booking.origin.split(',')[0],
                            destination: booking.destination.split(',')[0],
                          })}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            <LocalizedValues.Date date={booking.scheduledDate} />
                          </div>
                        </CardDescription>
                      </div>
                      <Badge className={statusColors[booking.status as BookingStatus] || "bg-gray-500"}>
                        {formatStatus(booking.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm">
                          <span className="font-medium">{t("booking.shipment_type", "Shipment Type")}:</span>{" "}
                          {booking.shipmentType}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">{t("booking.weight", "Weight")}:</span>{" "}
                          <LocalizedValues.Number value={booking.weight} /> kg
                        </p>
                      </div>
                      {booking.status === 'offered' && countPendingProposals(booking) > 0 && (
                        <Alert className="p-2 mt-2">
                          <div className="flex items-center">
                            <Info className="h-4 w-4 mr-1" />
                            <p className="text-sm">
                              {t("booking.proposals_available", "{{count}} Proposals Available", {
                                count: countPendingProposals(booking)
                              })}
                            </p>
                          </div>
                        </Alert>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="pt-2 flex justify-between border-t">
                    <Button variant="outline" onClick={() => handleViewDetails(booking)}>
                      {t("common.view_details", "View Details")}
                    </Button>
                    {booking.status === 'pending' || booking.status === 'offered' ? (
                      <Button 
                        variant="destructive" 
                        onClick={() => handleConfirmCancel(booking)}
                        disabled={cancelBookingMutation.isPending}
                      >
                        {cancelBookingMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {t("common.cancel", "Cancel")}
                      </Button>
                    ) : null}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedBookings.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {t("booking.no_completed_bookings", "You don't have any completed booking requests yet.")}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{t("booking.booking_history", "Booking History")}</CardTitle>
                <CardDescription>
                  {t("booking.booking_history_description", "All your completed, approved, and cancelled bookings")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("booking.origin_destination", "Origin - Destination")}</TableHead>
                      <TableHead>{t("booking.date", "Date")}</TableHead>
                      <TableHead>{t("booking.type", "Type")}</TableHead>
                      <TableHead>{t("common.status", "Status")}</TableHead>
                      <TableHead>{t("common.actions", "Actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedBookings.map((booking: any) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">
                          {booking.origin.split(',')[0]} → {booking.destination.split(',')[0]}
                        </TableCell>
                        <TableCell><LocalizedValues.Date date={booking.scheduledDate} /></TableCell>
                        <TableCell className="capitalize">{booking.shipmentType}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[booking.status as BookingStatus] || "bg-gray-500"}>
                            {formatStatus(booking.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleViewDetails(booking)}
                          >
                            {t("common.details", "Details")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Booking Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("booking.booking_details", "Booking Details")}</DialogTitle>
            <DialogDescription>
              {t("booking.booking_details_id", "Booking ID: {{id}}", { id: selectedBooking?.id })}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium">{t("booking.origin", "Origin")}</h3>
                  <p className="mt-1">{selectedBooking.origin}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.destination", "Destination")}</h3>
                  <p className="mt-1">{selectedBooking.destination}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.scheduled_date", "Scheduled Date")}</h3>
                  <p className="mt-1"><LocalizedValues.Date date={selectedBooking.scheduledDate} /></p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.status", "Status")}</h3>
                  <Badge className={`mt-1 ${statusColors[selectedBooking.status as BookingStatus] || "bg-gray-500"}`}>
                    {formatStatus(selectedBooking.status)}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.shipment_type", "Shipment Type")}</h3>
                  <p className="mt-1 capitalize">{selectedBooking.shipmentType}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.weight_dimensions", "Weight & Dimensions")}</h3>
                  <p className="mt-1">
                    <LocalizedValues.Number value={selectedBooking.weight} /> kg
                    {selectedBooking.dimensions && ` | ${selectedBooking.dimensions}`}
                  </p>
                </div>
                {selectedBooking.specialRequirements && (
                  <div className="col-span-2">
                    <h3 className="text-sm font-medium">{t("booking.special_requirements", "Special Requirements")}</h3>
                    <p className="mt-1">{selectedBooking.specialRequirements}</p>
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-medium">{t("booking.created_date", "Created On")}</h3>
                  <p className="mt-1"><LocalizedValues.Date date={selectedBooking.createdAt} dateOptions={{ dateStyle: "medium" }} /></p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.estimated_value", "Estimated Value")}</h3>
                  <p className="mt-1"><LocalizedValues.Currency value={selectedBooking.estimatedValue} /></p>
                </div>
              </div>

              {/* Display proposals if they exist */}
              {selectedBooking.proposals && selectedBooking.proposals.length > 0 && (
                <div className="mt-6">
                  <Separator className="my-4" />
                  <h3 className="text-lg font-semibold mb-2">{t("booking.proposals", "Proposals")}</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("booking.carrier", "Carrier")}</TableHead>
                        <TableHead>{t("booking.proposed_price", "Price")}</TableHead>
                        <TableHead>{t("booking.delivery_date", "Delivery Date")}</TableHead>
                        <TableHead>{t("common.status", "Status")}</TableHead>
                        <TableHead>{t("common.actions", "Actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedBooking.proposals.map((proposal: any) => (
                        <TableRow key={proposal.id}>
                          <TableCell>{proposal.carrierName || "FreightMind"}</TableCell>
                          <TableCell><LocalizedValues.Currency value={proposal.proposedPrice} /></TableCell>
                          <TableCell><LocalizedValues.Date date={proposal.estimatedDeliveryDate} /></TableCell>
                          <TableCell>
                            <Badge className={proposalStatusColors[proposal.status as ProposalStatus] || "bg-gray-500"}>
                              {formatProposalStatus(proposal.status)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {proposal.status === 'pending' ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewProposal(proposal)}
                              >
                                {t("common.view", "View")}
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled
                              >
                                {formatProposalStatus(proposal.status)}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              {t("common.close", "Close")}
            </Button>
            {selectedBooking?.status === 'approved' && (
              <Button onClick={() => navigate(`/shipments`)}>
                {t("booking.view_shipment", "View Shipment")}
              </Button>
            )}
            {(selectedBooking?.status === 'pending' || selectedBooking?.status === 'offered') && (
              <Button 
                variant="destructive" 
                onClick={() => handleConfirmCancel(selectedBooking)}
                disabled={cancelBookingMutation.isPending}
              >
                {cancelBookingMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("common.cancel_booking", "Cancel Booking")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Proposal Details Dialog */}
      <Dialog open={isProposalDetailsOpen} onOpenChange={setIsProposalDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("booking.proposal_details", "Proposal Details")}</DialogTitle>
            <DialogDescription>
              {t("booking.proposal_details_id", "Proposal ID: {{id}}", { id: selectedProposal?.id })}
            </DialogDescription>
          </DialogHeader>

          {selectedProposal && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium">{t("booking.carrier", "Carrier")}</h3>
                  <p className="mt-1">{selectedProposal.carrierName || "FreightMind"}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.proposed_price", "Proposed Price")}</h3>
                  <p className="mt-1 text-lg font-bold">
                    <LocalizedValues.Currency value={selectedProposal.proposedPrice} />
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.shipment_type", "Shipment Type")}</h3>
                  <p className="mt-1 capitalize">{selectedProposal.proposedShipmentType}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.vehicle_type", "Vehicle Type")}</h3>
                  <p className="mt-1 capitalize">{selectedProposal.vehicleType || t("booking.standard_vehicle", "Standard")}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.pickup_date", "Pickup Date")}</h3>
                  <p className="mt-1"><LocalizedValues.Date date={selectedProposal.estimatedPickupDate} /></p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.delivery_date", "Estimated Delivery")}</h3>
                  <p className="mt-1"><LocalizedValues.Date date={selectedProposal.estimatedDeliveryDate} /></p>
                </div>
                {selectedProposal.notes && (
                  <div className="col-span-2">
                    <h3 className="text-sm font-medium">{t("booking.proposal_notes", "Proposal Notes")}</h3>
                    <p className="mt-1">{selectedProposal.notes}</p>
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-medium">{t("booking.expires_at", "Offer Expires")}</h3>
                  <p className="mt-1 flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <LocalizedValues.Date date={selectedProposal.expiresAt} dateTimeFormat="medium" />
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium">{t("booking.insurance_included", "Insurance Included")}</h3>
                  <p className="mt-1">
                    {selectedProposal.includesInsurance ? 
                      t("common.yes", "Yes") : 
                      t("common.no", "No")}
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex space-x-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsProposalDetailsOpen(false)}
            >
              {t("common.close", "Close")}
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => selectedProposal && handleRejectProposal(selectedProposal.id)}
              disabled={rejectProposalMutation.isPending}
            >
              {rejectProposalMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("booking.reject_proposal", "Reject")}
            </Button>
            <Button 
              variant="default" 
              onClick={() => selectedProposal && handleAcceptProposal(selectedProposal.id)}
              disabled={acceptProposalMutation.isPending}
            >
              {acceptProposalMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("booking.accept_proposal", "Accept")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Cancel Dialog */}
      <Dialog open={isConfirmCancelOpen} onOpenChange={setIsConfirmCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("booking.confirm_cancel", "Confirm Cancellation")}</DialogTitle>
            <DialogDescription>
              {t("booking.confirm_cancel_description", "Are you sure you want to cancel this booking request? This action cannot be undone.")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex space-x-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsConfirmCancelOpen(false)}
            >
              {t("common.no_keep_it", "No, Keep It")}
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCancelBooking}
              disabled={cancelBookingMutation.isPending}
            >
              {cancelBookingMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("common.yes_cancel", "Yes, Cancel")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}