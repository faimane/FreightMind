import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Clock, Package, Truck, Ship, Plane, MapPin, DollarSign } from 'lucide-react';

interface BookingRequest {
  id?: number;
  userId?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  origin?: string;
  destination?: string;
  shipmentType: 'standard' | 'express' | 'overnight' | 'freight';
  requestedShipmentType?: string;
  transportMode: 'road' | 'rail' | 'sea' | 'air';
  packageType: string;
  weight: number;
  dimensions: string;
  description: string;
  items?: string;
  declaredValue: number;
  estimatedValue?: number;
  pickupDate: string;
  requestedPickupDate?: string;
  deliveryDate: string;
  requestedDeliveryDate?: string;
  specialInstructions?: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  estimatedCost: number;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  createdAt?: Date;
  // Port and Airport fields for sea/air transport
  departurePort?: string;
  arrivalPort?: string;
}

interface BookingSystemProps {
  mode?: 'booking' | 'shipment';
}

export function BookingSystem({ mode = 'booking' }: BookingSystemProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'create' | 'list' | 'feed'>('create');
  
  const [bookingForm, setBookingForm] = useState<BookingRequest>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    pickupAddress: '',
    deliveryAddress: '',
    shipmentType: 'standard',
    transportMode: 'road',
    packageType: '',
    weight: 0,
    dimensions: '',
    description: '',
    declaredValue: 0,
    pickupDate: '',
    deliveryDate: '',
    specialInstructions: '',
    status: 'pending',
    estimatedCost: 0,
    departurePort: '',
    arrivalPort: ''
  });

  // Fetch booking requests from the correct endpoint with unique query key
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/shipment-bookings', 'booking-system-personal'],
    queryFn: async () => {
      const response = await fetch('/api/shipment-bookings?view=my-bookings&limit=20', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch bookings');
      return response.json();
    },
  });

  // Extract bookings array from API response
  const bookings = Array.isArray(bookingsData) ? bookingsData : 
                   bookingsData?.data || bookingsData?.bookings || [];

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (booking: BookingRequest) => {
      // Map form data to backend schema
      const bookingData = {
        origin: booking.pickupAddress,
        destination: booking.deliveryAddress,
        requestedShipmentType: booking.shipmentType,
        weight: booking.weight,
        dimensions: booking.dimensions,
        items: booking.description,
        specialRequirements: booking.specialInstructions,
        requestedPickupDate: booking.pickupDate,
        requestedDeliveryDate: booking.deliveryDate,
        estimatedValue: booking.declaredValue,
        contactName: booking.customerName,
        contactPhone: booking.customerPhone,
        contactEmail: booking.customerEmail
      };
      return apiRequest('POST', '/api/shipment-bookings', bookingData);
    },
    onSuccess: () => {
      const successTitle = mode === 'shipment' 
        ? t('notifications.shipmentCreated', 'Shipment created successfully')
        : t('notifications.bookingCreated', 'Booking created successfully');
      
      const successDescription = mode === 'shipment'
        ? t('notifications.shipmentCreatedDesc', 'Your shipment has been created successfully.')
        : t('notifications.bookingCreatedDesc', 'Your booking request has been submitted.');

      toast({
        title: successTitle,
        description: successDescription
      });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings', 'booking-system-personal'] });
      setBookingForm({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        pickupAddress: '',
        deliveryAddress: '',
        shipmentType: 'standard',
        transportMode: 'road',
        packageType: '',
        weight: 0,
        dimensions: '',
        description: '',
        declaredValue: 0,
        pickupDate: '',
        deliveryDate: '',
        specialInstructions: '',
        status: 'pending',
        estimatedCost: 0
      });
    },
    onError: (error: any) => {
      let errorDescription = mode === 'shipment'
        ? t('notifications.shipmentFailed', 'Failed to create shipment')
        : t('notifications.bookingFailed', 'Failed to create booking');
      
      // Handle authentication errors specifically
      if (error.message && error.message.includes('Authentication required')) {
        errorDescription = "Please log in to create shipments. Click the user icon in the top right to sign in.";
      } else if (error.message) {
        errorDescription = error.message;
      }

      toast({
        title: t('common.error'),
        description: errorDescription,
        variant: 'destructive'
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate description field
    if (!bookingForm.description || bookingForm.description.trim().length < 2) {
      toast({
        title: t('common.error'),
        description: 'Package description must be at least 2 characters',
        variant: 'destructive'
      });
      return;
    }
    
    // Calculate estimated cost based on weight, distance, and transport mode
    const baseCost = bookingForm.weight * 2.5;
    const modeCost = {
      road: 1.0,
      rail: 0.8,
      sea: 0.6,
      air: 2.5
    }[bookingForm.transportMode];
    const typeCost = {
      standard: 1.0,
      express: 1.5,
      overnight: 2.0,
      freight: 0.8
    }[bookingForm.shipmentType];
    
    const estimatedCost = Math.round(baseCost * modeCost * typeCost);
    
    createBookingMutation.mutate({
      ...bookingForm,
      description: bookingForm.description.trim(),
      estimatedCost
    });
  };

  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case 'road': return <Truck className="w-4 h-4" />;
      case 'rail': return <Truck className="w-4 h-4" />;
      case 'sea': return <Ship className="w-4 h-4" />;
      case 'air': return <Plane className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-3 sm:pb-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('booking.title', 'Booking Management')}</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">{t('booking.subtitle', 'Create and manage shipping bookings')}</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-col sm:flex-row space-y-1 sm:space-y-0 sm:space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('create')}
          className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors touch-manipulation ${
            activeTab === 'create'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {mode === 'shipment' 
            ? t('shipment.createShipment', 'Create Shipment')
            : t('booking.createBooking', 'Create Booking')
          }
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors touch-manipulation ${
            activeTab === 'list'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {t('booking.bookingList', 'Booking List')}
        </button>
        <button
          onClick={() => setActiveTab('feed')}
          className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors touch-manipulation ${
            activeTab === 'feed'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {t('booking.activityFeed', 'Activity Feed')}
        </button>
      </div>

      {/* Create Booking Form */}
      {activeTab === 'create' && (
        <Card>
          <CardHeader>
            <CardTitle>
              {mode === 'shipment' 
                ? t('shipment.newShipment', 'New Shipment')
                : t('booking.newBooking', 'New Booking Request')
              }
            </CardTitle>
            <CardDescription>
              {mode === 'shipment'
                ? t('shipment.newShipmentDesc', 'Fill in the details to create a new shipment')
                : t('booking.newBookingDesc', 'Fill in the details to create a new booking')
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="customerName" className="text-gray-900 dark:text-white font-medium">{t('customers.contact', 'Contact Person')}</Label>
                  <Input
                    id="customerName"
                    value={bookingForm.customerName}
                    onChange={(e) => setBookingForm({...bookingForm, customerName: e.target.value})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerEmail" className="text-gray-900 dark:text-white font-medium">{t('customers.email', 'Email')}</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={bookingForm.customerEmail}
                    onChange={(e) => setBookingForm({...bookingForm, customerEmail: e.target.value})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerPhone" className="text-gray-900 dark:text-white font-medium">{t('customers.phone', 'Phone')}</Label>
                  <Input
                    id="customerPhone"
                    value={bookingForm.customerPhone}
                    onChange={(e) => setBookingForm({...bookingForm, customerPhone: e.target.value})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
              </div>

              {/* Addresses with Google Maps Autocomplete */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AddressAutocomplete
                  id="pickupAddress"
                  label={t('booking.pickupAddress', 'Pickup Address')}
                  value={bookingForm.pickupAddress}
                  onChange={(address) => {
                    setBookingForm({...bookingForm, pickupAddress: address});
                  }}
                  placeholder={t('booking.pickupAddressPlaceholder', 'Enter pickup address')}
                  required
                />
                <AddressAutocomplete
                  id="deliveryAddress"
                  label={t('booking.deliveryAddress', 'Delivery Address')}
                  value={bookingForm.deliveryAddress}
                  onChange={(address) => {
                    setBookingForm({...bookingForm, deliveryAddress: address});
                  }}
                  placeholder={t('booking.deliveryAddressPlaceholder', 'Enter delivery address')}
                  required
                />
              </div>

              {/* Shipment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shipmentType" className="text-gray-900 dark:text-white font-medium">{t('booking.shipmentType', 'Service Type')}</Label>
                  <select
                    id="shipmentType"
                    value={bookingForm.shipmentType}
                    onChange={(e) => setBookingForm({...bookingForm, shipmentType: e.target.value as any})}
                    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white ring-offset-background focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="standard">{t('booking.standard', 'Standard')}</option>
                    <option value="express">{t('booking.express', 'Express')}</option>
                    <option value="overnight">{t('booking.overnight', 'Overnight')}</option>
                    <option value="freight">{t('booking.freight', 'Freight')}</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="transportMode" className="text-gray-900 dark:text-white font-medium">{t('booking.transportMode', 'Transport Mode')}</Label>
                  <select
                    id="transportMode"
                    value={bookingForm.transportMode}
                    onChange={(e) => setBookingForm({...bookingForm, transportMode: e.target.value as any})}
                    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white ring-offset-background focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="road">{t('booking.road', 'Road')}</option>
                    <option value="rail">{t('booking.rail', 'Rail')}</option>
                    <option value="sea">{t('booking.sea', 'Sea')}</option>
                    <option value="air">{t('booking.air', 'Air')}</option>
                  </select>
                </div>
                
              </div>

              {/* Conditional Port/Airport Fields for Sea/Air Transport - Always visible when sea/air selected */}
              {(bookingForm.transportMode === 'sea' || bookingForm.transportMode === 'air') && (
                <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center gap-2 mb-4">
                    {bookingForm.transportMode === 'air' ? (
                      <>
                        <Plane className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          {t('booking.airportDetails', 'Airport Details')}
                        </h3>
                      </>
                    ) : (
                      <>
                        <Ship className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          {t('booking.seaportDetails', 'Seaport Details')}
                        </h3>
                      </>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="departurePort" className="text-gray-900 dark:text-white font-medium text-base">
                        {bookingForm.transportMode === 'air' 
                          ? t('booking.departureAirport', 'Departure Airport') 
                          : t('booking.departurePort', 'Departure Port')
                        } *
                      </Label>
                      <Input
                        id="departurePort"
                        placeholder={bookingForm.transportMode === 'air' ? 'e.g., JFK, LAX, LHR' : 'e.g., USNYC, DEHAM, SGSIN'}
                        value={bookingForm.departurePort || ''}
                        onChange={(e) => setBookingForm({...bookingForm, departurePort: e.target.value})}
                        className="mt-2 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                        required={bookingForm.transportMode === 'sea' || bookingForm.transportMode === 'air'}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {bookingForm.transportMode === 'air' 
                          ? 'Enter IATA code (3-letter airport code)'
                          : 'Enter UN/LOCODE (5-character port code)'
                        }
                      </p>
                    </div>
                    
                    <div>
                      <Label htmlFor="arrivalPort" className="text-gray-900 dark:text-white font-medium text-base">
                        {bookingForm.transportMode === 'air' 
                          ? t('booking.arrivalAirport', 'Arrival Airport') 
                          : t('booking.arrivalPort', 'Arrival Port')
                        } *
                      </Label>
                      <Input
                        id="arrivalPort"
                        placeholder={bookingForm.transportMode === 'air' ? 'e.g., JFK, LAX, LHR' : 'e.g., USNYC, DEHAM, SGSIN'}
                        value={bookingForm.arrivalPort || ''}
                        onChange={(e) => setBookingForm({...bookingForm, arrivalPort: e.target.value})}
                        className="mt-2 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                        required={bookingForm.transportMode === 'sea' || bookingForm.transportMode === 'air'}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {bookingForm.transportMode === 'air' 
                          ? 'Enter IATA code (3-letter airport code)'
                          : 'Enter UN/LOCODE (5-character port code)'
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-sm text-blue-700 bg-blue-100 dark:bg-blue-800 dark:text-blue-200 p-3 rounded-md">
                    <strong>Note:</strong> Both departure and arrival {bookingForm.transportMode === 'air' ? 'airports' : 'ports'} are required for {bookingForm.transportMode === 'air' ? 'air' : 'sea'} transport booking.
                  </div>
                </div>
              )}

              {/* Weight and Declared Value */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight" className="text-gray-900 dark:text-white font-medium">{t('shipments.details.weight', 'Weight (kg)')}</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={bookingForm.weight}
                    onChange={(e) => setBookingForm({...bookingForm, weight: parseFloat(e.target.value)})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="declaredValue" className="text-gray-900 dark:text-white font-medium">{t('booking.declaredValue', 'Declared Value ($)')}</Label>
                  <Input
                    id="declaredValue"
                    type="number"
                    value={bookingForm.declaredValue}
                    onChange={(e) => setBookingForm({...bookingForm, declaredValue: parseFloat(e.target.value)})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
              </div>

              {/* Package Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="packageType" className="text-gray-900 dark:text-white font-medium">{t('booking.packageType', 'Package Type')}</Label>
                  <Input
                    id="packageType"
                    value={bookingForm.packageType}
                    onChange={(e) => setBookingForm({...bookingForm, packageType: e.target.value})}
                    placeholder={t('booking.packageTypePlaceholder', 'e.g., Box, Pallet, Envelope')}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="dimensions" className="text-gray-900 dark:text-white font-medium">{t('shipments.details.dimensions', 'Dimensions (L x W x H cm)')}</Label>
                  <Input
                    id="dimensions"
                    value={bookingForm.dimensions}
                    onChange={(e) => setBookingForm({...bookingForm, dimensions: e.target.value})}
                    placeholder="50 x 40 x 30"
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pickupDate" className="text-gray-900 dark:text-white font-medium">{t('booking.pickupDate', 'Pickup Date')}</Label>
                  <Input
                    id="pickupDate"
                    type="date"
                    value={bookingForm.pickupDate}
                    onChange={(e) => setBookingForm({...bookingForm, pickupDate: e.target.value})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryDate" className="text-gray-900 dark:text-white font-medium">{t('booking.deliveryDate', 'Preferred Delivery Date')}</Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    value={bookingForm.deliveryDate}
                    onChange={(e) => setBookingForm({...bookingForm, deliveryDate: e.target.value})}
                    className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                  />
                </div>
              </div>

              {/* Description and Instructions */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="description" className="text-gray-900 dark:text-white font-medium">{t('booking.description', 'Package Description')} <span className="text-red-500">*</span></Label>
                  <Textarea
                    id="description"
                    value={bookingForm.description}
                    onChange={(e) => setBookingForm({...bookingForm, description: e.target.value})}
                    placeholder={t('booking.descriptionPlaceholder', 'Describe the contents and any special requirements (minimum 2 characters)')}
                    className="min-h-[100px] border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400"
                    required
                    minLength={2}
                  />
                  {bookingForm.description && bookingForm.description.length < 2 && (
                    <p className="text-red-500 text-sm mt-1">Package description must be at least 2 characters</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="specialInstructions">{t('booking.specialInstructions', 'Special Instructions')}</Label>
                  <Textarea
                    id="specialInstructions"
                    value={bookingForm.specialInstructions}
                    onChange={(e) => setBookingForm({...bookingForm, specialInstructions: e.target.value})}
                    placeholder={t('booking.instructionsPlaceholder', 'Any special handling instructions')}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={createBookingMutation.isPending}
              >
                {createBookingMutation.isPending 
                  ? t('common.loading') 
                  : mode === 'shipment'
                    ? t('shipment.createShipment', 'Create Shipment')
                    : t('booking.submitBooking', 'Submit Booking Request')
                }
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Booking List */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">{t('common.loading')}</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">{t('booking.noBookings', 'No bookings yet')}</h3>
              <p className="text-gray-600">{t('booking.noBookingsDesc', 'Create your first booking to get started')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookings.map((booking: BookingRequest) => (
                <Card key={booking.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{booking.customerName}</CardTitle>
                      <Badge className={getStatusColor(booking.status)}>
                        {t(`booking.status.${booking.status}`, booking.status)}
                      </Badge>
                    </div>
                    <CardDescription>{booking.customerEmail || booking.contactEmail}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 truncate">{booking.origin || booking.pickupAddress}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 truncate">{booking.destination || booking.deliveryAddress}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{t(`booking.${booking.requestedShipmentType || booking.shipmentType}`, booking.requestedShipmentType || booking.shipmentType)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="font-medium text-green-600">${booking.estimatedValue || booking.declaredValue || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{booking.requestedPickupDate || booking.pickupDate || 'TBD'}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Activity Feed */}
      {activeTab === 'feed' && (
        <Card>
          <CardHeader>
            <CardTitle>{t('booking.activityFeed', 'Recent Activity')}</CardTitle>
            <CardDescription>{t('booking.activityDesc', 'Latest booking updates and notifications')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bookings.slice(0, 10).map((booking: BookingRequest) => (
                <div key={booking.id} className="flex items-start space-x-3 p-3 border border-gray-100 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{booking.contactName || booking.customerName}</span> {t('booking.submitted', 'submitted a new booking request')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'Recently'}
                    </p>
                  </div>
                  <Badge className={getStatusColor(booking.status)}>
                    {t(`booking.status.${booking.status}`, booking.status)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}