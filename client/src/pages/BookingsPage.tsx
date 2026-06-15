import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { BookingCard, SocialShareModal } from './BookingFeedPage';
import {
  MapPin,
  Calendar,
  Package,
  Plus,
  Search,
  FileText,
  Truck,
  Check,
  X,
  DollarSign,
  Clock,
  User,
  Phone,
  Mail,
  AlertCircle,
  Send,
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
  comments?: any[];
  likesCount?: number;
  commentsCount?: number;
}

const emptyForm = {
  origin: '', destination: '', requestedShipmentType: '',
  weight: '', dimensions: '', items: '', specialRequirements: '',
  requestedPickupDate: '', requestedDeliveryDate: '',
  estimatedValue: '', contactName: '', contactPhone: '',
  contactEmail: '', budgetRange: ''
};

interface CreateModalProps {
  isOpen: boolean;
  editing: Booking | null;
  formData: typeof emptyForm;
  setFormData: (data: typeof emptyForm) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isPending: boolean;
}

function CreateModal({ isOpen, editing, formData, setFormData, onSubmit, onClose, isPending }: CreateModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#0B1629] border border-gray-200 dark:border-teal-500/20 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {editing ? '✏️ Edit Booking' : '+ New Booking Request'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-center text-gray-400 dark:text-gray-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Route */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" /> Route
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AddressAutocomplete id="origin" label="Origin" placeholder="e.g., Hamburg, Germany"
                value={formData.origin} onChange={(v) => setFormData({ ...formData, origin: v })} required />
              <AddressAutocomplete id="destination" label="Destination" placeholder="e.g., Dubai, UAE"
                value={formData.destination} onChange={(v) => setFormData({ ...formData, destination: v })} required />
            </div>
          </div>

          {/* Shipment */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Package className="w-3.5 h-3.5" /> Cargo
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Shipment Type *</Label>
                <select required value={formData.requestedShipmentType}
                  onChange={(e) => setFormData({ ...formData, requestedShipmentType: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:border-teal-500/50">
                  <option value="">Select type…</option>
                  <option value="standard">Standard</option>
                  <option value="express">Express</option>
                  <option value="ftl">FTL</option>
                  <option value="ltl">LTL</option>
                  <option value="overnight">Overnight</option>
                  <option value="freight">Freight</option>
                  <option value="international">International</option>
                  <option value="reefer">Refrigerated</option>
                  <option value="hazmat">Hazardous</option>
                </select>
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Weight (kg)</Label>
                <Input type="number" value={formData.weight} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} placeholder="0" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Est. Value (€)</Label>
                <Input type="number" value={formData.estimatedValue} onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })} placeholder="0" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Dimensions (L×W×H cm)</Label>
                <Input value={formData.dimensions} onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })} placeholder="120 x 80 x 100" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Budget Range</Label>
                <Input value={formData.budgetRange} onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })} placeholder="e.g., €1,000–€2,000" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> Schedule
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Pickup Date</Label>
                <Input type="date" value={formData.requestedPickupDate} onChange={(e) => setFormData({ ...formData, requestedPickupDate: e.target.value })} className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:border-teal-500/50" />
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Delivery Date</Label>
                <Input type="date" value={formData.requestedDeliveryDate} onChange={(e) => setFormData({ ...formData, requestedDeliveryDate: e.target.value })} className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:border-teal-500/50" />
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Name</Label>
                <Input value={formData.contactName} onChange={(e) => setFormData({ ...formData, contactName: e.target.value })} placeholder="John Smith" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Phone</Label>
                <Input value={formData.contactPhone} onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })} placeholder="+49 123 456" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Email</Label>
                <Input type="email" value={formData.contactEmail} onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })} placeholder="j@company.com" className="mt-1 h-10 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:border-teal-500/50" />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5" /> Details
            </p>
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Items Description *</Label>
                <Textarea required value={formData.items} onChange={(e) => setFormData({ ...formData, items: e.target.value })} placeholder="Describe the items being shipped…" rows={2} minLength={2} className="mt-1 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 resize-none focus:border-teal-500/50" />
                {formData.items && formData.items.length < 2 && (
                  <p className="text-red-500 text-xs mt-1">Must be at least 2 characters</p>
                )}
              </div>
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">Special Requirements</Label>
                <Textarea value={formData.specialRequirements} onChange={(e) => setFormData({ ...formData, specialRequirements: e.target.value })} placeholder="Temperature control, fragile, dangerous goods…" rows={2} className="mt-1 rounded-xl text-sm bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 resize-none focus:border-teal-500/50" />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="flex-1 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] text-sm font-bold transition-colors disabled:opacity-50">
              {isPending ? 'Saving…' : editing ? 'Update Booking' : 'Create Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'bookings' | 'proposals'>('bookings');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [shareModalBooking, setShareModalBooking] = useState<Booking | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [selectedBookingForQuote, setSelectedBookingForQuote] = useState<Booking | null>(null);
  const defaultValidUntil = () =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [quoteForm, setQuoteForm] = useState({ quoteAmount: '', currency: '€', validUntil: defaultValidUntil(), message: '' });

  const { data: currentUser } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await fetch('/api/user', { credentials: 'include' });
      if (!res.ok) throw new Error('Not authenticated');
      return res.json();
    },
  });

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'my-bookings'],
    queryFn: async () => {
      const res = await fetch('/api/shipment-bookings?view=my-bookings&limit=50', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
  });

  const { data: proposalsData, isLoading: proposalsLoading } = useQuery({
    queryKey: ['/api/booking-proposals'],
    queryFn: async () => {
      const res = await fetch('/api/booking-proposals', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch proposals');
      return res.json();
    },
    enabled: activeTab === 'proposals',
  });

  const bookings: Booking[] = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];
  const proposals: any[] = Array.isArray(proposalsData) ? proposalsData : proposalsData?.data || [];

  const filteredBookings = bookings.filter((b) => {
    const matchSearch = !searchTerm ||
      b.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.requestedShipmentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.contactName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const approvedCount = bookings.filter(b => b.status === 'approved').length;
  const convertedCount = bookings.filter(b => b.status === 'converted').length;

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/shipment-bookings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      setShowCreateForm(false);
      setFormData(emptyForm);
      toast({ title: 'Booking created!' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to create booking', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest('PUT', `/api/shipment-bookings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      setEditingBooking(null);
      setShowCreateForm(false);
      setFormData(emptyForm);
      toast({ title: 'Booking updated!' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to update booking', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest('DELETE', `/api/shipment-bookings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      toast({ title: 'Booking deleted' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to delete booking', variant: 'destructive' }),
  });

  const acceptMutation = useMutation({
    mutationFn: (proposalId: number) => apiRequest('POST', `/api/booking-proposals/${proposalId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/booking-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      toast({ title: 'Proposal accepted!' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to accept proposal', variant: 'destructive' }),
  });

  const rejectMutation = useMutation({
    mutationFn: (proposalId: number) => apiRequest('POST', `/api/booking-proposals/${proposalId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/booking-proposals'] });
      toast({ title: 'Proposal rejected' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to reject proposal', variant: 'destructive' }),
  });

  const publishMutation = useMutation({
    mutationFn: ({ bookingId }: { bookingId: number }) =>
      apiRequest('POST', '/api/feed/bookings/publish', { bookingId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      toast({ title: 'Published!', description: 'Booking is now on the public feed.' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to publish booking.', variant: 'destructive' }),
  });

  const quoteMutation = useMutation({
    mutationFn: ({ bookingId, data }: { bookingId: number; data: any }) =>
      apiRequest('POST', '/api/admin/shipment-proposals', { ...data, bookingId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      setSelectedBookingForQuote(null);
      setQuoteForm({ quoteAmount: '', currency: '€', validUntil: defaultValidUntil(), message: '' });
      toast({ title: 'Quote Sent! ✓', description: 'Your quote has been submitted to the shipper.' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to submit quote', variant: 'destructive' }),
  });

  const handleQuoteSubmit = () => {
    if (!selectedBookingForQuote) return;
    if (!quoteForm.quoteAmount) {
      toast({ title: 'Quote amount required', description: 'Please enter a quote amount.', variant: 'destructive' });
      return;
    }
    quoteMutation.mutate({
      bookingId: selectedBookingForQuote.id,
      data: {
        proposedShipmentType: selectedBookingForQuote.requestedShipmentType || 'standard',
        proposedPrice: parseFloat(quoteForm.quoteAmount),
        estimatedDeliveryDate: quoteForm.validUntil,
        carrier: (currentUser as any)?.companyName || (currentUser as any)?.fullName || (currentUser as any)?.username || 'Carrier',
        vehicleType: 'truck',
        notes: quoteForm.message
          ? `[${quoteForm.currency}${quoteForm.quoteAmount} valid until ${quoteForm.validUntil}] ${quoteForm.message}`
          : `[${quoteForm.currency}${quoteForm.quoteAmount} valid until ${quoteForm.validUntil}]`,
        createdByUserId: (currentUser as any)?.id || 1,
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.items || formData.items.trim().length < 2) {
      toast({ title: 'Validation Error', description: 'Items description must be at least 2 characters', variant: 'destructive' });
      return;
    }
    const submitData = {
      ...formData,
      items: formData.items.trim(),
      weight: formData.weight ? parseFloat(formData.weight) : undefined,
      estimatedValue: formData.estimatedValue ? parseFloat(formData.estimatedValue) : undefined,
    };
    if (editingBooking) {
      updateMutation.mutate({ id: editingBooking.id, ...submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (booking: Booking) => {
    setEditingBooking(booking);
    setFormData({
      origin: booking.origin, destination: booking.destination,
      requestedShipmentType: booking.requestedShipmentType,
      weight: booking.weight?.toString() || '',
      dimensions: booking.dimensions || '',
      items: booking.items || '',
      specialRequirements: booking.specialRequirements || '',
      requestedPickupDate: booking.requestedPickupDate || '',
      requestedDeliveryDate: booking.requestedDeliveryDate || '',
      estimatedValue: booking.estimatedValue?.toString() || '',
      contactName: booking.contactName || '',
      contactPhone: booking.contactPhone || '',
      contactEmail: booking.contactEmail || '',
      budgetRange: booking.budgetRange || ''
    });
    setShowCreateForm(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Delete this booking?')) deleteMutation.mutate(id);
  };

  const formatCurrency = (v: any) => `€${Number(v).toLocaleString()}`;
  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B1629]">
      {/* Sticky header */}
      <div className="bg-white/95 dark:bg-[#0B1629]/95 backdrop-blur border-b border-gray-200 dark:border-white/10 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-teal-500 dark:text-teal-400" />
                {t('booking.title', 'My Bookings')}
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {t('booking.subtitle', 'Manage your freight booking requests')}
              </p>
            </div>
            <button
              onClick={() => { setEditingBooking(null); setFormData(emptyForm); setShowCreateForm(true); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] text-sm font-bold rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Booking</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1">
            {[
              { key: 'bookings', label: 'My Bookings', count: bookings.length, icon: Package },
              { key: 'proposals', label: 'Proposals', count: proposals.length, icon: FileText },
            ].map(({ key, label, count, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === key
                    ? 'bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-500/20'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === key
                    ? 'bg-teal-500 text-white dark:text-[#0B1629]'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'
                }`}>
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === 'bookings' && (
          <>
            {/* Stats */}
            <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
              {[
                { label: 'Total', value: bookings.length, color: 'text-gray-900 dark:text-white' },
                { label: 'Open', value: pendingCount, color: 'text-green-600 dark:text-green-400' },
                { label: 'Approved', value: approvedCount, color: 'text-teal-600 dark:text-teal-400' },
                { label: 'Converted', value: convertedCount, color: 'text-blue-600 dark:text-blue-400' },
              ].map(stat => (
                <div key={stat.label} className="flex-shrink-0 px-4 py-2.5 bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10 rounded-xl text-center min-w-16">
                  <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Search */}
            <div className="flex gap-2 mb-5">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search bookings…"
                  className="w-full pl-9 pr-4 h-9 rounded-xl text-sm bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-teal-500/50"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-3 rounded-xl text-xs bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 focus:outline-none focus:border-teal-500/50"
              >
                <option value="all">All status</option>
                <option value="pending">Open</option>
                <option value="approved">Approved</option>
                <option value="converted">Converted</option>
              </select>
            </div>

            {/* Cards */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white dark:bg-[#0f1e38] rounded-2xl border border-gray-200 dark:border-white/10 p-5 animate-pulse">
                    <div className="h-4 bg-gray-100 dark:bg-white/5 rounded w-1/3 mb-3" />
                    <div className="h-12 bg-gray-100 dark:bg-white/5 rounded-xl mb-3" />
                    <div className="flex gap-2">
                      <div className="h-6 w-20 bg-gray-100 dark:bg-white/5 rounded-full" />
                      <div className="h-6 w-24 bg-gray-100 dark:bg-white/5 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-16">
                <Truck className="w-12 h-12 text-gray-200 dark:text-white/10 mx-auto mb-3" />
                <p className="font-semibold text-gray-400 dark:text-gray-500 text-lg">No bookings yet</p>
                <p className="text-sm text-gray-300 dark:text-gray-600 mt-1 mb-4">Create your first booking to get started</p>
                <button
                  onClick={() => { setEditingBooking(null); setFormData(emptyForm); setShowCreateForm(true); }}
                  className="px-6 py-2.5 bg-teal-500 hover:bg-teal-400 text-white dark:text-[#0B1629] text-sm font-bold rounded-xl transition-colors"
                >
                  + Create First Booking
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking as any}
                    currentUser={currentUser}
                    onLike={() => {}}
                    onComment={() => {}}
                    onDeleteComment={() => {}}
                    onProposalOpen={(b) => {
                      setSelectedBookingForQuote(b as any);
                      setQuoteForm({ quoteAmount: '', currency: '€', validUntil: defaultValidUntil(), message: '' });
                    }}
                    onPublishOpen={(b) => setShareModalBooking(b as any)}
                    isLiking={false}
                    isCommenting={false}
                    showOwnerActions
                    onEdit={(b) => handleEdit(b as any)}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'proposals' && (
          <div className="space-y-4">
            {proposalsLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500" />
              </div>
            ) : proposals.length === 0 ? (
              <div className="text-center py-16">
                <FileText className="w-12 h-12 text-gray-200 dark:text-white/10 mx-auto mb-3" />
                <p className="font-semibold text-gray-400 dark:text-gray-500 text-lg">No proposals yet</p>
                <p className="text-sm text-gray-300 dark:text-gray-600 mt-1">Proposals from carriers will appear here</p>
              </div>
            ) : (
              proposals.map((proposal: any) => (
                <div key={proposal.id} className="bg-white dark:bg-[#0f1e38] border border-gray-200 dark:border-white/10 rounded-2xl p-5 shadow-sm dark:shadow-none">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center text-sm font-bold text-teal-600 dark:text-teal-400">
                        {(proposal.carrierName || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{proposal.carrierName || 'Carrier'}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{proposal.bookingOrigin} → {proposal.bookingDestination}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                      proposal.status === 'accepted'
                        ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'
                        : proposal.status === 'rejected'
                        ? 'bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30'
                        : 'bg-orange-50 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-500/30'
                    }`}>
                      {proposal.status || 'Pending'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl p-2.5 text-center">
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Price</p>
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                        {proposal.quotedPrice ? formatCurrency(proposal.quotedPrice) : '—'}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl p-2.5 text-center">
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">Service</p>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-0.5">
                        {proposal.proposedShipmentType || proposal.vehicleType || 'Truck'}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl p-2.5 text-center">
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">ETA</p>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-0.5">
                        {proposal.estimatedDeliveryDate ? formatDate(proposal.estimatedDeliveryDate) : '—'}
                      </p>
                    </div>
                  </div>

                  {proposal.notes && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-4 p-2.5 bg-gray-50 dark:bg-white/5 rounded-lg border-l-2 border-teal-500/40">
                      {proposal.notes}
                    </p>
                  )}

                  {proposal.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptMutation.mutate(proposal.id)}
                        disabled={acceptMutation.isPending}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-xl transition-colors"
                      >
                        <Check className="w-4 h-4" /> Accept
                      </button>
                      <button
                        onClick={() => rejectMutation.mutate(proposal.id)}
                        disabled={rejectMutation.isPending}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 text-sm rounded-xl transition-colors"
                      >
                        <X className="w-4 h-4" /> Decline
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <CreateModal
        isOpen={showCreateForm}
        editing={editingBooking}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        onClose={() => { setShowCreateForm(false); setEditingBooking(null); setFormData(emptyForm); }}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      {/* Send Quote Dialog */}
      <Dialog open={!!selectedBookingForQuote} onOpenChange={(open) => !open && setSelectedBookingForQuote(null)}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden rounded-2xl bg-[#111d2e] border border-white/10 text-white [&>button]:text-white/60 [&>button]:hover:text-white">
          <div className="bg-[#0B1629] px-6 py-4 border-b border-white/10">
            <DialogTitle className="text-white flex items-center gap-2 text-base font-semibold">
              <Send className="w-4 h-4 text-[#00C9B1]" />
              Send Quote
            </DialogTitle>
            {selectedBookingForQuote && (
              <DialogDescription className="text-[#8ca0b8] text-xs mt-1">
                <span className="text-white/70 font-medium">
                  {selectedBookingForQuote.items || selectedBookingForQuote.requestedShipmentType}
                </span>
                {' · '}
                {selectedBookingForQuote.origin} → {selectedBookingForQuote.destination}
              </DialogDescription>
            )}
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <Label className="text-xs font-medium text-[#8ca0b8]">Quote Amount <span className="text-[#00C9B1]">*</span></Label>
              <div className="flex gap-2 mt-1.5">
                <Select value={quoteForm.currency} onValueChange={(v) => setQuoteForm(p => ({ ...p, currency: v }))}>
                  <SelectTrigger className="w-20 h-11 text-sm rounded-xl bg-white/5 border-white/10 text-white shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f1e38] border-white/10 text-white">
                    <SelectItem value="€">€ EUR</SelectItem>
                    <SelectItem value="$">$ USD</SelectItem>
                    <SelectItem value="£">£ GBP</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  value={quoteForm.quoteAmount}
                  onChange={(e) => setQuoteForm(p => ({ ...p, quoteAmount: e.target.value }))}
                  className="flex-1 h-11 text-sm rounded-xl bg-white/5 border-white/[0.12] text-white placeholder:text-white/30 focus:border-[#00C9B1]/50"
                  placeholder="e.g. 2500"
                  min="0"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium text-[#8ca0b8]">Valid Until <span className="text-[#00C9B1]">*</span></Label>
              <Input
                type="date"
                value={quoteForm.validUntil}
                onChange={(e) => setQuoteForm(p => ({ ...p, validUntil: e.target.value }))}
                className="mt-1.5 h-11 text-sm rounded-xl bg-white/5 border-white/[0.12] text-white [color-scheme:dark] focus:border-[#00C9B1]/50"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-[#8ca0b8]">Message to shipper <span className="text-white/30 font-normal">(optional)</span></Label>
              <Textarea
                value={quoteForm.message}
                onChange={(e) => setQuoteForm(p => ({ ...p, message: e.target.value }))}
                className="mt-1.5 text-sm rounded-xl bg-white/5 border-white/[0.12] text-white placeholder:text-white/30 resize-none focus:border-[#00C9B1]/50"
                rows={3}
                placeholder="Introduce yourself and your fleet capabilities..."
              />
            </div>
            {currentUser && (
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-7 h-7 rounded-lg bg-[#00C9B1]/10 flex items-center justify-center shrink-0">
                  <Truck className="w-3.5 h-3.5 text-[#00C9B1]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white truncate">
                    {(currentUser as any).companyName || (currentUser as any).fullName || (currentUser as any).username}
                  </p>
                  <p className="text-[10px] text-[#8ca0b8] mt-0.5">Heavy Truck · Available now</p>
                </div>
                <span className="text-[10px] bg-[#00C9B1]/10 text-[#00C9B1] border border-[#00C9B1]/20 px-2 py-0.5 rounded-full font-medium shrink-0">
                  Your profile
                </span>
              </div>
            )}
            <div className="flex gap-3 pt-1">
              <Button
                variant="ghost"
                onClick={() => setSelectedBookingForQuote(null)}
                className="flex-1 h-10 rounded-xl text-[#8ca0b8] hover:text-white hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                onClick={handleQuoteSubmit}
                disabled={quoteMutation.isPending || !quoteForm.quoteAmount}
                className="flex-1 h-10 rounded-xl bg-[#00C9B1] hover:bg-[#00b89f] text-[#0B1629] font-medium disabled:opacity-40"
              >
                {quoteMutation.isPending ? 'Sending…' : 'Send Quote'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Social Share Modal */}
      <SocialShareModal
        booking={shareModalBooking as any}
        isOpen={!!shareModalBooking}
        onClose={() => setShareModalBooking(null)}
        onPublish={(id) => { publishMutation.mutate({ bookingId: id }); }}
        isPublishing={publishMutation.isPending}
      />
    </div>
  );
}
