import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import {
  Package, RefreshCw, Eye, MessageCircle, TrendingUp, Share, Bookmark,
  PenSquare, MoreHorizontal, ArrowRight, Scale, DollarSign, UserCheck
} from "lucide-react";

// Avatar component for users
const UserAvatar = ({ user }: { user: { id: number; username: string } }) => {
  const colors = [
    'bg-gradient-to-br from-blue-400 to-blue-600',
    'bg-gradient-to-br from-purple-400 to-purple-600',
    'bg-gradient-to-br from-green-400 to-green-600',
    'bg-gradient-to-br from-orange-400 to-orange-600',
    'bg-gradient-to-br from-pink-400 to-pink-600',
    'bg-gradient-to-br from-indigo-400 to-indigo-600'
  ];
  
  const colorIndex = user.id % colors.length;
  const initials = user.username?.slice(0, 2).toUpperCase() || 'UN';
  
  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold ${colors[colorIndex]}`}>
      {initials}
    </div>
  );
};

// Engagement button component
const EngagementButton = ({ 
  icon: Icon, 
  count, 
  onClick, 
  activeColor = "text-blue-500" 
}: { 
  icon: any; 
  count?: number; 
  onClick?: () => void; 
  activeColor?: string;
}) => (
  <Button
    variant="ghost"
    size="sm"
    className="h-8 px-3 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
    onClick={onClick}
  >
    <Icon className="h-4 w-4 mr-1" />
    {count && <span className="text-xs">{count}</span>}
  </Button>
);

type BookingStatus = 'pending' | 'offered' | 'approved' | 'cancelled';

const statusColors = {
  pending: "bg-gradient-to-r from-yellow-400 to-yellow-500 text-white",
  offered: "bg-gradient-to-r from-blue-400 to-blue-500 text-white",
  approved: "bg-gradient-to-r from-green-400 to-green-500 text-white",
  cancelled: "bg-gradient-to-r from-red-400 to-red-500 text-white",
};

export default function ShipmentBookingsFeed() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isCreateProposalOpen, setIsCreateProposalOpen] = useState(false);

  // Fetch bookings with query parameters
  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: '10',
    ...(statusFilter !== 'all' && { status: statusFilter })
  });

  const {
    data: bookingsData,
    isLoading: isBookingsLoading,
    error: bookingsError,
    refetch: refetchBookings
  } = useQuery({
    queryKey: ['/api/admin/shipment-bookings', page, statusFilter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/shipment-bookings?${queryParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }
      return response.json();
    }
  });

  const bookings = bookingsData?.data || [];
  const pagination = bookingsData?.pagination || { total: 0, page: 1, limit: 10, pages: 1 };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'pending': return t("booking.status_pending", "Pending");
      case 'offered': return t("booking.status_offered", "Offered");
      case 'approved': return t("booking.status_approved", "Approved");
      case 'cancelled': return t("booking.status_cancelled", "Cancelled");
      default: return status;
    }
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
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
    setIsCreateProposalOpen(false);
    refetchBookings();
    toast({
      title: t("booking.proposal_success_title", "Proposal Submitted"),
      description: t("booking.proposal_success_desc", "Your proposal has been submitted successfully."),
    });
  };

  if (isBookingsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading bookings...</p>
        </div>
      </div>
    );
  }

  if (bookingsError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Error Loading Bookings</h3>
            <p className="text-muted-foreground mb-4">
              There was an error loading bookings. Please try again later.
            </p>
            <Button onClick={() => refetchBookings()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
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

      {/* Booking Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Booking Details #{selectedBooking?.id}</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Origin</label>
                  <p className="text-sm text-muted-foreground">{selectedBooking.origin}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Destination</label>
                  <p className="text-sm text-muted-foreground">{selectedBooking.destination}</p>
                </div>
              </div>
              {selectedBooking.specialRequirements && (
                <div>
                  <label className="text-sm font-medium">Special Requirements</label>
                  <p className="text-sm text-muted-foreground">{selectedBooking.specialRequirements}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}