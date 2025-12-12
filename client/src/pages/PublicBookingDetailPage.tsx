import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRoute, Link } from 'wouter';
import { Helmet } from 'react-helmet';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MapPin, 
  Package, 
  Calendar,
  Weight,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Send,
  Twitter,
  Linkedin,
  Facebook,
  Link as LinkIcon,
  Truck,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';

interface BookingDetail {
  success: boolean;
  data: {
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
    comments: Array<{
      id: number;
      content: string;
      displayName: string | null;
      createdAt: string;
      user: { id: number; name: string; avatar: string | null } | null;
    }>;
  };
}

export default function PublicBookingDetailPage() {
  const [, params] = useRoute('/feed/:slug');
  const slug = params?.slug;
  
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery<BookingDetail>({
    queryKey: ['/api/public/bookings', slug],
    queryFn: async () => {
      const response = await fetch(`/api/public/bookings/${slug}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Booking not found');
      }
      return response.json();
    },
    enabled: !!slug
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/public/bookings/${slug}/likes`, {
        method: 'POST',
        credentials: 'include'
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      setIsLiked(data.liked);
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings', slug] });
    }
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`/api/public/bookings/${slug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content, displayName: displayName || 'Anonymous' })
      });
      return response.json();
    },
    onSuccess: () => {
      setNewComment('');
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings', slug] });
      toast({ title: 'Comment added!' });
    }
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/public/bookings/${slug}/share`, {
        method: 'POST',
        credentials: 'include'
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/public/bookings', slug] });
    }
  });

  const handleShare = async (platform: string) => {
    const url = window.location.href;
    const text = data?.data?.headline || `Shipment from ${data?.data?.booking?.origin} to ${data?.data?.booking?.destination}`;
    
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

  if (!slug) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-500">Invalid booking link</p>
          <Link href="/feed">
            <Button className="mt-4">Back to Feed</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const publication = data?.data;
  const booking = publication?.booking;

  const metaTitle = publication?.headline 
    ? `${publication.headline} | FreightMind`
    : booking 
      ? `Shipment: ${booking.origin.split(',')[0]} to ${booking.destination.split(',')[0]} | FreightMind`
      : 'Booking Details | FreightMind';

  const metaDescription = publication?.summary 
    || (booking ? `${booking.requestedShipmentType} shipment from ${booking.origin} to ${booking.destination}` : 'View booking details on FreightMind');

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={window.location.href} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
      </Helmet>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/feed">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Feed
                </Button>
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
          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          )}

          {error && (
            <Card className="p-8 text-center">
              <p className="text-gray-500">Unable to load booking. Please try again later.</p>
              <Link href="/feed">
                <Button className="mt-4">Back to Feed</Button>
              </Link>
            </Card>
          )}

          {publication && booking && (
            <Card className="rounded-xl border border-gray-200 dark:border-gray-700">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={publication.user?.avatar || undefined} />
                      <AvatarFallback className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-lg">
                        {publication.user?.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-lg">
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
                    <span className="text-sm text-gray-500">
                      {format(new Date(publication.publishedAt), 'MMMM d, yyyy')}
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {publication.headline && (
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {publication.headline}
                  </h1>
                )}

                <div className="flex items-center gap-3 text-xl font-semibold text-gray-800 dark:text-gray-200">
                  <MapPin className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  <span>{booking.origin}</span>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                  <span>{booking.destination}</span>
                </div>

                {publication.summary && (
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {publication.summary}
                  </p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <Package className="w-5 h-5 text-blue-600" />
                    <span className="text-sm text-gray-500">Type</span>
                    <span className="font-medium capitalize">{booking.requestedShipmentType}</span>
                  </div>
                  {booking.weight && (
                    <div className="flex flex-col items-center gap-2 text-center">
                      <Weight className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-gray-500">Weight</span>
                      <span className="font-medium">{booking.weight} kg</span>
                    </div>
                  )}
                  {booking.requestedPickupDate && (
                    <div className="flex flex-col items-center gap-2 text-center">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-gray-500">Pickup</span>
                      <span className="font-medium">{format(new Date(booking.requestedPickupDate), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {booking.requestedDeliveryDate && (
                    <div className="flex flex-col items-center gap-2 text-center">
                      <Truck className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-gray-500">Delivery</span>
                      <span className="font-medium">{format(new Date(booking.requestedDeliveryDate), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>

                {booking.items && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Cargo Description</h3>
                    <p className="text-gray-700 dark:text-gray-300">{booking.items}</p>
                  </div>
                )}

                <Badge 
                  className={`
                    ${booking.status === 'pending' ? 'bg-yellow-100 border-yellow-500 text-yellow-600' : ''}
                    ${booking.status === 'approved' ? 'bg-green-100 border-green-500 text-green-600' : ''}
                    ${booking.status === 'converted' ? 'bg-blue-100 border-blue-500 text-blue-600' : ''}
                  `}
                >
                  Status: {booking.status}
                </Badge>

                <Separator />

                <div className="flex items-center gap-6">
                  <button
                    onClick={() => likeMutation.mutate()}
                    className={`flex items-center gap-2 text-base transition-colors ${
                      isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                    }`}
                    disabled={likeMutation.isPending}
                  >
                    <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{publication.likesCount} likes</span>
                  </button>

                  <span className="flex items-center gap-2 text-base text-gray-500">
                    <MessageCircle className="w-6 h-6" />
                    <span>{publication.commentsCount} comments</span>
                  </span>

                  <div className="relative">
                    <button
                      onClick={() => setShowShareMenu(!showShareMenu)}
                      className="flex items-center gap-2 text-base text-gray-500 hover:text-green-500 transition-colors"
                    >
                      <Share2 className="w-6 h-6" />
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

                <Separator />

                <div className="space-y-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                    Comments ({publication.comments?.length || 0})
                  </h3>

                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-gray-200 text-gray-600">You</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder="Your name (optional for guests)"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="text-sm"
                      />
                      <div className="flex gap-2">
                        <Textarea
                          placeholder="Write a comment..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="min-h-[80px] text-sm resize-none"
                        />
                        <Button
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

                  <div className="space-y-4">
                    {publication.comments?.map((comment) => (
                      <div key={comment.id} className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={comment.user?.avatar || undefined} />
                          <AvatarFallback>
                            {(comment.user?.name || comment.displayName || 'A').charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">
                              {comment.user?.name || comment.displayName || 'Anonymous'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {format(new Date(comment.createdAt), 'MMM d, yyyy h:mm a')}
                            </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                        </div>
                      </div>
                    ))}

                    {(!publication.comments || publication.comments.length === 0) && (
                      <p className="text-center text-gray-500 py-4">
                        No comments yet. Be the first to comment!
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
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
