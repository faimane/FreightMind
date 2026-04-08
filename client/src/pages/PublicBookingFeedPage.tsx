import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Helmet } from 'react-helmet';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import {
  Heart,
  MessageCircle,
  MapPin,
  Package,
  Calendar,
  ArrowRight,
  Loader2,
  Send,
  Truck,
  Clock,
  Weight,
  Banknote,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Search,
  Globe
} from 'lucide-react';
import { format } from 'date-fns';

interface BookingPublication {
  id: number;
  publicSlug: string;
  headline: string | null;
  summary: string | null;
  isFeatured: boolean;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  publishedAt: string;
  booking: {
    id: number;
    origin: string;
    destination: string;
    requestedShipmentType: string;
    weight: number | null;
    status: string;
    requestedPickupDate: string | null;
    requestedDeliveryDate: string | null;
    items: string | null;
    estimatedValue: number | null;
    specialRequirements: string | null;
    budgetRange: string | null;
    createdAt: string;
  } | null;
  user: {
    id: number;
    name: string;
    company: string | null;
    avatar: string | null;
  } | null;
  recentComments: Array<{
    id: number;
    content: string;
    createdAt: string;
    user: { id: number; name: string; avatar: string | null } | null;
  }>;
}

interface FeedResponse {
  success: boolean;
  data: BookingPublication[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return 'Just now';
}

function parseBudget(budgetRange?: string | null): string | null {
  if (!budgetRange) return null;
  try {
    const b = JSON.parse(budgetRange);
    if (b.min && b.max) return `€${Number(b.min).toLocaleString()} – €${Number(b.max).toLocaleString()}`;
    if (b.min) return `From €${Number(b.min).toLocaleString()}`;
  } catch {
    return budgetRange;
  }
  return null;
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

function PublicBookingCard({ publication }: { publication: BookingPublication }) {
  const [showComments, setShowComments] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const { toast } = useToast();
  const booking = publication.booking;

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/public/bookings/${publication.publicSlug}/likes`, {
        method: 'POST',
        credentials: 'include'
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      setIsLiked(data.liked);
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings'] });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to register interest.', variant: 'destructive' });
    }
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`/api/public/bookings/${publication.publicSlug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content, displayName: displayName || 'Anonymous' })
      });
      return response.json();
    },
    onSuccess: () => {
      setNewComment('');
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings'] });
      toast({ title: 'Comment added!' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to add comment.', variant: 'destructive' });
    }
  });

  if (!booking) return null;

  const budget = parseBudget(booking.budgetRange);
  const displayUser = publication.user?.company || publication.user?.name || 'Shipper';
  const initials = displayUser.substring(0, 2).toUpperCase();

  return (
    <Card className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow bg-white">
      <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-[#00C9B1]/15 text-[#00C9B1] font-semibold text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm text-gray-900">{displayUser}</p>
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(publication.publishedAt)}
              {publication.isFeatured && (
                <span className="ml-1 text-[#00C9B1] font-medium">· Featured</span>
              )}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3 h-3" />
          Open
        </span>
      </div>

      <CardContent className="px-5 py-4">
        {publication.headline && (
          <h3 className="font-semibold text-gray-900 text-base mb-3 leading-snug">{publication.headline}</h3>
        )}

        <div className="mb-4 p-4 rounded-xl bg-gradient-to-r from-[#00C9B1]/5 via-white to-[#00C9B1]/5 border border-[#00C9B1]/20">
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">From</p>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00C9B1] shrink-0" />
                <span className="font-semibold text-gray-900 text-sm truncate">{booking.origin}</span>
              </div>
            </div>
            <div className="flex flex-col items-center px-2 shrink-0">
              <div className="w-8 h-px bg-[#00C9B1]/30" />
              <ArrowRight className="w-5 h-5 text-[#00C9B1] -mt-0.5" />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5 font-medium">To</p>
              <div className="flex items-center justify-end gap-1.5">
                <span className="font-semibold text-gray-900 text-sm truncate">{booking.destination}</span>
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getCargoColor(booking.requestedShipmentType)}`}>
            <Package className="w-3 h-3" />
            {booking.requestedShipmentType}
          </span>
          {booking.weight && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200">
              <Weight className="w-3 h-3" />
              {booking.weight >= 1000 ? `${(booking.weight / 1000).toFixed(1)}t` : `${booking.weight} kg`}
            </span>
          )}
          {booking.requestedPickupDate && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
              <Calendar className="w-3 h-3" />
              {format(new Date(booking.requestedPickupDate), 'dd MMM yyyy')}
            </span>
          )}
          {budget && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Banknote className="w-3 h-3" />
              {budget}
            </span>
          )}
        </div>

        {(publication.summary || booking.items) && (
          <p className="text-sm text-gray-600 mb-3 leading-relaxed">
            {publication.summary || booking.items}
          </p>
        )}

        {(booking.specialRequirements || booking.estimatedValue || booking.requestedDeliveryDate) && (
          <button
            onClick={() => setShowDetails(v => !v)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mb-3 transition-colors"
          >
            {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showDetails ? 'Hide details' : 'More details'}
          </button>
        )}
        {showDetails && (
          <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2.5 text-sm">
            {booking.specialRequirements && booking.specialRequirements !== 'null' && (
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-gray-600">{booking.specialRequirements}</span>
              </div>
            )}
            {booking.requestedDeliveryDate && (
              <div className="flex gap-2">
                <Calendar className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span className="text-gray-600">
                  Required by: {format(new Date(booking.requestedDeliveryDate), 'dd MMM yyyy')}
                </span>
              </div>
            )}
            {booking.estimatedValue && (
              <div className="flex gap-2">
                <Banknote className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-gray-600">Cargo value: €{booking.estimatedValue.toLocaleString()}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-1 pt-1 border-t border-gray-100">
          <button
            onClick={() => !likeMutation.isPending && likeMutation.mutate()}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
              isLiked ? 'text-rose-500 bg-rose-50' : 'text-gray-500 hover:text-rose-500 hover:bg-rose-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
            {publication.likesCount > 0 && <span>{publication.likesCount}</span>}
            <span>Interest</span>
          </button>
          <button
            onClick={() => setShowComments(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:text-blue-500 hover:bg-blue-50 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {publication.commentsCount > 0 && <span>{publication.commentsCount}</span>}
            <span>Comment</span>
          </button>
          <div className="flex-1" />
          <Link href="/login">
            <Button size="sm" className="bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-lg h-7 px-3 text-xs font-medium">
              Request Quote
            </Button>
          </Link>
        </div>

        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
            {publication.recentComments.length > 0 && (
              <div className="space-y-2.5">
                {publication.recentComments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="w-7 h-7 shrink-0">
                      <AvatarFallback className="text-[10px] bg-gray-100 text-gray-600">
                        {(comment.user?.name || 'A').substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-xs text-gray-800">{comment.user?.name || 'Anonymous'}</span>
                        <span className="text-[10px] text-gray-400">{timeAgo(comment.createdAt)}</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-2">
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name (optional)"
                className="h-8 text-xs rounded-xl border-gray-200"
              />
              <div className="flex gap-2">
                <Textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Leave a comment or inquiry..."
                  rows={2}
                  className="text-xs rounded-xl resize-none border-gray-200 flex-1"
                />
                <Button
                  onClick={() => { if (newComment.trim()) { commentMutation.mutate(newComment.trim()); } }}
                  disabled={!newComment.trim() || commentMutation.isPending}
                  size="sm"
                  className="h-auto bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-xl px-3 self-stretch"
                >
                  {commentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PublicBookingFeedPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const { data, isLoading } = useQuery<FeedResponse>({
    queryKey: ['/api/public/bookings', page],
    queryFn: async () => {
      const response = await fetch(`/api/public/bookings?page=${page}&limit=20`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    }
  });

  const filteredData = data?.data?.filter(p =>
    searchTerm === '' || !p.booking ||
    p.booking.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.booking.requestedShipmentType.toLowerCase().includes(searchTerm.toLowerCase())
  ) ?? [];

  return (
    <>
      <Helmet>
        <title>FreightMind Freight Exchange — Open Shipments</title>
        <meta name="description" content="Browse open freight shipment requests on FreightMind's public marketplace. Connect shippers with carriers across Europe and beyond." />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="w-8 h-8 rounded-lg bg-[#00C9B1] flex items-center justify-center">
                  <Truck className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-gray-900">FreightMind</span>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-sm text-gray-600 hover:text-gray-900">
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-lg text-sm">
                  Get started
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="bg-gradient-to-br from-[#0B1629] via-[#0f2040] to-[#0B1629] border-b border-gray-800">
          <div className="max-w-4xl mx-auto px-4 py-12 text-center">
            <div className="inline-flex items-center gap-2 bg-[#00C9B1]/10 text-[#00C9B1] px-3 py-1.5 rounded-full text-xs font-medium mb-4 border border-[#00C9B1]/20">
              <Globe className="w-3.5 h-3.5" />
              Live Freight Marketplace
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Open Shipment Requests
            </h1>
            <p className="text-gray-400 text-base max-w-xl mx-auto mb-8">
              Browse live freight bookings from shippers across Europe and beyond. Submit quotes directly.
            </p>
            <div className="max-w-xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by origin, destination or cargo type..."
                className="pl-10 h-11 text-sm rounded-xl bg-white/10 border-white/20 text-white placeholder:text-gray-500 focus:bg-white/15"
              />
            </div>
          </div>
        </div>

        {data && (
          <div className="bg-white border-b border-gray-100">
            <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {data.pagination.total} open shipment{data.pagination.total !== 1 ? 's' : ''}
              </span>
              <span>Updated live</span>
            </div>
          </div>
        )}

        <main className="max-w-4xl mx-auto px-4 py-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                    <div className="flex-1">
                      <div className="h-3 bg-gray-200 rounded w-32 mb-1.5" />
                      <div className="h-2.5 bg-gray-100 rounded w-20" />
                    </div>
                  </div>
                  <div className="h-16 bg-gray-100 rounded-xl mb-4" />
                  <div className="flex gap-2">
                    {[1, 2, 3].map(j => <div key={j} className="h-6 w-20 bg-gray-100 rounded-full" />)}
                  </div>
                </div>
              ))}
            </div>
          ) : filteredData.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <Truck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="font-semibold text-gray-400 text-lg">No shipments found</p>
              <p className="text-sm text-gray-400 mt-1 mb-6">
                {searchTerm ? 'Try adjusting your search' : 'No bookings have been published yet'}
              </p>
              <Link href="/login">
                <Button className="bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-xl">
                  Post a Shipment
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredData.map((publication) => (
                <PublicBookingCard key={publication.id} publication={publication} />
              ))}
            </div>
          )}

          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-xl"
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-500">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(p => p + 1)}
                disabled={page >= data.pagination.totalPages}
                className="rounded-xl"
              >
                Next
              </Button>
            </div>
          )}

          <div className="mt-8 bg-gradient-to-r from-[#0B1629] to-[#0f2040] rounded-2xl p-6 text-center border border-[#00C9B1]/20">
            <Truck className="w-8 h-8 text-[#00C9B1] mx-auto mb-3" />
            <h3 className="font-bold text-white text-lg mb-1">Are you a carrier?</h3>
            <p className="text-gray-400 text-sm mb-4">
              Create a free account to submit quotes and win freight contracts.
            </p>
            <Link href="/register">
              <Button className="bg-[#00C9B1] hover:bg-[#00C9B1]/90 text-white rounded-xl font-medium">
                Join FreightMind Free
              </Button>
            </Link>
          </div>
        </main>

        <footer className="border-t border-gray-200 mt-12 bg-white">
          <div className="max-w-4xl mx-auto px-4 py-8 text-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} FreightMind. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-2">
              <Link href="/terms" className="hover:text-gray-700 transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-gray-700 transition-colors">Privacy</Link>
              <Link href="/contact" className="hover:text-gray-700 transition-colors">Contact</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
