import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  MapPin,
  Calendar,
  Package,
  DollarSign,
  Truck,
  MessageCircle,
  Heart,
  Share2,
  ThumbsUp,
  Filter,
  Search,
  ChevronDown,
  Facebook,
  Linkedin,
  X,
  Eye,
  Send,
  Clock,
  User,
  FileText,
  Trash2,
  Globe,
  Upload
} from 'lucide-react';

interface Booking {
  id: number;
  userId: number;
  origin: string;
  destination: string;
  requestedShipmentType: string;
  weight?: number;
  dimensions?: string;
  items?: string;
  specialRequirements?: string;
  requestedPickupDate?: string;
  requestedDeliveryDate?: string;
  status: string;
  estimatedValue?: number;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  budgetRange?: string;
  createdAt: string;
  updatedAt: string;
  proposals?: any[];
  comments?: Comment[];
  likes?: number;
  views?: number;
  likesCount?: number;
  commentsCount?: number;
}

interface Comment {
  id: number;
  bookingId: number;
  userId: number;
  userName: string;
  content: string;
  createdAt: string;
}

export default function BookingFeedPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showComments, setShowComments] = useState<{ [key: number]: boolean }>({});
  const [newComment, setNewComment] = useState<{ [key: number]: string }>({});
  const [proposalDialogOpen, setProposalDialogOpen] = useState<{ [key: number]: boolean }>({});
  const [proposalForm, setProposalForm] = useState({
    carrierName: '',
    carrierEmail: '',
    quotedPrice: '',
    estimatedDays: '',
    serviceType: '',
    notes: ''
  });

  // Fetch current user
  const { data: currentUser } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const response = await fetch('/api/user', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch user');
      return response.json();
    },
  });

  // Fetch all bookings for marketplace feed (all users)
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'marketplace'],
    queryFn: async () => {
      const buildInfo = (window as any).__FREIGHTMIND_BUILD__ || {};
      const cacheParam = buildInfo.commit ? `&v=${buildInfo.commit}` : `&t=${Date.now()}`;
      const response = await fetch(`/api/shipment-bookings?view=marketplace&limit=100${cacheParam}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    },
  });

  const bookings = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];

  // Filter bookings based on search and status
  const filteredBookings = bookings.filter((booking: Booking) => {
    const matchesSearch = searchTerm === '' || 
      booking.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.requestedShipmentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.contactName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Like booking mutation
  const likeMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      return await apiRequest('POST', `/api/shipment-bookings/${bookingId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      toast({
        title: "Success",
        description: "Booking liked successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to like booking",
        variant: "destructive",
      });
    },
  });

  // Comment mutation
  const commentMutation = useMutation({
    mutationFn: async ({ bookingId, content }: { bookingId: number; content: string }) => {
      return await apiRequest('POST', `/api/shipment-bookings/${bookingId}/comments`, {
        content
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      setNewComment(prev => ({ ...prev, [variables.bookingId]: '' }));
      toast({
        title: "Success",
        description: "Comment added successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      });
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: number) => {
      return await apiRequest('DELETE', `/api/shipment-bookings/comments/${commentId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      toast({
        title: "Success",
        description: "Comment deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      });
    },
  });

  // Proposal creation mutation
  const proposalMutation = useMutation({
    mutationFn: async ({ bookingId, proposalData }: { bookingId: number; proposalData: any }) => {
      return await apiRequest('POST', '/api/admin/shipment-proposals', { 
        ...proposalData, 
        bookingId 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/booking-proposals'] });
      setProposalDialogOpen({});
      setProposalForm({
        carrierName: '',
        carrierEmail: '',
        quotedPrice: '',
        estimatedDays: '',
        serviceType: '',
        notes: ''
      });
      toast({
        title: "Proposal Submitted",
        description: "Your proposal has been submitted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit proposal",
        variant: "destructive",
      });
    },
  });

  // Publish to public feed mutation
  const publishMutation = useMutation({
    mutationFn: async ({ bookingId }: { bookingId: number }) => {
      return await apiRequest('POST', '/api/feed/bookings/publish', { bookingId });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed/bookings'] });
      toast({
        title: t('bookingFeed.publishSuccess') || "Published!",
        description: t('bookingFeed.publishSuccessDesc') || `Your booking is now visible on the public feed at ${data?.publicUrl || '/feed'}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: t('bookingFeed.publishError') || "Error",
        description: error?.message || t('bookingFeed.publishErrorDesc') || "Failed to publish booking. It may already be published.",
        variant: "destructive",
      });
    },
  });

  const handlePublishToFeed = (bookingId: number) => {
    publishMutation.mutate({ bookingId });
  };

  const handleLike = (bookingId: number) => {
    likeMutation.mutate(bookingId);
  };

  const handleComment = (bookingId: number) => {
    const content = newComment[bookingId]?.trim();
    if (!content) return;
    
    commentMutation.mutate({ bookingId, content });
  };

  const toggleComments = (bookingId: number) => {
    setShowComments(prev => ({ ...prev, [bookingId]: !prev[bookingId] }));
  };

  const handleProposalSubmit = (bookingId: number) => {
    if (!proposalForm.carrierName || !proposalForm.carrierEmail || !proposalForm.quotedPrice || !proposalForm.estimatedDays) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    proposalMutation.mutate({ 
      bookingId, 
      proposalData: {
        proposedShipmentType: proposalForm.serviceType || 'standard',
        proposedPrice: parseFloat(proposalForm.quotedPrice),
        estimatedDeliveryDate: new Date(Date.now() + parseInt(proposalForm.estimatedDays) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        carrier: proposalForm.carrierName,
        vehicleType: 'truck',
        notes: proposalForm.notes,
        createdByUserId: 1 // Admin user ID
      }
    });
  };

  const openProposalDialog = (bookingId: number) => {
    setProposalDialogOpen(prev => ({ ...prev, [bookingId]: true }));
  };

  const closeProposalDialog = (bookingId: number) => {
    setProposalDialogOpen(prev => ({ ...prev, [bookingId]: false }));
  };

  const handleShare = (booking: Booking, platform: 'facebook' | 'linkedin' | 'x') => {
    const url = `${window.location.origin}/bookings/${booking.id}`;
    const text = `Check out this shipping booking: ${booking.origin} → ${booking.destination}`;
    
    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'x':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        break;
    }
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
    
    toast({
      title: "Shared",
      description: `Booking shared on ${platform === 'x' ? 'X' : platform}!`,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{t('bookingFeed.title')}</h1>
              <p className="text-sm sm:text-base text-gray-600 truncate">{t('bookingFeed.subtitle')}</p>
            </div>
            <Badge className="px-2 sm:px-3 py-1 bg-gray-100 text-gray-800 text-xs sm:text-sm shrink-0">
              {filteredBookings.length} {filteredBookings.length === 1 ? t('bookingFeed.booking') : t('bookingFeed.bookings')}
            </Badge>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder={t('bookingFeed.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 text-sm sm:text-base border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
              />
            </div>
            <div className="relative w-full sm:w-40 lg:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-md px-3 sm:px-4 py-2 pr-8 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full text-gray-700"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredBookings.map((booking: Booking) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>
                          {booking.contactName ? booking.contactName.substring(0, 2).toUpperCase() : 'BK'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {booking.contactName || 'Anonymous User'}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {formatDate(booking.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {/* Route Information */}
                  <div className="mb-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                    {/* Desktop layout */}
                    <div className="hidden sm:flex items-center justify-between">
                      <div className="flex items-center space-x-2 min-w-0 flex-1">
                        <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
                        <span className="font-medium text-sm lg:text-base truncate">{booking.origin}</span>
                      </div>
                      <div className="flex-1 flex items-center justify-center mx-4">
                        <div className="h-px bg-gray-300 flex-1"></div>
                        <Truck className="w-5 h-5 text-gray-400 mx-2 shrink-0" />
                        <div className="h-px bg-gray-300 flex-1"></div>
                      </div>
                      <div className="flex items-center space-x-2 min-w-0 flex-1 justify-end">
                        <MapPin className="w-5 h-5 text-green-600 shrink-0" />
                        <span className="font-medium text-sm lg:text-base truncate">{booking.destination}</span>
                      </div>
                    </div>
                    {/* Mobile layout */}
                    <div className="sm:hidden space-y-3">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="text-sm font-medium text-gray-600">From:</span>
                        <span className="text-sm font-medium truncate">{booking.origin}</span>
                      </div>
                      <div className="flex items-center justify-center">
                        <Truck className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-green-600 shrink-0" />
                        <span className="text-sm font-medium text-gray-600">To:</span>
                        <span className="text-sm font-medium truncate">{booking.destination}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shipment Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{booking.requestedShipmentType}</span>
                    </div>
                    {booking.weight && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{booking.weight} kg</span>
                      </div>
                    )}
                    {booking.estimatedValue && (
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">${booking.estimatedValue}</span>
                      </div>
                    )}
                    {booking.requestedPickupDate && (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {new Date(booking.requestedPickupDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Special Requirements */}
                  {booking.specialRequirements && booking.specialRequirements !== 'null' && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <strong>Special Requirements:</strong> {booking.specialRequirements}
                      </p>
                    </div>
                  )}

                  {/* Social Actions */}
                  <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLike(booking.id)}
                          className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-3 py-2 font-medium shadow-md text-white gap-1"
                        >
                          <Heart className="w-4 h-4" />
                          <span>{booking.likesCount || 0}</span>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleComments(booking.id)}
                          className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-3 py-2 font-medium shadow-md text-white gap-1"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{booking.commentsCount || 0}</span>
                        </Button>
                        
                        <div className="flex items-center gap-1 text-gray-600">
                          <Eye className="w-4 h-4" />
                          <span>{booking.views || 0}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap justify-end sm:justify-start">
                      <Dialog open={proposalDialogOpen[booking.id]} onOpenChange={(open) => {
                        if (open) {
                          openProposalDialog(booking.id);
                        } else {
                          closeProposalDialog(booking.id);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-2 sm:px-4 py-2 font-medium shadow-md border-green-600 hover:bg-green-50 text-white w-full sm:w-auto"
                          >
                            <Send className="w-4 h-4 sm:mr-1" />
                            <span className="hidden sm:inline">{t('bookingFeed.submitProposal')}</span>
                            <span className="sm:hidden">Proposal</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700">
                          <DialogHeader>
                            <DialogTitle className="text-gray-900 dark:text-white">{t('bookingFeed.submitProposal')}</DialogTitle>
                            <DialogDescription className="text-gray-600 dark:text-gray-300">
                              {t('bookingFeed.proposalDescription', 'Submit your proposal for this booking: {{origin}} → {{destination}}', { origin: booking.origin, destination: booking.destination })}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                              <Label htmlFor="carrierName" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                {t('bookingFeed.proposal.companyName')} *
                              </Label>
                              <Input
                                id="carrierName"
                                value={proposalForm.carrierName}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, carrierName: e.target.value }))}
                                className="col-span-1 sm:col-span-3 text-sm sm:text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                                placeholder={t('bookingFeed.proposal.companyNamePlaceholder')}
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                              <Label htmlFor="carrierEmail" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                {t('customers.email')} *
                              </Label>
                              <Input
                                id="carrierEmail"
                                type="email"
                                value={proposalForm.carrierEmail}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, carrierEmail: e.target.value }))}
                                className="col-span-1 sm:col-span-3 text-sm sm:text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                                placeholder="contact@yourcompany.com"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                              <Label htmlFor="quotedPrice" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                Quoted Price *
                              </Label>
                              <Input
                                id="quotedPrice"
                                type="number"
                                value={proposalForm.quotedPrice}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, quotedPrice: e.target.value }))}
                                className="col-span-1 sm:col-span-3 text-sm sm:text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                                placeholder="2500"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                              <Label htmlFor="estimatedDays" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                Delivery Days *
                              </Label>
                              <Input
                                id="estimatedDays"
                                type="number"
                                value={proposalForm.estimatedDays}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, estimatedDays: e.target.value }))}
                                className="col-span-1 sm:col-span-3 text-sm sm:text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                                placeholder="3"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-2 sm:gap-4">
                              <Label htmlFor="serviceType" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                Service Type
                              </Label>
                              <select
                                value={proposalForm.serviceType}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, serviceType: e.target.value }))}
                                className="col-span-1 sm:col-span-3 flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <option value="">Select service type</option>
                                <option value="standard">Standard</option>
                                <option value="express">Express</option>
                                <option value="overnight">Overnight</option>
                                <option value="economy">Economy</option>
                              </select>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-2 sm:gap-4">
                              <Label htmlFor="notes" className="text-left sm:text-right text-gray-900 dark:text-white font-medium text-sm">
                                {t('bookingFeed.proposal.notes')}
                              </Label>
                              <Textarea
                                id="notes"
                                value={proposalForm.notes}
                                onChange={(e) => setProposalForm(prev => ({ ...prev, notes: e.target.value }))}
                                className="col-span-1 sm:col-span-3 text-sm sm:text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                                placeholder={t('bookingFeed.proposal.notesPlaceholder')}
                                rows={3}
                              />
                            </div>
                          </div>
                          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                            <Button
                              variant="outline"
                              onClick={() => closeProposalDialog(booking.id)}
                              className="w-full sm:w-auto text-sm sm:text-base"
                            >
                              {t('customers.actions.cancel')}
                            </Button>
                            <Button
                              onClick={() => handleProposalSubmit(booking.id)}
                              disabled={proposalMutation.isPending}
                              className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
                            >
                              {proposalMutation.isPending ? t('bookingFeed.proposal.submitting') : t('bookingFeed.submitProposal')}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                        <div className="flex gap-1 sm:gap-2 flex-wrap">
                          {/* Publish to Public Feed - only for own bookings */}
                          {currentUser && booking.userId === currentUser.id && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePublishToFeed(booking.id)}
                              disabled={publishMutation.isPending}
                              className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-emerald-500 hover:to-green-500 px-2 sm:px-4 py-2 font-medium shadow-md text-white"
                              title={t('bookingFeed.publishToFeed') || "Publish to Public Feed"}
                            >
                              <Globe className="w-4 h-4" />
                              <span className="hidden sm:inline ml-1">{t('bookingFeed.publish') || "Publish"}</span>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShare(booking, 'facebook')}
                            className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-2 sm:px-4 py-2 font-medium shadow-md text-white"
                          >
                            <Facebook className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShare(booking, 'linkedin')}
                            className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-2 sm:px-4 py-2 font-medium shadow-md text-white"
                          >
                            <Linkedin className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShare(booking, 'x')}
                            className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-2 sm:px-4 py-2 font-medium shadow-md text-white"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comments Section */}
                  {showComments[booking.id] && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      {/* Add Comment */}
                      <div className="flex flex-col sm:flex-row gap-3 mb-4">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarFallback>
                            <User className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <Textarea
                            placeholder="Write a comment..."
                            value={newComment[booking.id] || ''}
                            onChange={(e) => setNewComment(prev => ({ 
                              ...prev, 
                              [booking.id]: e.target.value 
                            }))}
                            className="min-h-[60px] resize-none border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                          />
                          <div className="flex justify-end mt-2">
                            <Button
                              size="sm"
                              onClick={() => handleComment(booking.id)}
                              disabled={!newComment[booking.id]?.trim() || commentMutation.isPending}
                              className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-3 sm:px-4 py-2 font-medium shadow-md text-white w-full sm:w-auto"
                            >
                              <span className="hidden sm:inline">{commentMutation.isPending ? 'Posting...' : 'Post Comment'}</span>
                              <span className="sm:hidden">{commentMutation.isPending ? 'Posting...' : 'Post'}</span>
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Comments List */}
                      <div className="space-y-3">
                        {booking.comments?.map((comment) => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="w-8 h-8 flex-shrink-0">
                              <AvatarFallback>
                                {comment.userName.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="font-medium text-sm text-gray-900 dark:text-white break-words">{comment.userName}</span>
                                    <span className="text-xs text-gray-500 mt-0.5">
                                      {formatDate(comment.createdAt)}
                                    </span>
                                  </div>
                                  {currentUser && comment.userId === currentUser.id && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => deleteCommentMutation.mutate(comment.id)}
                                      disabled={deleteCommentMutation.isPending}
                                      className="text-red-500 hover:text-red-700 h-6 w-6 p-0 flex-shrink-0 ml-2"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  )}
                                </div>
                                <p className="text-sm text-gray-800 dark:text-gray-200 break-words leading-relaxed">{comment.content}</p>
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
          </div>
        )}
      </div>
    </div>
  );
}