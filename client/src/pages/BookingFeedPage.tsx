import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  MapPin,
  MessageCircle,
  Heart,
  Search,
  Send,
  Trash2,
  Globe,
  MoreHorizontal,
  FileText,
  Copy,
  Check,
  X,
  Facebook,
  Linkedin,
  Truck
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

const SERVICE_ICONS: Record<string, string> = {
  ftl: '🚛', ltl: '📦', express: '⚡', standard: '🚚', reefer: '❄️',
  flatbed: '🏗️', hazmat: '☢️', pharmaceutical: '💊', pharma: '💊',
  electronics: '💻', automotive: '⚙️', fashion: '👗', luxury: '💎',
  food: '🥦', perishable: '🥩', dairy: '🧀', agricultural: '🌾', agri: '🌾',
  chemical: '🧪', machinery: '🔩', construction: '🏗️', textiles: '🧵',
  energy: '⚡', renewable: '🌱', maritime: '🚢', air: '✈️', airfreight: '✈️',
};

function getServiceIcon(type: string): string {
  const t = type.toLowerCase();
  for (const [key, icon] of Object.entries(SERVICE_ICONS)) {
    if (t.includes(key)) return icon;
  }
  return '🚚';
}

function isUrgent(pickupDate?: string): boolean {
  if (!pickupDate) return false;
  return new Date(pickupDate).getTime() - Date.now() < 2 * 24 * 60 * 60 * 1000;
}

function formatPickupDate(date?: string): string {
  if (!date) return 'Flexible';
  const d = new Date(date);
  const diff = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  const m = Math.floor(diff / 60000);
  if (m > 0) return `${m}m ago`;
  return 'Just now';
}

function parseBudget(budgetRange?: string): string | null {
  if (!budgetRange) return null;
  try {
    const b = JSON.parse(budgetRange);
    if (b.min && b.max) return `€${Number(b.min).toLocaleString()} – €${Number(b.max).toLocaleString()}`;
    if (b.min) return `From €${Number(b.min).toLocaleString()}`;
  } catch { return budgetRange; }
  return null;
}

interface SocialShareModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onPublish: (bookingId: number) => void;
  isPublishing: boolean;
}

export function SocialShareModal({ booking, isOpen, onClose, onPublish, isPublishing }: SocialShareModalProps) {
  const [copied, setCopied] = useState(false);
  if (!isOpen || !booking) return null;

  const publicUrl = `${window.location.origin}/feed`;
  const shareText = [
    `🚛 Freight Load Available`,
    `📍 ${booking.origin} → ${booking.destination}`,
    booking.weight ? `⚖️ ${booking.weight.toLocaleString()} kg · ${booking.requestedShipmentType.toUpperCase()}` : `📦 ${booking.requestedShipmentType}`,
    booking.requestedPickupDate ? `📅 Pickup: ${new Date(booking.requestedPickupDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}` : '',
    `\n🔗 View on FreightMind: ${publicUrl}`,
  ].filter(Boolean).join('\n');

  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(publicUrl);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const platforms = [
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'bg-[#0077B5] hover:bg-[#0077B5]/90',
      action: () => window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodeURIComponent('Freight Load Available')}&summary=${encodedText}`, '_blank'),
    },
    {
      name: 'X / Twitter',
      icon: X,
      color: 'bg-gray-900 hover:bg-gray-800 dark:bg-black dark:hover:bg-black/80',
      action: () => window.open(`https://twitter.com/intent/tweet?text=${encodedText}`, '_blank'),
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'bg-[#1877F2] hover:bg-[#1877F2]/90',
      action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`, '_blank'),
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-gray-900 dark:text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-teal-500 dark:text-teal-400" />
            Publish & Share
          </DialogTitle>
          <DialogDescription className="text-gray-500 dark:text-gray-400 text-sm">
            Publish this booking to the public feed and share it on social media.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4 my-2">
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-wider">Preview</p>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-mono whitespace-pre-line">{shareText}</p>
        </div>

        <div className="space-y-2">
          {platforms.map((platform) => (
            <button
              key={platform.name}
              onClick={platform.action}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white transition-opacity ${platform.color}`}
            >
              <platform.icon className="w-4 h-4" />
              Share on {platform.name}
            </button>
          ))}
          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-700 dark:text-gray-200 transition-colors border border-gray-200 dark:border-white/10"
          >
            {copied ? <Check className="w-4 h-4 text-teal-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied to clipboard!' : 'Copy post text'}
          </button>
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-white/10">
          <Button
            onClick={() => { onPublish(booking.id); onClose(); }}
            disabled={isPublishing}
            className="w-full bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] font-bold rounded-xl h-10"
          >
            <Globe className="w-4 h-4 mr-2" />
            {isPublishing ? 'Publishing...' : 'Publish to Public Feed'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface BookingCardProps {
  booking: Booking;
  currentUser: any;
  onLike: (id: number) => void;
  onComment: (id: number, content: string) => void;
  onDeleteComment: (id: number) => void;
  onProposalOpen: (booking: Booking) => void;
  onPublishOpen: (booking: Booking) => void;
  isLiking: boolean;
  isCommenting: boolean;
  isLiked?: boolean;
  showOwnerActions?: boolean;
  onEdit?: (booking: Booking) => void;
  onDelete?: (id: number) => void;
}

export function BookingCard({ booking, currentUser, onLike, onComment, onDeleteComment, onProposalOpen, onPublishOpen, isLiking, isCommenting, isLiked, showOwnerActions, onEdit, onDelete }: BookingCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const urgent = isUrgent(booking.requestedPickupDate);
  const icon = getServiceIcon(booking.requestedShipmentType);
  const budget = parseBudget(booking.budgetRange);
  const hoursAgo = Math.floor((Date.now() - new Date(booking.createdAt).getTime()) / 3600000);

  const handleSendComment = () => {
    const text = commentText.trim();
    if (!text) return;
    onComment(booking.id, text);
    setCommentText('');
  };

  return (
    <div className="bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10 rounded-2xl p-5 hover:border-teal-500/30 transition-all shadow-sm dark:shadow-none">

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center text-xl flex-shrink-0">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">
                {booking.requestedShipmentType}
              </span>
              {urgent && (
                <span className="text-xs bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-semibold border border-orange-200 dark:border-orange-500/30">
                  ⚡ URGENT
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Posted {hoursAgo > 0 ? `${hoursAgo}h ago` : timeAgo(booking.createdAt)}
              {booking.user && (
                <span className="text-gray-300 dark:text-gray-600"> · {booking.user.companyName || booking.user.fullName || booking.user.username}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-full font-semibold border ${
            booking.status === 'approved'
              ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
              : booking.status === 'converted'
              ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30'
              : 'bg-green-50 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-500/30'
          }`}>
            {booking.status === 'converted' ? 'BOOKED' : booking.status === 'approved' ? 'APPROVED' : 'OPEN'}
          </span>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-center transition-colors"
            >
              <MoreHorizontal className="w-4 h-4 text-gray-400 dark:text-gray-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-9 w-44 bg-white dark:bg-[#0B1629] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl z-10 overflow-hidden">
                <button
                  onClick={() => { setMenuOpen(false); onPublishOpen(booking); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Publish & Share
                </button>
                <button
                  onClick={() => { setMenuOpen(false); setShowComments(v => !v); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  View Comments
                </button>
                {showOwnerActions && onEdit && (
                  <button
                    onClick={() => { setMenuOpen(false); onEdit(booking); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    ✏️ Edit Booking
                  </button>
                )}
                {showOwnerActions && onDelete && (
                  <button
                    onClick={() => { setMenuOpen(false); onDelete(booking.id); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Route */}
      <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">FROM</p>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400 shrink-0" />
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{booking.origin}</p>
          </div>
        </div>
        <div className="flex-shrink-0 text-xl text-teal-500 dark:text-teal-400 font-bold">→</div>
        <div className="flex-1 min-w-0 text-right">
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">TO</p>
          <div className="flex items-center justify-end gap-1.5">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{booking.destination}</p>
            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          </div>
        </div>
      </div>

      {/* Chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {booking.weight && (
          <span className="text-xs bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-full text-gray-600 dark:text-gray-300">
            ⚖️ {booking.weight >= 1000 ? `${(booking.weight / 1000).toFixed(1)}t` : `${booking.weight} kg`}
          </span>
        )}
        {booking.estimatedValue && (
          <span className="text-xs bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-full text-gray-600 dark:text-gray-300">
            💰 €{booking.estimatedValue.toLocaleString()}
          </span>
        )}
        {booking.requestedPickupDate && (
          <span className={`text-xs px-3 py-1.5 rounded-full font-medium border ${
            urgent
              ? 'bg-orange-50 dark:bg-orange-500/20 border-orange-200 dark:border-orange-500/30 text-orange-600 dark:text-orange-300'
              : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300'
          }`}>
            📅 {formatPickupDate(booking.requestedPickupDate)}
          </span>
        )}
        {budget && (
          <span className="text-xs bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/20 px-3 py-1.5 rounded-full text-teal-700 dark:text-teal-300">
            💼 {budget}
          </span>
        )}
      </div>

      {/* Notes */}
      {booking.specialRequirements && booking.specialRequirements !== 'null' && (
        <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-4 p-3 bg-gray-50 dark:bg-white/5 rounded-lg border-l-2 border-teal-500/40 leading-relaxed">
          {booking.specialRequirements}
        </p>
      )}
      {!booking.specialRequirements && booking.items && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed line-clamp-2">{booking.items}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-white/5">
        <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
          <button
            onClick={() => onLike(booking.id)}
            disabled={isLiking}
            className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-rose-500 dark:text-rose-400' : 'hover:text-rose-500 dark:hover:text-rose-400'}`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 dark:fill-rose-400' : ''}`} />
            <span>{booking.likesCount ?? 0}</span>
          </button>
          <button
            onClick={() => setShowComments(v => !v)}
            className="flex items-center gap-1.5 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{booking.commentsCount ?? 0}</span>
          </button>
          <span className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            <span>{booking.proposals?.length ?? 0} quote{(booking.proposals?.length ?? 0) !== 1 ? 's' : ''}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPublishOpen(booking)}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Publish</span>
          </button>
          <button
            onClick={() => onProposalOpen(booking)}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] text-xs font-bold rounded-xl transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Send Quote
          </button>
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 space-y-3">
          {booking.comments && booking.comments.length > 0 && (
            <div className="space-y-2.5">
              {booking.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="w-7 h-7 shrink-0">
                    <AvatarFallback className="text-[10px] bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400">
                      {comment.userName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 bg-gray-50 dark:bg-white/5 rounded-xl px-3 py-2 border border-gray-100 dark:border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-xs text-gray-700 dark:text-gray-300">{comment.userName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 dark:text-gray-500">{timeAgo(comment.createdAt)}</span>
                        {currentUser && comment.userId === currentUser.id && (
                          <button onClick={() => onDeleteComment(comment.id)} className="text-gray-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {currentUser ? (
            <div className="flex gap-2">
              <Avatar className="w-7 h-7 shrink-0">
                <AvatarFallback className="text-[10px] bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400">
                  {(currentUser.fullName || currentUser.username || 'U').substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="h-8 text-xs rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment(); } }}
                  disabled={isCommenting}
                />
                <Button
                  size="sm"
                  onClick={handleSendComment}
                  disabled={!commentText.trim() || isCommenting}
                  className="h-8 w-8 p-0 bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] rounded-xl shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400 dark:text-gray-600 text-center py-2">Log in to leave a comment</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function BookingFeedPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedBookingForProposal, setSelectedBookingForProposal] = useState<Booking | null>(null);
  const [shareModalBooking, setShareModalBooking] = useState<Booking | null>(null);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [proposalForm, setProposalForm] = useState({
    carrierName: '', carrierEmail: '', quotedPrice: '', estimatedDays: '', serviceType: '', notes: ''
  });

  const { data: currentUser } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await fetch('/api/user', { credentials: 'include' });
      if (!res.ok) throw new Error('Not authenticated');
      return res.json();
    },
  });

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'marketplace'],
    queryFn: async () => {
      const res = await fetch(`/api/shipment-bookings?view=marketplace&limit=100&t=${Date.now()}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
  });

  const bookings: Booking[] = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];

  const filteredBookings = bookings.filter((b) => {
    const matchSearch = !searchTerm ||
      b.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.requestedShipmentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.items?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchType = typeFilter === 'all' || b.requestedShipmentType.toLowerCase().includes(typeFilter.toLowerCase());
    return matchSearch && matchStatus && matchType;
  });

  const urgentCount = filteredBookings.filter(b => isUrgent(b.requestedPickupDate)).length;

  const likeMutation = useMutation({
    mutationFn: (id: number) => apiRequest('POST', `/api/shipment-bookings/${id}/like`, {}),
    onSuccess: (_data, id) => {
      setLikedIds(prev => {
        const next = new Set(prev);
        if (next.has(id)) { next.delete(id); } else { next.add(id); }
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to register interest', variant: 'destructive' }),
  });

  const commentMutation = useMutation({
    mutationFn: ({ bookingId, content }: { bookingId: number; content: string }) =>
      apiRequest('POST', `/api/shipment-bookings/${bookingId}/comments`, { content }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] }),
    onError: () => toast({ title: 'Error', description: 'Failed to add comment', variant: 'destructive' }),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => apiRequest('DELETE', `/api/shipment-bookings/comments/${commentId}`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] }),
    onError: () => toast({ title: 'Error', description: 'Failed to delete comment', variant: 'destructive' }),
  });

  const publishMutation = useMutation({
    mutationFn: ({ bookingId }: { bookingId: number }) =>
      apiRequest('POST', '/api/feed/bookings/publish', { bookingId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed/bookings'] });
      toast({ title: 'Published!', description: 'Booking is now visible on the public feed.' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to publish booking.', variant: 'destructive' }),
  });

  const proposalMutation = useMutation({
    mutationFn: ({ bookingId, data }: { bookingId: number; data: any }) =>
      apiRequest('POST', '/api/admin/shipment-proposals', { ...data, bookingId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'marketplace'] });
      setSelectedBookingForProposal(null);
      setProposalForm({ carrierName: '', carrierEmail: '', quotedPrice: '', estimatedDays: '', serviceType: '', notes: '' });
      toast({ title: 'Quote Sent', description: 'Your quote has been submitted!' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to submit quote', variant: 'destructive' }),
  });

  const handleProposalSubmit = () => {
    if (!selectedBookingForProposal) return;
    if (!proposalForm.carrierName || !proposalForm.carrierEmail || !proposalForm.quotedPrice || !proposalForm.estimatedDays) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    proposalMutation.mutate({
      bookingId: selectedBookingForProposal.id,
      data: {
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
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B1629]">
      {/* Sticky header */}
      <div className="bg-white/95 dark:bg-[#0B1629]/95 backdrop-blur border-b border-gray-200 dark:border-white/10 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-teal-500 dark:text-teal-400" />
                Freight Exchange
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {filteredBookings.length} shipment{filteredBookings.length !== 1 ? 's' : ''}
                {urgentCount > 0 && (
                  <span className="ml-2 text-orange-500 dark:text-orange-400">· {urgentCount} urgent</span>
                )}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search routes, cargo, keywords..."
                className="pl-9 h-9 text-sm rounded-xl bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-xs w-28 rounded-xl bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-[#0f1e38] border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
                <SelectItem value="all">All status</SelectItem>
                <SelectItem value="pending">Open</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="converted">Booked</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-9 text-xs w-28 rounded-xl bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-[#0f1e38] border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="ftl">FTL</SelectItem>
                <SelectItem value="ltl">LTL</SelectItem>
                <SelectItem value="express">Express</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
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
              <div key={i} className="bg-white dark:bg-[#0f1e38] rounded-2xl border border-gray-200 dark:border-white/10 p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-white/5 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-3 bg-gray-100 dark:bg-white/5 rounded w-24 mb-1.5" />
                    <div className="h-2.5 bg-gray-100 dark:bg-white/5 rounded w-16" />
                  </div>
                </div>
                <div className="h-14 bg-gray-100 dark:bg-white/5 rounded-xl mb-4" />
                <div className="flex gap-2">
                  {[1, 2, 3].map(j => <div key={j} className="h-6 w-20 bg-gray-100 dark:bg-white/5 rounded-full" />)}
                </div>
              </div>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-16">
            <Truck className="w-12 h-12 text-gray-200 dark:text-white/10 mx-auto mb-3" />
            <p className="font-semibold text-gray-400 dark:text-gray-500 text-lg">No shipments found</p>
            <p className="text-sm text-gray-300 dark:text-gray-600 mt-1">Try adjusting your search or filters</p>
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
                onProposalOpen={(b) => setSelectedBookingForProposal(b)}
                onPublishOpen={(b) => setShareModalBooking(b)}
                isLiking={likeMutation.isPending}
                isCommenting={commentMutation.isPending}
                isLiked={likedIds.has(booking.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Social Share Modal */}
      <SocialShareModal
        booking={shareModalBooking}
        isOpen={!!shareModalBooking}
        onClose={() => setShareModalBooking(null)}
        onPublish={(id) => publishMutation.mutate({ bookingId: id })}
        isPublishing={publishMutation.isPending}
      />

      {/* Quote Dialog */}
      <Dialog open={!!selectedBookingForProposal} onOpenChange={(open) => !open && setSelectedBookingForProposal(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-teal-500 dark:text-teal-400" />
              Send Quote
            </DialogTitle>
            {selectedBookingForProposal && (
              <DialogDescription className="text-gray-500 dark:text-gray-400 text-sm">
                {selectedBookingForProposal.origin} → {selectedBookingForProposal.destination}
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Carrier Name *</Label>
                <Input value={proposalForm.carrierName} onChange={(e) => setProposalForm(p => ({ ...p, carrierName: e.target.value }))} className="mt-1 h-11 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white" placeholder="Your company" />
              </div>
              <div>
                <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Email *</Label>
                <Input type="email" value={proposalForm.carrierEmail} onChange={(e) => setProposalForm(p => ({ ...p, carrierEmail: e.target.value }))} className="mt-1 h-11 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white" placeholder="contact@carrier.com" />
              </div>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Quoted Price (€) *</Label>
                <Input type="number" value={proposalForm.quotedPrice} onChange={(e) => setProposalForm(p => ({ ...p, quotedPrice: e.target.value }))} className="mt-1 h-11 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white" placeholder="2500" />
              </div>
              <div>
                <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Transit Days *</Label>
                <Input type="number" value={proposalForm.estimatedDays} onChange={(e) => setProposalForm(p => ({ ...p, estimatedDays: e.target.value }))} className="mt-1 h-11 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white" placeholder="3" />
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Service Type</Label>
              <Select value={proposalForm.serviceType} onValueChange={(v) => setProposalForm(p => ({ ...p, serviceType: v }))}>
                <SelectTrigger className="mt-1 h-9 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300">
                  <SelectValue placeholder="Select service..." />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#0f1e38] border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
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
              <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">Notes</Label>
              <Textarea value={proposalForm.notes} onChange={(e) => setProposalForm(p => ({ ...p, notes: e.target.value }))} className="mt-1 text-sm rounded-xl bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white resize-none" rows={3} placeholder="Additional details..." />
            </div>
            <Button onClick={handleProposalSubmit} disabled={proposalMutation.isPending} className="w-full bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] rounded-xl h-9 font-bold">
              {proposalMutation.isPending ? 'Submitting...' : 'Submit Quote'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
