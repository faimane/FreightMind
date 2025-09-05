import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import {
  MapPin,
  Calendar,
  Package,
  DollarSign,
  Truck,
  Plus,
  Search,
  Filter,
  ChevronDown,
  Edit,
  Trash2,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  Check,
  X,
  AlertCircle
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
}

export default function BookingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('bookings');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  
  // Form state for creating/editing bookings
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    requestedShipmentType: '',
    weight: '',
    dimensions: '',
    items: '',
    specialRequirements: '',
    requestedPickupDate: '',
    requestedDeliveryDate: '',
    estimatedValue: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    budgetRange: ''
  });

  // Fetch only the current user's bookings (personal bookings management)
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'my-bookings'],
    queryFn: async () => {
      const response = await fetch('/api/shipment-bookings?view=my-bookings&limit=50', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    },
  });

  // Fetch proposals
  const { data: proposalsData, isLoading: proposalsLoading } = useQuery({
    queryKey: ['/api/booking-proposals'],
    queryFn: async () => {
      const response = await fetch('/api/booking-proposals', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch proposals');
      return response.json();
    },
    enabled: activeTab === 'proposals'
  });

  const bookings = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || [];
  const proposals = Array.isArray(proposalsData) ? proposalsData : proposalsData?.data || [];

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

  // Create booking mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/shipment-bookings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      setShowCreateForm(false);
      resetForm();
      toast({
        title: "Success",
        description: "Booking created successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create booking",
        variant: "destructive",
      });
    },
  });

  // Update booking mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      return await apiRequest('PUT', `/api/shipment-bookings/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      setEditingBooking(null);
      resetForm();
      toast({
        title: "Success",
        description: "Booking updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update booking",
        variant: "destructive",
      });
    },
  });

  // Delete booking mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/shipment-bookings/${id}`);
      if (!response.ok) throw new Error('Failed to delete booking');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      toast({
        title: "Success",
        description: "Booking deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete booking",
        variant: "destructive",
      });
    },
  });

  // Accept proposal mutation
  const acceptProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      console.log('Accepting proposal with ID:', proposalId);
      const response = await apiRequest('POST', `/api/booking-proposals/${proposalId}/accept`);
      console.log('Accept response status:', response.status);
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Accept error:', errorData);
        throw new Error(`Failed to accept proposal: ${response.status}`);
      }
      const result = await response.json();
      console.log('Accept result:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Accept success:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/booking-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'my-bookings'] });
      toast({
        title: "Success",
        description: "Proposal accepted successfully"
      });
    },
    onError: (error) => {
      console.error('Accept mutation error:', error);
      toast({
        title: "Error",
        description: `Failed to accept proposal: ${error.message}`,
        variant: "destructive"
      });
    },
  });

  // Reject proposal mutation
  const rejectProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      const response = await apiRequest('POST', `/api/booking-proposals/${proposalId}/reject`);
      if (!response.ok) throw new Error('Failed to reject proposal');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/booking-proposals'] });
      toast({
        title: "Success",
        description: "Proposal rejected"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject proposal",
        variant: "destructive"
      });
    },
  });

  const resetForm = () => {
    setFormData({
      origin: '',
      destination: '',
      requestedShipmentType: '',
      weight: '',
      dimensions: '',
      items: '',
      specialRequirements: '',
      requestedPickupDate: '',
      requestedDeliveryDate: '',
      estimatedValue: '',
      contactName: '',
      contactPhone: '',
      contactEmail: '',
      budgetRange: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate items field
    if (!formData.items || formData.items.trim().length < 2) {
      toast({
        title: "Validation Error",
        description: "Items description must be at least 2 characters",
        variant: "destructive",
      });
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
      origin: booking.origin,
      destination: booking.destination,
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
    if (window.confirm('Are you sure you want to delete this booking?')) {
      deleteMutation.mutate(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white truncate">{t('booking.title', 'Shipment Bookings')}</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1">{t('booking.subtitle', 'Manage your shipping requests and bookings')}</p>
        </div>
        <Button
          onClick={() => {
            setShowCreateForm(true);
            setEditingBooking(null);
            resetForm();
          }}
          className="flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xs:inline">{t('booking.newBooking', 'New Booking')}</span>
          <span className="xs:hidden">New</span>
        </Button>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        <nav className="-mb-px flex space-x-1 sm:space-x-8 min-w-max px-1 sm:px-0">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`py-3 px-3 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-colors ${
              activeTab === 'bookings'
                ? 'border-[#0E2C54] text-[#0E2C54] bg-blue-50 dark:bg-blue-900/20'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <Package className="w-4 h-4" />
            <span className="hidden xs:inline">{t('booking.bookingList', 'Bookings Management')}</span>
            <span className="xs:hidden">Bookings</span>
            <span className={`inline-flex items-center px-1.5 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${
              activeTab === 'bookings' ? 'bg-[#0E2C54] text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}>
              {filteredBookings.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('proposals')}
            className={`py-3 px-3 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-colors ${
              activeTab === 'proposals'
                ? 'border-[#24A8AF] text-[#24A8AF] bg-teal-50 dark:bg-teal-900/20'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span className="hidden xs:inline">{t('navigation.proposals', 'Proposals')}</span>
            <span className="xs:hidden">Proposals</span>
            <span className={`inline-flex items-center px-1.5 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${
              activeTab === 'proposals' ? 'bg-[#24A8AF] text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
            }`}>
              {proposals.length}
            </span>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'bookings' && (
        <>
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder={t('common.search', 'Search bookings...')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="relative w-full sm:w-48">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 w-full text-gray-900 dark:text-gray-100"
                  >
                    <option value="all">{t('common.allStatus', 'All Status')}</option>
                    <option value="pending">{t('shipments.status.pending', 'Pending')}</option>
                    <option value="active">{t('shipments.status.active', 'Active')}</option>
                    <option value="completed">{t('shipments.status.completed', 'Completed')}</option>
                    <option value="cancelled">{t('shipments.status.cancelled', 'Cancelled')}</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>
            </CardContent>
          </Card>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg sm:text-xl">{editingBooking ? 'Edit Booking' : 'Create New Booking'}</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {editingBooking ? 'Update booking details' : 'Fill in the details for your shipment booking'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Route Information */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Route Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AddressAutocomplete
                  id="origin"
                  label="Origin"
                  placeholder="e.g., New York, NY"
                  value={formData.origin}
                  onChange={(value) => setFormData(prev => ({ ...prev, origin: value }))}
                  required
                />
                <AddressAutocomplete
                  id="destination"
                  label="Destination"
                  placeholder="e.g., Los Angeles, CA"
                  value={formData.destination}
                  onChange={(value) => setFormData(prev => ({ ...prev, destination: value }))}
                  required
                />
                </div>
              </div>

              {/* Shipment Details */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Shipment Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Shipment Type
                    </label>
                    <select
                      required
                      value={formData.requestedShipmentType}
                      onChange={(e) => setFormData(prev => ({ ...prev, requestedShipmentType: e.target.value }))}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-sm sm:text-base bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                      <option value="">Select shipment type</option>
                      <option value="standard">Standard</option>
                      <option value="express">Express</option>
                      <option value="overnight">Overnight</option>
                      <option value="freight">Freight</option>
                      <option value="international">International</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Weight (kg)
                    </label>
                    <Input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="0.0"
                      className="text-sm sm:text-base"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Dimensions
                  </label>
                  <Input
                    value={formData.dimensions}
                    onChange={(e) => setFormData(prev => ({ ...prev, dimensions: e.target.value }))}
                    placeholder="L x W x H (cm)"
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Estimated Value ($)
                  </label>
                  <Input
                    type="number"
                    value={formData.estimatedValue}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedValue: e.target.value }))}
                    placeholder="0.00"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              {/* Dates */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Schedule
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Pickup Date
                    </label>
                    <Input
                      type="date"
                      value={formData.requestedPickupDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, requestedPickupDate: e.target.value }))}
                      className="text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Delivery Date
                    </label>
                    <Input
                      type="date"
                      value={formData.requestedDeliveryDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, requestedDeliveryDate: e.target.value }))}
                      className="text-sm sm:text-base"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Contact Name
                    </label>
                    <Input
                      value={formData.contactName}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactName: e.target.value }))}
                      placeholder="Full name"
                      className="text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone
                    </label>
                    <Input
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                      className="text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <Input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                      placeholder="email@example.com"
                      className="text-sm sm:text-base"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Additional Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Items Description <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      required
                      value={formData.items}
                      onChange={(e) => setFormData(prev => ({ ...prev, items: e.target.value }))}
                      placeholder="Describe the items being shipped... (minimum 2 characters)"
                      rows={3}
                      minLength={2}
                    />
                    {formData.items && formData.items.length < 2 && (
                      <p className="text-red-500 text-sm mt-1">Items description must be at least 2 characters</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Special Requirements
                    </label>
                    <Textarea
                      value={formData.specialRequirements}
                      onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
                      placeholder="Any special handling requirements..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Budget Range
                    </label>
                    <Input
                      value={formData.budgetRange}
                      onChange={(e) => setFormData(prev => ({ ...prev, budgetRange: e.target.value }))}
                      placeholder="e.g., $100-$200"
                    />
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingBooking(null);
                    resetForm();
                  }}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="w-full sm:w-auto min-w-[120px]"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : editingBooking
                    ? 'Update Booking'
                    : 'Create Booking'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Bookings List */}
      <div className="grid gap-4 sm:gap-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <Card className="text-center py-8 sm:py-12">
            <CardContent className="px-4 sm:px-6">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No bookings found</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Create your first booking to get started.'}
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Button onClick={() => setShowCreateForm(true)} className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Booking
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredBookings.map((booking: Booking) => (
            <Card key={booking.id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base sm:text-lg truncate">
                      {booking.origin} → {booking.destination}
                    </CardTitle>
                    <CardDescription className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4 mt-2">
                      <span className="flex items-center">
                        <Package className="w-4 h-4 mr-1 shrink-0" />
                        <span className="truncate">{booking.requestedShipmentType}</span>
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1 shrink-0" />
                        <span className="text-sm">{formatDate(booking.createdAt)}</span>
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex flex-row justify-between items-center sm:flex-col sm:items-end gap-2">
                    <Badge className={`${getStatusColor(booking.status)} text-xs px-2 py-1`}>
                      {booking.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(booking)}
                        className="h-8 w-8 p-1 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20"
                        title="Edit booking"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(booking.id)}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 h-8 w-8 p-1"
                        title="Delete booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
                  {booking.weight && (
                    <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-md">
                      <Package className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{booking.weight} kg</span>
                    </div>
                  )}
                  {booking.estimatedValue && (
                    <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-md">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">${booking.estimatedValue}</span>
                    </div>
                  )}
                  {booking.requestedPickupDate && (
                    <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-md">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {formatDate(booking.requestedPickupDate)}
                      </span>
                    </div>
                  )}
                </div>

                {booking.contactName && (
                  <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 shrink-0 text-blue-600" />
                      <span className="truncate font-medium">{booking.contactName}</span>
                    </div>
                    {booking.contactPhone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 shrink-0 text-blue-600" />
                        <span className="truncate">{booking.contactPhone}</span>
                      </div>
                    )}
                    {booking.contactEmail && (
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 shrink-0 text-blue-600" />
                        <span className="truncate">{booking.contactEmail}</span>
                      </div>
                    )}
                  </div>
                )}

                {booking.specialRequirements && (
                  <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      <strong className="flex items-center gap-1 mb-1">
                        <AlertCircle className="w-4 h-4" />
                        Special Requirements:
                      </strong> 
                      {booking.specialRequirements}
                    </p>
                  </div>
                )}

                {booking.proposals && booking.proposals.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      {booking.proposals.length} Proposal{booking.proposals.length !== 1 ? 's' : ''} Received
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
        </>
      )}

      {/* Proposals Tab */}
      {activeTab === 'proposals' && (
        <div className="space-y-4 sm:space-y-6">
          {proposalsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0E2C54]"></div>
            </div>
          ) : proposals.length === 0 ? (
            <Card>
              <CardContent className="p-8 sm:p-12 text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Proposals Yet</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">
                  Proposals from carriers will appear here once they respond to your booking requests.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {proposals.map((proposal: any) => (
                <Card key={proposal.id} className="overflow-hidden border-l-4 border-l-teal-500 hover:shadow-lg transition-shadow">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4 mb-4">
                          <div className="h-12 w-12 bg-[#24A8AF] rounded-full flex items-center justify-center text-white font-semibold self-start sm:self-auto">
                            {proposal.carrierName?.charAt(0) || 'C'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                              {proposal.carrierName || 'Carrier'}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                              Proposal for: {proposal.bookingOrigin} → {proposal.bookingDestination}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                          <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-md border border-green-200 dark:border-green-800">
                            <div className="text-sm font-medium text-green-700 dark:text-green-300 flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              Quoted Price
                            </div>
                            <div className="text-lg font-bold text-green-800 dark:text-green-200">
                              ${proposal.quotedPrice?.toLocaleString() || 'N/A'}
                            </div>
                          </div>
                          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md border border-blue-200 dark:border-blue-800">
                            <div className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              Estimated Transit
                            </div>
                            <div className="text-lg font-bold text-blue-800 dark:text-blue-200">
                              {proposal.estimatedDays || 'N/A'} days
                            </div>
                          </div>
                          <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-md border border-purple-200 dark:border-purple-800 sm:col-span-2 lg:col-span-1">
                            <div className="text-sm font-medium text-purple-700 dark:text-purple-300 flex items-center gap-1">
                              <Package className="w-4 h-4" />
                              Service Type
                            </div>
                            <div className="text-lg font-bold text-purple-800 dark:text-purple-200">
                              {proposal.serviceType || 'Standard'}
                            </div>
                          </div>
                        </div>

                        {proposal.notes && (
                          <div className="mb-4 p-3 bg-blue-50 rounded-md">
                            <p className="text-sm text-gray-700">
                              <strong>Carrier Notes:</strong> {proposal.notes}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-500">
                            Submitted {formatDate(proposal.createdAt)}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => rejectProposalMutation.mutate(proposal.id)}
                              disabled={rejectProposalMutation.isPending}
                              className="border-red-300 text-red-700 hover:bg-red-50 w-full sm:w-auto"
                            >
                              {rejectProposalMutation.isPending ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                              ) : (
                                <>
                                  <X className="w-4 h-4 mr-1" />
                                  <span className="hidden sm:inline">Reject</span>
                                  <span className="sm:hidden">Reject</span>
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => acceptProposalMutation.mutate(proposal.id)}
                              disabled={acceptProposalMutation.isPending}
                              className="bg-[#24A8AF] hover:bg-[#1e8c94] w-full sm:w-auto"
                            >
                              {acceptProposalMutation.isPending ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              ) : (
                                <>
                                  <Check className="w-4 h-4 mr-1" />
                                  <span className="hidden sm:inline">Accept</span>
                                  <span className="sm:hidden">Accept</span>
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}