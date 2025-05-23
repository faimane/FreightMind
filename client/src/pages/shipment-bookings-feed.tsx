import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import {
  Package, RefreshCw, Eye, MessageCircle, TrendingUp, Share, Bookmark,
  PenSquare, MoreHorizontal, ArrowRight, Scale, DollarSign, UserCheck,
  Heart, Send, Star, AlertCircle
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

// Interactive engagement button component with animations
const EngagementButton = ({ 
  icon: Icon, 
  count, 
  onClick, 
  activeColor = "text-blue-500",
  isActive = false,
  animateOnClick = false
}: { 
  icon: any; 
  count?: number; 
  onClick?: () => void; 
  activeColor?: string;
  isActive?: boolean;
  animateOnClick?: boolean;
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (animateOnClick) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);
    }
    onClick?.();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className={`h-8 px-3 transition-all duration-200 ${
        isActive 
          ? `${activeColor} bg-blue-50 dark:bg-blue-950/20` 
          : "text-muted-foreground hover:text-foreground"
      } hover:bg-muted/50 ${
        isAnimating ? "scale-110" : "scale-100"
      }`}
      onClick={handleClick}
    >
      <Icon className={`h-4 w-4 mr-1 transition-transform duration-200 ${
        isAnimating ? "scale-125" : "scale-100"
      }`} />
      {count !== undefined && (
        <span className={`text-xs transition-colors duration-200 ${
          isActive ? "text-current" : ""
        }`}>
          {count}
        </span>
      )}
    </Button>
  );
};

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
  const queryClient = useQueryClient();
  
  // UI State
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isCreateProposalOpen, setIsCreateProposalOpen] = useState(false);
  
  // Interactive state for each booking
  const [engagementState, setEngagementState] = useState<Record<number, {
    isLiked: boolean;
    isBookmarked: boolean;
    isShared: boolean;
    viewCount: number;
    likeCount: number;
    commentCount: number;
  }>>({});
  
  // Comments state
  const [comments, setComments] = useState<Record<number, any[]>>({});
  const [newComment, setNewComment] = useState<Record<number, string>>({});
  const [showComments, setShowComments] = useState<Record<number, boolean>>({});
  
  // Proposal form state
  const [proposalForm, setProposalForm] = useState({
    price: '',
    deliveryDays: '',
    notes: ''
  });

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

  // Initialize engagement state and comments for new bookings
  useEffect(() => {
    bookings.forEach((booking: any) => {
      if (!engagementState[booking.id]) {
        const commentCount = Math.floor(Math.random() * 8) + 2;
        setEngagementState(prev => ({
          ...prev,
          [booking.id]: {
            isLiked: false,
            isBookmarked: false,
            isShared: false,
            viewCount: Math.floor(Math.random() * 50) + 10,
            likeCount: Math.floor(Math.random() * 15) + 5,
            commentCount
          }
        }));

        // Initialize some sample comments for demonstration
        if (!comments[booking.id]) {
          const sampleComments = [
            {
              id: 1,
              author: 'Transport Pro',
              avatar: '🚛',
              content: 'I can handle this route efficiently! Great price point.',
              timestamp: new Date(Date.now() - Math.random() * 3600000),
              likes: Math.floor(Math.random() * 5)
            },
            {
              id: 2,
              author: 'Logistics Expert',
              avatar: '📦',
              content: 'What are the special handling requirements for this shipment?',
              timestamp: new Date(Date.now() - Math.random() * 7200000),
              likes: Math.floor(Math.random() * 3)
            }
          ].slice(0, Math.min(commentCount, 2));

          setComments(prev => ({
            ...prev,
            [booking.id]: sampleComments
          }));
        }
      }
    });
  }, [bookings]);

  // Mutation for creating proposals
  const createProposalMutation = useMutation({
    mutationFn: async (proposalData: any) => {
      const response = await fetch('/api/admin/booking-proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proposalData)
      });
      if (!response.ok) throw new Error('Failed to create proposal');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shipment-bookings'] });
      setIsCreateProposalOpen(false);
      setProposalForm({ price: '', deliveryDays: '', notes: '' });
      toast({
        title: "🎉 Proposal submitted!",
        description: "Your proposal has been sent to the customer.",
      });
    },
    onError: () => {
      toast({
        title: "❌ Failed to submit proposal",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  });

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

  // Comment handlers
  const handleAddComment = (bookingId: number) => {
    const commentText = newComment[bookingId]?.trim();
    if (!commentText) return;

    const newCommentObj = {
      id: Date.now(),
      author: 'admin', // Current user
      avatar: '👤',
      content: commentText,
      timestamp: new Date(),
      likes: 0
    };

    setComments(prev => ({
      ...prev,
      [bookingId]: [...(prev[bookingId] || []), newCommentObj]
    }));

    setEngagementState(prev => ({
      ...prev,
      [bookingId]: {
        ...prev[bookingId],
        commentCount: (prev[bookingId]?.commentCount || 0) + 1
      }
    }));

    setNewComment(prev => ({
      ...prev,
      [bookingId]: ''
    }));

    toast({
      title: "💬 Comment added!",
      description: "Your comment has been posted successfully.",
    });
  };

  const handleToggleComments = (bookingId: number) => {
    setShowComments(prev => ({
      ...prev,
      [bookingId]: !prev[bookingId]
    }));
  };

  // Interactive handlers
  const handleEngagement = (bookingId: number, action: 'like' | 'bookmark' | 'share' | 'view' | 'comment') => {
    setEngagementState(prev => {
      const current = prev[bookingId] || {
        isLiked: false, isBookmarked: false, isShared: false,
        viewCount: 0, likeCount: 0, commentCount: 0
      };

      switch (action) {
        case 'like':
          return {
            ...prev,
            [bookingId]: {
              ...current,
              isLiked: !current.isLiked,
              likeCount: current.isLiked ? current.likeCount - 1 : current.likeCount + 1
            }
          };
        case 'bookmark':
          return {
            ...prev,
            [bookingId]: { ...current, isBookmarked: !current.isBookmarked }
          };
        case 'share':
          navigator.share?.({
            title: 'Shipment Request',
            text: `Check out this shipment request from ${bookings.find((b: any) => b.id === bookingId)?.origin} to ${bookings.find((b: any) => b.id === bookingId)?.destination}`,
            url: window.location.href
          }).catch(() => {
            navigator.clipboard.writeText(window.location.href);
            toast({ title: "🔗 Link copied to clipboard!" });
          });
          return {
            ...prev,
            [bookingId]: { ...current, isShared: true }
          };
        case 'view':
          return {
            ...prev,
            [bookingId]: { ...current, viewCount: current.viewCount + 1 }
          };
        case 'comment':
          handleToggleComments(bookingId);
          return prev;
        default:
          return prev;
      }
    });
  };

  const handleViewDetails = (booking: any) => {
    setSelectedBooking(booking);
    setIsDetailsOpen(true);
    handleEngagement(booking.id, 'view');
  };

  const handleCreateProposal = (booking: any) => {
    setSelectedBooking(booking);
    setIsCreateProposalOpen(true);
  };

  const handleSubmitProposal = () => {
    if (!selectedBooking || !proposalForm.price || !proposalForm.deliveryDays) {
      toast({
        title: "⚠️ Missing information",
        description: "Please fill in price and delivery days.",
        variant: "destructive"
      });
      return;
    }

    createProposalMutation.mutate({
      bookingId: selectedBooking.id,
      price: parseFloat(proposalForm.price),
      deliveryDays: parseInt(proposalForm.deliveryDays),
      notes: proposalForm.notes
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

                  {/* Interactive Engagement Bar */}
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
                    <div className="flex items-center space-x-1">
                      <EngagementButton 
                        icon={Eye} 
                        count={engagementState[booking.id]?.viewCount || 0}
                        onClick={() => handleViewDetails(booking)}
                        activeColor="text-blue-500"
                      />
                      <EngagementButton 
                        icon={Heart} 
                        count={engagementState[booking.id]?.likeCount || 0}
                        onClick={() => handleEngagement(booking.id, 'like')}
                        isActive={engagementState[booking.id]?.isLiked}
                        activeColor="text-red-500"
                        animateOnClick={true}
                      />
                      <EngagementButton 
                        icon={MessageCircle} 
                        count={engagementState[booking.id]?.commentCount || 0}
                        onClick={() => handleEngagement(booking.id, 'comment')}
                        isActive={showComments[booking.id]}
                        activeColor="text-green-500"
                        animateOnClick={true}
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <EngagementButton 
                        icon={Share} 
                        onClick={() => handleEngagement(booking.id, 'share')}
                        isActive={engagementState[booking.id]?.isShared}
                        activeColor="text-blue-500"
                        animateOnClick={true}
                      />
                      <EngagementButton 
                        icon={Bookmark} 
                        onClick={() => handleEngagement(booking.id, 'bookmark')}
                        isActive={engagementState[booking.id]?.isBookmarked}
                        activeColor="text-yellow-500"
                        animateOnClick={true}
                      />
                      {booking.status === 'pending' && (
                        <Button 
                          size="sm" 
                          className="ml-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:scale-105"
                          onClick={() => handleCreateProposal(booking)}
                        >
                          <PenSquare className="h-4 w-4 mr-1" />
                          Make Offer
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Interactive Comments Section */}
                  {showComments[booking.id] && (
                    <div className="border-t border-border/50 bg-muted/20">
                      {/* Comment Input */}
                      <div className="p-4 border-b border-border/30">
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium text-sm">
                            👤
                          </div>
                          <div className="flex-1 space-y-2">
                            <Textarea
                              placeholder="Add a comment... 💬"
                              value={newComment[booking.id] || ''}
                              onChange={(e) => setNewComment(prev => ({
                                ...prev,
                                [booking.id]: e.target.value
                              }))}
                              className="min-h-[60px] resize-none border-border/50 focus:border-primary/50"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                  handleAddComment(booking.id);
                                }
                              }}
                            />
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-muted-foreground">
                                Press Ctrl+Enter to post
                              </span>
                              <Button 
                                size="sm" 
                                onClick={() => handleAddComment(booking.id)}
                                disabled={!newComment[booking.id]?.trim()}
                                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                              >
                                <Send className="h-4 w-4 mr-1" />
                                Post
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Comments List */}
                      <div className="max-h-64 overflow-y-auto">
                        {comments[booking.id]?.map((comment, index) => (
                          <div 
                            key={comment.id} 
                            className="p-4 border-b border-border/20 last:border-b-0 hover:bg-muted/30 transition-all duration-200"
                            style={{
                              animation: index === comments[booking.id].length - 1 && comment.id > 1000 
                                ? 'slideInLeft 0.3s ease-out' 
                                : 'none'
                            }}
                          >
                            <div className="flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-lg">
                                {comment.avatar}
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{comment.author}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(comment.timestamp).toLocaleTimeString([], { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </span>
                                  {comment.author === 'admin' && (
                                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-foreground/90 leading-relaxed">
                                  {comment.content}
                                </p>
                                <div className="flex items-center gap-4 pt-1">
                                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500 transition-colors">
                                    <Heart className="h-3 w-3" />
                                    {comment.likes > 0 && comment.likes}
                                  </button>
                                  <button className="text-xs text-muted-foreground hover:text-primary transition-colors">
                                    Reply
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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

      {/* Enhanced Booking Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Booking Details #{selectedBooking?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Origin
                  </Label>
                  <p className="text-sm bg-muted/50 p-2 rounded">{selectedBooking.origin}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Destination
                  </Label>
                  <p className="text-sm bg-muted/50 p-2 rounded">{selectedBooking.destination}</p>
                </div>
              </div>
              
              {(selectedBooking.weight || selectedBooking.estimatedValue) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedBooking.weight && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-1">
                        <Scale className="h-4 w-4" />
                        Weight
                      </Label>
                      <p className="text-sm bg-muted/50 p-2 rounded">{selectedBooking.weight} kg</p>
                    </div>
                  )}
                  {selectedBooking.estimatedValue && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        Estimated Value
                      </Label>
                      <p className="text-sm bg-muted/50 p-2 rounded">${selectedBooking.estimatedValue?.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              )}

              {selectedBooking.specialRequirements && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    Special Requirements
                  </Label>
                  <p className="text-sm bg-amber-50 dark:bg-amber-950/20 p-3 rounded border-l-2 border-amber-500">
                    {selectedBooking.specialRequirements}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {engagementState[selectedBooking.id]?.viewCount || 0} views
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    {engagementState[selectedBooking.id]?.likeCount || 0} likes
                  </span>
                </div>
                {selectedBooking.status === 'pending' && (
                  <Button onClick={() => handleCreateProposal(selectedBooking)}>
                    <PenSquare className="h-4 w-4 mr-2" />
                    Make Offer
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Interactive Proposal Creation Dialog */}
      <Dialog open={isCreateProposalOpen} onOpenChange={setIsCreateProposalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Create Proposal
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-muted/50 p-3 rounded text-sm">
              <div className="font-medium">{selectedBooking?.origin}</div>
              <ArrowRight className="h-4 w-4 mx-auto my-1 text-muted-foreground" />
              <div className="font-medium">{selectedBooking?.destination}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="1500"
                  value={proposalForm.price}
                  onChange={(e) => setProposalForm(prev => ({ ...prev, price: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivery">Delivery (days)</Label>
                <Input
                  id="delivery"
                  type="number"
                  placeholder="7"
                  value={proposalForm.deliveryDays}
                  onChange={(e) => setProposalForm(prev => ({ ...prev, deliveryDays: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Include any special services or conditions..."
                value={proposalForm.notes}
                onChange={(e) => setProposalForm(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setIsCreateProposalOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitProposal}
              disabled={createProposalMutation.isPending}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              {createProposalMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Proposal
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}