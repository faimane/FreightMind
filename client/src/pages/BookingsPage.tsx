import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Twitter,
  Eye,
  Clock,
  User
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
}

interface Comment {
  id: number;
  bookingId: number;
  userId: number;
  userName: string;
  content: string;
  createdAt: string;
}

export default function BookingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showComments, setShowComments] = useState<{ [key: number]: boolean }>({});
  const [newComment, setNewComment] = useState<{ [key: number]: string }>({});

  // Fetch all bookings
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings'],
    queryFn: async () => {
      const response = await fetch('/api/shipment-bookings', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    },
  });

  const bookings = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];

  // Filter bookings based on search and status
  const filteredBookings = bookings.filter((booking: Booking) => {
    const matchesSearch = 
      booking.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.items?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Like booking mutation
  const likeMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      return apiRequest('POST', `/api/shipment-bookings/${bookingId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings'] });
    }
  });

  // Add comment mutation
  const commentMutation = useMutation({
    mutationFn: async ({ bookingId, content }: { bookingId: number; content: string }) => {
      return apiRequest('POST', `/api/shipment-bookings/${bookingId}/comments`, { content });
    },
    onSuccess: (_, { bookingId }) => {
      setNewComment({ ...newComment, [bookingId]: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings'] });
      toast({
        title: t('notifications.commentAdded', 'Comment added successfully'),
        description: t('notifications.commentAddedDesc', 'Your comment has been posted.')
      });
    }
  });

  const handleLike = (bookingId: number) => {
    likeMutation.mutate(bookingId);
  };

  const handleComment = (bookingId: number) => {
    if (newComment[bookingId]?.trim()) {
      commentMutation.mutate({ bookingId, content: newComment[bookingId] });
    }
  };

  const toggleComments = (bookingId: number) => {
    setShowComments({
      ...showComments,
      [bookingId]: !showComments[bookingId]
    });
  };

  const handleShare = (booking: Booking, platform: 'facebook' | 'linkedin' | 'twitter') => {
    const url = `${window.location.origin}/bookings/${booking.id}`;
    const text = `Check out this shipping booking from ${booking.origin} to ${booking.destination}`;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        break;
    }
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'approved': return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-300';
      case 'converted': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Booking Feed</h1>
              <p className="text-gray-600">Latest shipping bookings and updates</p>
            </div>
            <Badge variant="outline" className="px-3 py-1">
              {filteredBookings.length} {filteredBookings.length === 1 ? 'booking' : 'bookings'}
            </Badge>
          </div>
          
          {/* Search and Filters */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="converted">Converted</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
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
                          {booking.contactName?.charAt(0) || <User className="w-4 h-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-gray-900">{booking.contactName || 'Anonymous'}</h3>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatTimeAgo(booking.createdAt)}</span>
                          <span>•</span>
                          <Eye className="w-3 h-3" />
                          <span>{booking.views || 0} views</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Route Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-gray-900">Route</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {booking.requestedShipmentType}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">From</p>
                        <p className="font-medium text-gray-900 truncate">{booking.origin}</p>
                      </div>
                      <div className="flex-shrink-0">
                        <Truck className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">To</p>
                        <p className="font-medium text-gray-900 truncate">{booking.destination}</p>
                      </div>
                    </div>
                  </div>

                  {/* Shipment Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {booking.weight && (
                      <div className="flex items-center space-x-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{booking.weight} kg</span>
                      </div>
                    )}
                    {booking.estimatedValue && (
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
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

                  {/* Items Description */}
                  {booking.items && (
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-sm text-gray-700">{booking.items}</p>
                    </div>
                  )}

                  {/* Special Requirements */}
                  {booking.specialRequirements && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3">
                      <p className="text-sm text-yellow-800">
                        <strong>Special Requirements:</strong> {booking.specialRequirements}
                      </p>
                    </div>
                  )}

                  {/* Engagement Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleLike(booking.id)}
                        className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span className="text-sm">{booking.likes || 0}</span>
                      </button>
                      
                      <button
                        onClick={() => toggleComments(booking.id)}
                        className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-sm">{booking.comments?.length || 0}</span>
                      </button>
                    </div>

                    {/* Social Share Buttons */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleShare(booking, 'facebook')}
                        className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                        title="Share on Facebook"
                      >
                        <Facebook className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleShare(booking, 'linkedin')}
                        className="p-2 text-gray-600 hover:text-blue-700 transition-colors"
                        title="Share on LinkedIn"
                      >
                        <Linkedin className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleShare(booking, 'twitter')}
                        className="p-2 text-gray-600 hover:text-blue-400 transition-colors"
                        title="Share on X (Twitter)"
                      >
                        <Twitter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Comments Section */}
                  {showComments[booking.id] && (
                    <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                      {/* Add Comment */}
                      <div className="flex space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>
                            <User className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <Textarea
                            placeholder="Add a comment..."
                            value={newComment[booking.id] || ''}
                            onChange={(e) => setNewComment({
                              ...newComment,
                              [booking.id]: e.target.value
                            })}
                            className="resize-none"
                            rows={2}
                          />
                          <div className="mt-2 flex justify-end">
                            <Button
                              size="sm"
                              onClick={() => handleComment(booking.id)}
                              disabled={!newComment[booking.id]?.trim() || commentMutation.isPending}
                            >
                              Post Comment
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Existing Comments */}
                      <div className="space-y-3">
                        {booking.comments?.map((comment) => (
                          <div key={comment.id} className="flex space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback>
                                {comment.userName?.charAt(0) || <User className="w-4 h-4" />}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-gray-50 rounded-lg p-3">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-medium text-sm text-gray-900">
                                  {comment.userName}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatTimeAgo(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">{comment.content}</p>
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