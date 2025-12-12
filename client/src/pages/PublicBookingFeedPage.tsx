import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, Link } from 'wouter';
import { Helmet } from 'react-helmet';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MapPin, 
  Package, 
  Calendar,
  Weight,
  ArrowRight,
  Loader2,
  Send,
  Twitter,
  Linkedin,
  Facebook,
  Link as LinkIcon,
  ChevronDown,
  ChevronUp,
  Truck,
  Clock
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

function BookingCard({ publication }: { publication: BookingPublication }) {
  const [showComments, setShowComments] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const { toast } = useToast();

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
    }
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/public/bookings/${publication.publicSlug}/share`, {
        method: 'POST',
        credentials: 'include'
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings'] });
    }
  });

  const handleShare = async (platform: string) => {
    const url = `${window.location.origin}/feed/${publication.publicSlug}`;
    const text = publication.headline || `Shipment from ${publication.booking?.origin} to ${publication.booking?.destination}`;
    
    shareMutation.mutate();
    
    if (platform === 'copy') {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied!' });
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
    }
    setShowShareMenu(false);
  };

  const booking = publication.booking;
  if (!booking) return null;

  const originCity = booking.origin.split(',')[0];
  const destCity = booking.destination.split(',')[0];

  return (
    <Card className="rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={publication.user?.avatar || undefined} />
              <AvatarFallback className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                {publication.user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {publication.user?.name || 'Anonymous'}
              </p>
              {publication.user?.company && (
                <p className="text-sm text-gray-500">{publication.user.company}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {publication.isFeatured && (
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                Featured
              </Badge>
            )}
            <span className="text-xs text-gray-500">
              {format(new Date(publication.publishedAt), 'MMM d, yyyy')}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Link href={`/feed/${publication.publicSlug}`}>
          <div className="cursor-pointer group">
            {publication.headline && (
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                {publication.headline}
              </h3>
            )}

            <div className="flex items-center gap-2 text-base font-medium text-gray-800 dark:text-gray-200">
              <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>{originCity}</span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span>{destCity}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Package className="w-4 h-4" />
                <span className="capitalize">{booking.requestedShipmentType}</span>
              </div>
              {booking.weight && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Weight className="w-4 h-4" />
                  <span>{booking.weight} kg</span>
                </div>
              )}
              {booking.requestedPickupDate && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span>Pickup: {format(new Date(booking.requestedPickupDate), 'MMM d')}</span>
                </div>
              )}
              {booking.requestedDeliveryDate && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Truck className="w-4 h-4" />
                  <span>Delivery: {format(new Date(booking.requestedDeliveryDate), 'MMM d')}</span>
                </div>
              )}
            </div>

            {booking.items && (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {booking.items}
              </p>
            )}
          </div>
        </Link>

        <Badge 
          className={`
            ${booking.status === 'pending' ? 'bg-yellow-100 border-yellow-500 text-yellow-600' : ''}
            ${booking.status === 'approved' ? 'bg-green-100 border-green-500 text-green-600' : ''}
            ${booking.status === 'converted' ? 'bg-blue-100 border-blue-500 text-blue-600' : ''}
          `}
        >
          {booking.status}
        </Badge>

        <Separator />

        <div className="flex items-center gap-6">
          <button
            onClick={() => likeMutation.mutate()}
            className={`flex items-center gap-2 text-sm transition-colors ${
              isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
            }`}
            disabled={likeMutation.isPending}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span>{publication.likesCount}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-500 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{publication.commentsCount}</span>
            {showComments ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-green-500 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span>Share</span>
            </button>

            {showShareMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-2 z-10">
                <div className="flex gap-2">
                  <button onClick={() => handleShare('twitter')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <Twitter className="w-5 h-5 text-blue-400" />
                  </button>
                  <button onClick={() => handleShare('linkedin')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <Linkedin className="w-5 h-5 text-blue-700" />
                  </button>
                  <button onClick={() => handleShare('facebook')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <Facebook className="w-5 h-5 text-blue-600" />
                  </button>
                  <button onClick={() => handleShare('copy')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <LinkIcon className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {showComments && (
          <div className="space-y-4 pt-2">
            {publication.recentComments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={comment.user?.avatar || undefined} />
                  <AvatarFallback className="text-xs">
                    {comment.user?.name?.charAt(0) || 'A'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{comment.user?.name || 'Anonymous'}</span>
                    <span className="text-xs text-gray-500">
                      {format(new Date(comment.createdAt), 'MMM d')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{comment.content}</p>
                </div>
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">You</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Input
                  placeholder="Your name (optional)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="h-8 text-sm"
                />
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="min-h-[60px] text-sm resize-none"
                  />
                  <Button
                    size="sm"
                    onClick={() => newComment && commentMutation.mutate(newComment)}
                    disabled={!newComment || commentMutation.isPending}
                    className="self-end"
                  >
                    {commentMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function PublicBookingFeedPage() {
  const [location] = useLocation();
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery<FeedResponse>({
    queryKey: ['/api/public/bookings', page],
  });

  return (
    <>
      <Helmet>
        <title>Booking Feed | FreightMind - Logistics Community</title>
        <meta name="description" content="Explore shipping opportunities and logistics bookings. Connect with shippers and carriers worldwide on FreightMind." />
        <meta property="og:title" content="FreightMind Booking Feed" />
        <meta property="og:description" content="Discover shipping opportunities and connect with the logistics community" />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/">
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent cursor-pointer">
                  FreightMind
                </h1>
              </Link>
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button variant="outline" size="sm">Sign In</Button>
                </Link>
                <Link href="/welcome">
                  <Button size="sm" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Shipping Opportunities
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Browse current shipping requests and connect with carriers worldwide
            </p>
          </div>

          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          )}

          {error && (
            <Card className="p-8 text-center">
              <p className="text-gray-500">Unable to load feed. Please try again later.</p>
            </Card>
          )}

          {data?.data && data.data.length === 0 && (
            <Card className="p-12 text-center">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No bookings yet
              </h3>
              <p className="text-gray-500 mb-4">
                Be the first to share a shipping request with the community
              </p>
              <Link href="/login">
                <Button>Create Your First Booking</Button>
              </Link>
            </Card>
          )}

          <div className="space-y-6">
            {data?.data?.map((publication) => (
              <BookingCard key={publication.id} publication={publication} />
            ))}
          </div>

          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-600">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(p => p + 1)}
                disabled={page >= data.pagination.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </main>

        <footer className="border-t border-gray-200 dark:border-gray-700 mt-12">
          <div className="max-w-3xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} FreightMind. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-2">
              <Link href="/terms" className="hover:text-blue-600">Terms</Link>
              <Link href="/privacy" className="hover:text-blue-600">Privacy</Link>
              <Link href="/contact" className="hover:text-blue-600">Contact</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
