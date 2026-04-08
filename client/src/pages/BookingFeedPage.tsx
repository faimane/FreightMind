import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  MapPin,
  Calendar,
  Package,
  Weight,
  Truck,
  MessageCircle,
  Heart,
  Search,
  Send,
  Clock,
  Trash2,
  Globe,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Banknote,
  AlertCircle,
  CheckCircle2,
  FileText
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
  user?: { id: number; username: string; fullName?: string; companyName?: string };
}

interface Comment {
  id: number;
  bookingId: number;
  userId: number;
  userName: string;
  content: string;
  createdAt: string;
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return 'Just now';
}

function parseBudget(budgetRange?: string): string | null {
  if (!budgetRange) return null;
  try {
    const b = JSON.parse(budgetRange);
    if (b.min && b.max) return `€${b.min.toLocaleString()} – €${b.max.toLocaleString()}`;
    if (b.min) return `From €${b.min.toLocaleString()}`;
  } catch {
    return budgetRange;
  }
  return null;
}

function getStatusConfig(status: string) {
  switch (status) {
    case 'approved': return { label: 'Approved', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 };
    case 'rejected': return { label: 'Rejected', color: 'bg-red-50 text-red-700 border-red-200', icon: AlertCircle };
    case 'converted': return { label: 'Booked', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: CheckCircle2 };
    default: return { label: 'Open', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock };
  }
}

function getCargoColor(type: string): string {
  const t = type.toLowerCase();
  if (t.includes('pharma') || t.includes('medical')) return 'bg-purple-50 text-purple-700 border-purple-200';
  if (t.includes('food') || t.includes('perishable') || t.includes('fresh') || t.includes('dairy') || t.includes('agri')) return 'bg-green-50 text-green-700 border-green-200';
  if (t.includes('chemical')) return 'bg-orange-50 text-orange-700 border-orange-200';
  if (t.includes('automotive') || t.includes('machinery')) return 'bg-slate-50 text-slate-700 border-slate-200';
  if (t.includes('electronic') || t.includes('tech')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (t.includes('fashion') || t.includes('luxury') || t.includes('textile')) return 'bg-pink-50 text-pink-700 border-pink-200';
  if (t.includes('energy') || t.includes('renewable')) return 'bg-yellow-50 text-yellow-700 border-yellow-200';
  return 'bg-gray-50 text-gray-700 border-gray-200';
}

interface BookingCardProps {
  booking: Booking;
  currentUser: any;
  onLike: (id: number) => void;
  onComment: (id: number, content: string) => void;
  onDeleteComment: (id: number) => void;
  onProposalOpen: (id: number) => void;
  onPublish: (id: number) => void;
  isLiking: boolean;
  isCommenting: boolean;
}

function BookingCard({ booking, currentUser, onLike, onComment, onDeleteComment, onProposalOpen, onPublish, isLiking, isCommenting }: BookingCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const statusConfig = getStatusConfig(booking.status);
  const StatusIcon = statusConfig.icon;
  const budget = parseBudget(booking.budgetRange);
  const initials = (booking.user?.fullName || booking.user?.username || 'U').substring(0, 2).toUpperCase();
  const displayName = booking.user?.companyName || booking.user?.fullName || booking.user?.username || 'Shipper';

  const handleSendComment = () => {
    const text = commentText.trim();
    if (!text) return;
    onComment(booking.id, text);
    setCommentText('');
  };

  return (
    <Card className="border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-900">
      {/* Card Header */}
      <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-[#00C9B1]/15 text-[#00C9B1] font-semibold text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm text-gray-900 dark:text-white">{displayName}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(booking.createdAt)}
              {booking.contactName && booking.contactName !== displayName && (
                <span className="ml-1 text-gray-400">· {booking.contactName}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
            <StatusIcon className="w-3 h-3" />
            {statusConfig.label}
          </span>
          {(booking.proposals?.length ?? 0) > 0 && (
            <Badge variant="outline" className="text-xs border-[#00C9B1] text-[#00C9B1]">
              {booking.proposals!.length} quote{booking.proposals!.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="px-5 py-4">
        {/* Route */}
        <div className="mb-4 p-4 rounded-xl bg-gradient-to-r from-[#00C9B1]/5 via-white to-[#00C9B1]/5 dark:from-[#00C9B1]/10 dark:via-gray-900 dark:to-[#00C9B1]/10 border border-[#00C9B1]/20">
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">Origin</p>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00C9B1] shrink-0" />
                <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">{booking.origin}</span>
              </div>
            </div>
            <div className="flex flex-col items-center px-2 shrink-0">
              <div className="w-8 h-px bg-[#00C9B1]/30"></div>
              <ArrowRight className="w-5 h-5 text-[#00C9B1] -mt-0.5" />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">Destination</p>
              <div className="flex items-center justify-end gap-1.5">
                <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">{booking.destination}</span>
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* Tags row */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getCargoColor(booking.requestedShipmentType)}`}>
            <Package className="w-3 h-3" />
            {booking.requestedShipmentType}
          </span>
          {booking.weight && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600">
              <Weight className="w-3 h-3" />
              {booking.weight >= 1000 ? `${(booking.weight / 1000).toFixed(1)}t` : `${booking.weight} kg`}
            </span>
          )}
          {booking.requestedPickupDate && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300">
              <Calendar className="w-3 h-3" />
              {formatDate(booking.requestedPickupDate)}
            </span>
          )}
          {budget && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300">
              <Banknote className="w-3 h-3" />
              {budget}
            </span>
          )}
        </div>

        {/* Cargo description */}
        {booking.items && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
            {booking.items}
          </p>
        )}

        {/* Expandable details */}
        {(booking.specialRequirements && booking.specialRequirements !== 'null' || booking.estimatedValue || booking.requestedDeliveryDate || booking.dimensions) && (
          <button
            onClick={() => setShowDetails(v => !v)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-3 transition-colors"
          >
            {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showDetails ? 'Hide details' : 'Show more details'}
          </button>
        )}
        {showDetails && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4 space-y-2.5 text-sm">
            {booking.specialRequirements && booking.specialRequirements !== 'null' && (
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Requirements: </span>
                  <span className="text-gray-600 dark:text-gray-400">{booking.specialRequirements}</span>
                </div>
              </div>
            )}
            {booking.requestedDeliveryDate && (
              <div className="flex gap-2">
                <Calendar className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Required by: </span>
                  <span className="text-gray-600 dark:text-gray-400">{formatDate(booking.requestedDeliveryDate)}</span>
                </div>
              </div>
            )}
            {booking.estimatedValue && (
              <div className="flex gap-2">
                <Banknote className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Cargo value: </span>
                  <span className="text-gray-600 dark:text-gray-400">€{booking.estimatedValue.toLocaleString()}</span>
                </div>
              </div>
            )}
            {booking.dimensions && (
              <div className="flex gap-2">
                <Package className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Dimensions: </span>
                  <span className="text-gray-600 dark:text-gray-400">{booking.dimensions} cm</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center gap-1 pt-1 border-t border-gray-100 dark:border-gray-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onLike(booking.id)}
            disabled={isLiking}
            className="text-gray-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-1.5 rounded-lg h-8 px-3 text-xs"
          >
            <Heart className="w-3.5 h-3.5" />
            {(booking.likesCount ?? 0) > 0 && <span>{booking.likesCount}</span>}
            Interest
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(v => !v)}
            className="text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-1.5 rounded-lg h-8 px-3 text-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {(booking.commentsCount ?? 0) > 0 && <span>{booking.commentsCount}</span>}
            Comment
          </Button>
          <div className="flex-1" />
          {currentUser && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPublish(booking.id)}
              className="text-gray-500 hover:text-[#00C9B1] hover:bg-[#00C9B1]/10 flex items-center gap-1.5 rounded-lg h-8 px-3 text-xs"
            >
              <Globe className="w-3.5 h-3.5" />
              Publish
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => onProposalOpen(booking.id)}
            className="bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white flex items-center gap-1.5 rounded-lg h-8 px-3 text-xs font-medium shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            Send Quote
          </Button>
        </div>

        {/* Comments section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
            {booking.comments && booking.comments.length > 0 && (
              <div className="space-y-2.5">
                {booking.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="w-7 h-7 shrink-0">
                      <AvatarFallback className="text-[10px] bg-gray-100 text-gray-600">
                        {comment.userName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-xs text-gray-800 dark:text-gray-200">{comment.userName}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-400">{timeAgo(comment.createdAt)}</span>
                          {currentUser && comment.userId === currentUser.id && (
                            <button
                              onClick={() => onDeleteComment(comment.id)}
                              className="text-gray-300 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {currentUser && (
              <div className="flex gap-2">
                <Avatar className="w-7 h-7 shrink-0">
                  <AvatarFallback className="text-[10px] bg-[#00C9B1]/15 text-[#00C9B1]">
                    {(currentUser.fullName || currentUser.username || 'U').substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="h-8 text-xs rounded-xl border-gray-200 dark:border-gray-700"
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment(); } }}
                    disabled={isCommenting}
                  />
                  <Button
                    size="sm"
                    onClick={handleSendComment}
                    disabled={!commentText.trim() || isCommenting}
                    className="h-8 w-8 p-0 bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-xl shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
            {!currentUser && (
              <p className="text-xs text-gray-400 text-center py-2">Log in to leave a comment</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function BookingFeedPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [proposalDialogOpen, setProposalDialogOpen] = useState<{ [key: number]: boolean }>({});
  const [proposalForm, setProposalForm] = useState({
    carrierName: '',
    carrierEmail: '',
    quotedPrice: '',
    estimatedDays: '',
    serviceType: '',
    notes: ''
  });

  const { data: currentUser } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const response = await fetch('/api/user', { credentials: 'include' });
      if (!response.ok) throw new Error('Not authenticated');
      return response.json();
    },
  });

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'marketplace'],
    queryFn: async () => {
      const t = Date.now();
      const response = await fetch(`/api/shipment-bookings?view=marketplace&limit=100&t=${t}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    },
  });

  const bookings: Booking[] = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = searchTerm === '' ||
      booking.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.requestedShipmentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.items?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const likeMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      return await apiRequest('POST', `/api/shipment-bookings/${bookingId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to register interest', variant: 'destructive' });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async ({ bookingId, content }: { bookingId: number; content: string }) => {
      return await apiRequest('POST', `/api/shipment-bookings/${bookingId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to add comment', variant: 'destructive' });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: number) => {
      return await apiRequest('DELETE', `/api/shipment-bookings/comments/${commentId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete comment', variant: 'destructive' });
    },
  });

  const proposalMutation = useMutation({
    mutationFn: async ({ bookingId, proposalData }: { bookingId: number; proposalData: any }) => {
      return await apiRequest('POST', '/api/admin/shipment-proposals', { ...proposalData, bookingId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      setProposalDialogOpen({});
      setProposalForm({ carrierName: '', carrierEmail: '', quotedPrice: '', estimatedDays: '', serviceType: '', notes: '' });
      toast({ title: 'Quote Sent', description: 'Your quote has been submitted successfully!' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to submit quote', variant: 'destructive' });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async ({ bookingId }: { bookingId: number }) => {
      return await apiRequest('POST', '/api/feed/bookings/publish', { bookingId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed/bookings'] });
      toast({ title: 'Published!', description: 'Booking is now visible on the public feed.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to publish booking.', variant: 'destructive' });
    },
  });

  const handleProposalSubmit = (bookingId: number) => {
    if (!proposalForm.carrierName || !proposalForm.carrierEmail || !proposalForm.quotedPrice || !proposalForm.estimatedDays) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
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
        createdByUserId: currentUser?.id || 1,
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Page header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#00C9B1]" />
                Freight Exchange
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filteredBookings.length} open shipment{filteredBookings.length !== 1 ? 's' : ''} available
              </p>
            </div>
          </div>
          {/* Search + filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by route, cargo, or shipper..."
                className="pl-9 h-9 text-sm rounded-xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-sm w-32 rounded-xl border-gray-200 dark:border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All status</SelectItem>
                <SelectItem value="pending">Open</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="converted">Booked</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="flex-1">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-1" />
                    <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-20" />
                  </div>
                </div>
                <div className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl mb-4" />
                <div className="flex gap-2">
                  {[1, 2, 3].map(j => <div key={j} className="h-6 w-20 bg-gray-100 dark:bg-gray-800 rounded-full" />)}
                </div>
              </div>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-16">
            <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-500 text-lg">No shipments found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                currentUser={currentUser}
                onLike={(id) => likeMutation.mutate(id)}
                onComment={(id, content) => commentMutation.mutate({ bookingId: id, content })}
                onDeleteComment={(id) => deleteCommentMutation.mutate(id)}
                onProposalOpen={(id) => setProposalDialogOpen(prev => ({ ...prev, [id]: true }))}
                onPublish={(id) => publishMutation.mutate({ bookingId: id })}
                isLiking={likeMutation.isPending}
                isCommenting={commentMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quote dialogs */}
      {filteredBookings.map((booking) => (
        <Dialog
          key={booking.id}
          open={!!proposalDialogOpen[booking.id]}
          onOpenChange={(open) => !open && setProposalDialogOpen(prev => ({ ...prev, [booking.id]: false }))}
        >
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#00C9B1]" />
                Send Quote
              </DialogTitle>
              <DialogDescription className="text-sm">
                {booking.origin} → {booking.destination}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Carrier Name *</Label>
                  <Input
                    value={proposalForm.carrierName}
                    onChange={(e) => setProposalForm(p => ({ ...p, carrierName: e.target.value }))}
                    className="mt-1 h-9 text-sm rounded-xl"
                    placeholder="Your company name"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Email *</Label>
                  <Input
                    type="email"
                    value={proposalForm.carrierEmail}
                    onChange={(e) => setProposalForm(p => ({ ...p, carrierEmail: e.target.value }))}
                    className="mt-1 h-9 text-sm rounded-xl"
                    placeholder="contact@carrier.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Quoted Price (€) *</Label>
                  <Input
                    type="number"
                    value={proposalForm.quotedPrice}
                    onChange={(e) => setProposalForm(p => ({ ...p, quotedPrice: e.target.value }))}
                    className="mt-1 h-9 text-sm rounded-xl"
                    placeholder="2500"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Transit Days *</Label>
                  <Input
                    type="number"
                    value={proposalForm.estimatedDays}
                    onChange={(e) => setProposalForm(p => ({ ...p, estimatedDays: e.target.value }))}
                    className="mt-1 h-9 text-sm rounded-xl"
                    placeholder="3"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Service Type</Label>
                <Select value={proposalForm.serviceType} onValueChange={(v) => setProposalForm(p => ({ ...p, serviceType: v }))}>
                  <SelectTrigger className="mt-1 h-9 text-sm rounded-xl">
                    <SelectValue placeholder="Select service..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ftl">Full Truck Load (FTL)</SelectItem>
                    <SelectItem value="ltl">Less Than Truck Load (LTL)</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                    <SelectItem value="reefer">Refrigerated</SelectItem>
                    <SelectItem value="flatbed">Flatbed</SelectItem>
                    <SelectItem value="hazmat">Hazardous Materials</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">Notes</Label>
                <Textarea
                  value={proposalForm.notes}
                  onChange={(e) => setProposalForm(p => ({ ...p, notes: e.target.value }))}
                  className="mt-1 text-sm rounded-xl resize-none"
                  rows={3}
                  placeholder="Additional details about your service offering..."
                />
              </div>
              <Button
                onClick={() => handleProposalSubmit(booking.id)}
                disabled={proposalMutation.isPending}
                className="w-full bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-xl h-9 font-medium"
              >
                {proposalMutation.isPending ? 'Submitting...' : 'Submit Quote'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
