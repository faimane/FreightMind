import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { DriverStatusBadge } from '@/components/shared/DriverStatusBadge';
import { ActionMenu } from '@/components/shared/ActionMenu';
import { ProofViewer } from '@/components/shared/ProofViewer';
import { downloadFile } from '@/lib/mobileDownload';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Package, FileText, CheckCircle, Clock, AlertTriangle, Eye, Download, Edit, MapPin, Crosshair, Route, Navigation, Fuel, Leaf, ArrowRight, Map, Plus, Truck, User, Calendar, Scale, Box, Link2, Copy, MessageCircle, X, Send, FileCheck, Receipt } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RouteOptimizationMap } from '@/components/ShipmentMap';
import { apiRequest } from '@/lib/queryClient';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { FilterSelect } from '@/components/shared/FilterSelect';

interface RouteDirection {
  instruction: string;
  distance: string;
  duration: string;
  maneuver?: string;
}

interface OptimizedRoute {
  totalDistance: number;
  totalDuration: number;
  fuelEstimate: number;
  carbonSaved: number;
  waypoints: Array<{
    name: string;
    lat: number;
    lng: number;
    estimatedArrival: string;
  }>;
  routeCoordinates?: Array<{lat: number; lng: number}>;
  directions?: RouteDirection[];
}

interface Shipment {
  id: number;
  trackingNumber: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'delayed';
  origin: string;
  destination: string;
  customerName: string;
  createdAt: string;
  estimatedDelivery: string;
  weight?: string | number;
  dimensions?: string;
  description?: string;
  driverLat?: string | number | null;
  driverLng?: string | number | null;
  driverLastSeen?: string | null;
  driverToken?: string | null;
  pickupProofUrl?: string | null;
  pickupConfirmedAt?: string | null;
  pickupNotes?: string | null;
  deliveryProofUrl?: string | null;
  deliveryConfirmedAt?: string | null;
  deliveryRecipientName?: string | null;
  deliveryNotes?: string | null;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'delivered':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'in_transit':
      return <Clock className="w-4 h-4 text-blue-600" />;
    case 'delayed':
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    default:
      return <Package className="w-4 h-4 text-gray-600" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
    case 'completed':
      return 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30';
    case 'in_transit':
    case 'shipped':
      return 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30';
    case 'delayed':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30';
    case 'cancelled':
    case 'failed':
      return 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30';
    case 'pending':
    case 'processing':
      return 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30';
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-white/5 dark:text-gray-300 dark:border-white/10';
  }
};

const formatStatus = (status: string) =>
  (status || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

export default function ShipmentManagementPage() {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language?.split('-')[0] ?? 'en';
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  
  // Create shipment dialog state
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newShipment, setNewShipment] = useState({
    origin: '',
    destination: '',
    customerName: '',
    estimatedDelivery: '',
    weight: '',
    dimensions: '',
    description: '',
    status: 'pending' as const
  });
  
  // GPS Location & Route Optimization state
  const [driverLocation, setDriverLocation] = useState<{lat: number; lng: number; accuracy?: number} | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [selectedShipmentForRoute, setSelectedShipmentForRoute] = useState<Shipment | null>(null);
  // Track which shipments have been picked up (changes route from 3-point to 2-point)
  const [pickedShipments, setPickedShipments] = useState<Set<number>>(new Set());

  // Document modal — single controlled instance to prevent overlapping
  const [activeDocumentShipmentId, setActiveDocumentShipmentId] = useState<number | null>(null);

  // Driver link modal state
  const [driverLinkData, setDriverLinkData] = useState<{ driverUrl: string; expiresAt: string; whatsappUrl: string } | null>(null);
  const [showDriverLinkModal, setShowDriverLinkModal] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Edit shipment dialog state
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
  const [editFormData, setEditFormData] = useState({
    origin: '',
    destination: '',
    customerName: '',
    status: 'pending' as 'pending' | 'in_transit' | 'delivered' | 'delayed',
    weight: '',
    dimensions: '',
    description: ''
  });

  // Create shipment mutation
  const createShipmentMutation = useMutation({
    mutationFn: async (data: typeof newShipment) => {
      // apiRequest already parses JSON and throws on error
      const result = await apiRequest('POST', '/api/shipments', data);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      setShowCreateDialog(false);
      setNewShipment({
        origin: '',
        destination: '',
        customerName: '',
        estimatedDelivery: '',
        weight: '',
        dimensions: '',
        description: '',
        status: 'pending'
      });
      toast({
        title: t('shipments.created', 'Shipment Created'),
        description: t('shipments.createdDesc', 'Your new shipment has been created successfully')
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error', 'Error'),
        description: error.message || t('shipments.createError', 'Failed to create shipment'),
        variant: 'destructive'
      });
    }
  });

  // Update shipment mutation
  const updateShipmentMutation = useMutation({
    mutationFn: async (data: { id: number; origin: string; destination: string; customerName: string; status: string; weight?: string; dimensions?: string; description?: string }) => {
      const result = await apiRequest('PATCH', `/api/shipments/${data.id}`, data);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      setEditingShipment(null);
      toast({
        title: t('shipments.updated', 'Shipment Updated'),
        description: t('shipments.updatedDesc', 'Shipment has been updated successfully')
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error', 'Error'),
        description: error.message || t('shipments.updateError', 'Failed to update shipment'),
        variant: 'destructive'
      });
    }
  });

  // Mark as delivered mutation
  const markAsDeliveredMutation = useMutation({
    mutationFn: async (shipmentId: number) => {
      return await apiRequest('PATCH', `/api/shipments/${shipmentId}`, { status: 'delivered' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      toast({
        title: t('shipments.delivered', 'Shipment Delivered'),
        description: t('shipments.deliveredDesc', 'Shipment has been marked as delivered')
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error', 'Error'),
        description: error.message || t('shipments.deliveredError', 'Failed to mark shipment as delivered'),
        variant: 'destructive'
      });
    }
  });

  // Generate driver link mutation
  const generateDriverLinkMutation = useMutation({
    mutationFn: async (shipmentId: number) => {
      return await apiRequest('POST', `/api/shipments/${shipmentId}/driver-link`);
    },
    onSuccess: (data: any) => {
      setDriverLinkData(data);
      setShowDriverLinkModal(true);
      setLinkCopied(false);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to generate driver link. Please try again.', variant: 'destructive' });
    }
  });

  const handleCopyDriverLink = async () => {
    if (!driverLinkData) return;
    await navigator.clipboard.writeText(driverLinkData.driverUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  // Handle opening edit dialog
  const handleEditShipment = (shipment: Shipment) => {
    setEditingShipment(shipment);
    setEditFormData({
      origin: shipment.origin,
      destination: shipment.destination,
      customerName: shipment.customerName,
      status: shipment.status,
      weight: shipment.weight !== undefined && shipment.weight !== null ? String(shipment.weight) : '',
      dimensions: shipment.dimensions || '',
      description: shipment.description || ''
    });
  };

  // Handle saving edit
  const handleSaveEdit = () => {
    if (!editingShipment) return;
    updateShipmentMutation.mutate({
      id: editingShipment.id,
      ...editFormData
    });
  };

  // Share current location for route optimization
  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: t('shipments.locationError', 'Location Error'),
        description: t('shipments.geolocationNotSupported', 'Geolocation is not supported by your browser'),
        variant: 'destructive'
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setDriverLocation(location);
        setIsLocating(false);
        toast({
          title: t('shipments.locationShared', 'Location Shared'),
          description: t('shipments.locationSharedDesc', `Your location has been captured. Accuracy: ${Math.round(location.accuracy || 0)}m`)
        });
      },
      (error) => {
        setIsLocating(false);
        let description: string;
        if (error.code === error.PERMISSION_DENIED) {
          description = t('shipments.locationPermissionDenied', 'Location access was denied. Please allow location in your browser or device settings and try again.');
        } else if (error.code === error.TIMEOUT) {
          description = t('shipments.locationTimeout', 'GPS signal is weak or unavailable. Please move to an open area and try again.');
        } else {
          description = t('shipments.locationUnavailable', 'Your location is currently unavailable. Please check your GPS settings and try again.');
        }
        toast({
          title: t('shipments.locationError', 'Location Error'),
          description,
          variant: 'destructive'
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  // Mark as picked up mutation - persists to backend
  const markAsPickedMutation = useMutation({
    mutationFn: async (shipmentId: number) => {
      return await apiRequest('PATCH', `/api/shipments/${shipmentId}`, { status: 'in_transit' });
    },
    onSuccess: (_data, shipmentId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      // Also update local state for route optimization
      setPickedShipments(prev => {
        const newSet = new Set(prev);
        newSet.add(shipmentId);
        return newSet;
      });
      toast({
        title: t('shipments.markedAsPicked', 'Shipment Picked Up'),
        description: t('shipments.pickedUpDesc', 'Shipment is now in transit')
      });
      // Re-optimize route if this was the selected shipment
      if (selectedShipmentForRoute?.id === shipmentId) {
        handleOptimizeRoute(selectedShipmentForRoute, true);
      }
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error', 'Error'),
        description: error.message || t('shipments.pickupError', 'Failed to mark shipment as picked up'),
        variant: 'destructive'
      });
    }
  });

  // Get optimized route with fuel efficiency for selected shipment
  const handleOptimizeRoute = async (shipment?: Shipment, isPicked?: boolean) => {
    const targetShipment = shipment || selectedShipmentForRoute;
    
    if (!driverLocation) {
      toast({
        title: t('shipments.missingInfo', 'Missing Information'),
        description: t('shipments.shareLocationFirst', 'Please share your location first by clicking "Share My Location"'),
        variant: 'destructive'
      });
      return;
    }

    if (!targetShipment) {
      toast({
        title: t('shipments.missingInfo', 'Missing Information'),
        description: t('shipments.selectShipmentFirst', 'Please select a shipment to optimize the route'),
        variant: 'destructive'
      });
      return;
    }

    setSelectedShipmentForRoute(targetShipment);
    setIsOptimizing(true);
    
    // Check if shipment is picked (2-point mode: location → destination only)
    const isShipmentPicked = isPicked ?? pickedShipments.has(targetShipment.id);
    
    try {
      if (isShipmentPicked) {
        // 2-point mode: Current Location → Destination directly (skip pickup)
        const directResponse = await fetch(
          `/api/context/traffic?origin=${driverLocation.lat},${driverLocation.lng}&destination=${encodeURIComponent(targetShipment.destination)}`,
          { credentials: 'include' }
        );
        
        if (!directResponse.ok) throw new Error('Failed to get route to destination');
        const directData = await directResponse.json();

        const totalDistanceKm = directData.distanceKm || 0;
        const totalTravelTime = directData.travelTime || 0;
        const fuelConsumption = 8;
        const fuelEstimate = (totalDistanceKm / 100) * fuelConsumption;
        const carbonSaved = fuelEstimate * 0.15;
        const savings = carbonSaved * 1.5;
        const destArrival = new Date(Date.now() + totalTravelTime * 60000);

        const routeCoordinates = directData.routeCoordinates && Array.isArray(directData.routeCoordinates)
          ? directData.routeCoordinates : [];

        const optimized: OptimizedRoute = {
          totalDistance: Math.round(totalDistanceKm * 10) / 10,
          totalDuration: totalTravelTime,
          fuelEstimate: Math.round(fuelEstimate * 10) / 10,
          carbonSaved: Math.round(carbonSaved * 10) / 10,
          waypoints: [
            {
              name: 'Your Location',
              lat: driverLocation.lat,
              lng: driverLocation.lng,
              estimatedArrival: 'Start'
            },
            {
              name: targetShipment.destination,
              lat: directData.destLat || 0,
              lng: directData.destLng || 0,
              estimatedArrival: destArrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ],
          routeCoordinates: routeCoordinates.length > 0 ? routeCoordinates : undefined
        };

        setOptimizedRoute(optimized);
        toast({
          title: t('shipments.routeOptimized', 'Route Optimized'),
          description: `${t('shipments.directRoute', 'Direct route to')} ${targetShipment.trackingNumber}: ${Math.round(totalDistanceKm)}km, ${totalTravelTime} min`
        });
      } else {
        // 3-point mode: Current Location → Pickup (Origin) → Destination
        
        // Leg 1: Current location to pickup (origin)
        const leg1Response = await fetch(
          `/api/context/traffic?origin=${driverLocation.lat},${driverLocation.lng}&destination=${encodeURIComponent(targetShipment.origin)}`,
          { credentials: 'include' }
        );
        
        if (!leg1Response.ok) throw new Error('Failed to get route to pickup');
        const leg1Data = await leg1Response.json();
        
        // Leg 2: Pickup (origin) to destination
        const leg2Response = await fetch(
          `/api/context/traffic?origin=${encodeURIComponent(targetShipment.origin)}&destination=${encodeURIComponent(targetShipment.destination)}`,
          { credentials: 'include' }
        );
        
        if (!leg2Response.ok) throw new Error('Failed to get route to destination');
        const leg2Data = await leg2Response.json();
        
        // Debug: Log API response coordinates
        console.log('Leg1 (to pickup) coords:', { destLat: leg1Data.destLat, destLng: leg1Data.destLng });
        console.log('Leg2 (to destination) coords:', { destLat: leg2Data.destLat, destLng: leg2Data.destLng });

        // Combine both legs for total distance and time
        const totalDistanceKm = (leg1Data.distanceKm || 0) + (leg2Data.distanceKm || 0);
        const totalTravelTime = (leg1Data.travelTime || 0) + (leg2Data.travelTime || 0);
        
        // Calculate fuel estimate based on total distance (avg 8L/100km for trucks)
        const fuelConsumption = 8; // L/100km for trucks
        const fuelEstimate = (totalDistanceKm / 100) * fuelConsumption;
        const carbonSaved = fuelEstimate * 0.15; // ~15% savings with optimized route
        const fuelCostPerLiter = 1.5; // Average fuel cost
        const savings = carbonSaved * fuelCostPerLiter;

        // Calculate estimated arrival times
        const pickupArrival = new Date(Date.now() + (leg1Data.travelTime || 0) * 60000);
        const destArrival = new Date(Date.now() + totalTravelTime * 60000);

        // Combine route coordinates from both legs for actual road path
        let allRouteCoordinates: Array<{lat: number; lng: number}> = [];
        if (leg1Data.routeCoordinates && Array.isArray(leg1Data.routeCoordinates)) {
          allRouteCoordinates = [...leg1Data.routeCoordinates];
        }
        if (leg2Data.routeCoordinates && Array.isArray(leg2Data.routeCoordinates)) {
          allRouteCoordinates = [...allRouteCoordinates, ...leg2Data.routeCoordinates];
        }

        // Combine turn-by-turn directions from both legs (max 10)
        const allDirections: RouteDirection[] = [
          ...(leg2Data.directions || [])
        ].slice(0, 10);

        const optimized: OptimizedRoute = {
          totalDistance: Math.round(totalDistanceKm * 10) / 10,
          totalDuration: totalTravelTime,
          fuelEstimate: Math.round(fuelEstimate * 10) / 10,
          carbonSaved: Math.round(carbonSaved * 10) / 10,
          waypoints: [
            {
              name: 'Your Location',
              lat: driverLocation.lat,
              lng: driverLocation.lng,
              estimatedArrival: 'Start'
            },
            {
              name: targetShipment.origin,
              lat: leg1Data.destLat || 0,
              lng: leg1Data.destLng || 0,
              estimatedArrival: pickupArrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            },
            {
              name: targetShipment.destination,
              lat: leg2Data.destLat || 0,
              lng: leg2Data.destLng || 0,
              estimatedArrival: destArrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ],
          routeCoordinates: allRouteCoordinates.length > 0 ? allRouteCoordinates : undefined,
          directions: allDirections.length > 0 ? allDirections : undefined
        };

        setOptimizedRoute(optimized);
        toast({
          title: t('shipments.routeOptimized', 'Route Optimized'),
          description: `${t('shipments.bestRoute', 'Best route for')} ${targetShipment.trackingNumber}: ${Math.round(totalDistanceKm)}km, ${totalTravelTime} min`
        });
      }
    } catch (error) {
      toast({
        title: t('common.error', 'Error'),
        description: t('shipments.routeOptimizationError', 'Failed to optimize route. Please try again.'),
        variant: 'destructive'
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  // Fetch shipments from the API — poll every 30s to pick up live driver GPS updates
  const { data: shipmentsData, isLoading, error } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      // apiRequest already parses JSON and returns the data directly
      const data = await apiRequest('GET', '/api/shipments');
      return data;
    },
    refetchInterval: 30000,
  });

  // API returns { shipments: [...] }
  const shipments = shipmentsData?.shipments || [];

  // Filter shipments based on status
  const filteredShipments = shipments.filter((shipment: Shipment) => 
    selectedStatus === 'all' || shipment.status === selectedStatus
  );

  const getShipmentStats = () => {
    return {
      total: shipments.length,
      pending: shipments.filter((s: Shipment) => s.status === 'pending').length,
      inTransit: shipments.filter((s: Shipment) => s.status === 'in_transit').length,
      delivered: shipments.filter((s: Shipment) => s.status === 'delivered').length,
      delayed: shipments.filter((s: Shipment) => s.status === 'delayed').length,
    };
  };

  const stats = getShipmentStats();

  const handleViewTracking = (trackingNumber: string) => {
    toast({
      title: "Tracking Information",
      description: `Viewing tracking details for ${trackingNumber}`,
    });
  };

  const handleDownloadDocument = async (shipmentId: number, documentType: string) => {
    const typeMap: Record<string, string> = {
      'Bill of Lading': 'bill_of_lading',
      'Commercial Invoice': 'commercial_invoice',
      'Packing List': 'packing_list',
      'Proof of Delivery': 'proof_of_delivery',
      'Delivery Order': 'delivery_order',
      'Air Waybill': 'air_waybill',
      'CMR Document': 'road_transport_cmr',
    };
    const apiDocumentType = typeMap[documentType] || documentType;
    toast({ title: 'Generating Document', description: `Preparing ${documentType}…` });
    try {
      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ shipmentId, documentType: apiDocumentType }),
      });
      if (!response.ok) {
        let errMsg = `Server error ${response.status}`;
        try {
          const errBody = await response.json();
          errMsg = errBody.message || errBody.error || errMsg;
        } catch { /* response body was not JSON */ }
        throw new Error(errMsg);
      }
      const blob = await response.blob();
      if (!blob || blob.size === 0) throw new Error('Server returned an empty document');
      await downloadFile(blob, `FreightMind_${apiDocumentType}_${Date.now()}.pdf`);
      toast({ title: 'Downloaded', description: `${documentType} has been downloaded.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast({ title: 'Document Error', description: msg, variant: 'destructive' });
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--theme-bg)" }}>
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--theme-bg)" }}>
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Failed to Load Shipments
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                There was an error loading shipment data. Please try again later.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const docShipment = filteredShipments?.find((s: any) => s.id === activeDocumentShipmentId);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--theme-bg)" }}>
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <PageHeader
          icon={Package}
          title="Shipment Management"
          subtitle="Track and manage all your shipments from one central location."
          stats={[
            { label: 'total', value: shipments.length },
            { label: 'in transit', value: shipments.filter((s: any) => s.status === 'in_transit').length },
            { label: 'delayed', value: shipments.filter((s: any) => s.status === 'delayed').length, highlight: shipments.filter((s: any) => s.status === 'delayed').length > 0 },
          ]}
          primaryAction={
            <Button onClick={() => setShowCreateDialog(true)} className="h-10 bg-teal-500 hover:bg-teal-600 text-white gap-1">
              <Plus className="w-4 h-4" />
              {t('shipments.createNew', 'Create Shipment')}
            </Button>
          }
        />

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-600" />
                  {t('shipments.createTitle', 'Create New Shipment')}
                </DialogTitle>
                <DialogDescription>
                  {t('shipments.createDescription', 'Enter the shipment details to create a new tracking entry.')}
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                {/* Origin with Google Autocomplete */}
                <AddressAutocomplete
                  id="origin"
                  label={t('shipments.origin', 'Origin') + ' *'}
                  placeholder={t('shipments.originPlaceholder', 'Start typing an address...')}
                  value={newShipment.origin}
                  onChange={(value) => setNewShipment({ ...newShipment, origin: value })}
                  required
                />
                
                {/* Destination with Google Autocomplete */}
                <AddressAutocomplete
                  id="destination"
                  label={t('shipments.destination', 'Destination') + ' *'}
                  placeholder={t('shipments.destinationPlaceholder', 'Start typing an address...')}
                  value={newShipment.destination}
                  onChange={(value) => setNewShipment({ ...newShipment, destination: value })}
                  required
                />
                
                <div className="grid gap-2">
                  <Label htmlFor="customerName" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-600" />
                    {t('shipments.customerName', 'Customer Name')} *
                  </Label>
                  <Input
                    id="customerName"
                    placeholder={t('shipments.customerNamePlaceholder', 'e.g., John Doe')}
                    value={newShipment.customerName}
                    onChange={(e) => setNewShipment({ ...newShipment, customerName: e.target.value })}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="estimatedDelivery" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    {t('shipments.estimatedDelivery', 'Estimated Delivery Date')}
                  </Label>
                  <Input
                    id="estimatedDelivery"
                    type="date"
                    value={newShipment.estimatedDelivery}
                    onChange={(e) => setNewShipment({ ...newShipment, estimatedDelivery: e.target.value })}
                  />
                </div>

                {/* Optional Fields Section */}
                <div className="border-t pt-4 mt-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {t('shipments.optionalFields', 'Optional Details')}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="weight" className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-orange-600" />
                        {t('shipments.weight', 'Weight (kg)')}
                      </Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        min="0"
                        placeholder="e.g., 25.5"
                        value={newShipment.weight}
                        onChange={(e) => setNewShipment({ ...newShipment, weight: e.target.value })}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="dimensions" className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-indigo-600" />
                        {t('shipments.dimensions', 'Dimensions')}
                      </Label>
                      <Input
                        id="dimensions"
                        placeholder="e.g., 40x30x20 cm"
                        value={newShipment.dimensions}
                        onChange={(e) => setNewShipment({ ...newShipment, dimensions: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="grid gap-2 mt-3">
                    <Label htmlFor="description" className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-600" />
                      {t('shipments.description', 'Description')}
                    </Label>
                    <Textarea
                      id="description"
                      placeholder={t('shipments.descriptionPlaceholder', 'Additional details about the shipment...')}
                      value={newShipment.description}
                      onChange={(e) => setNewShipment({ ...newShipment, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                >
                  {t('common.cancel', 'Cancel')}
                </Button>
                <Button
                  onClick={() => createShipmentMutation.mutate(newShipment)}
                  disabled={createShipmentMutation.isPending || !newShipment.origin || !newShipment.destination || !newShipment.customerName}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {createShipmentMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      {t('common.creating', 'Creating...')}
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      {t('shipments.createShipment', 'Create Shipment')}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="w-8 h-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Transit</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inTransit}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delivered</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.delivered}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delayed</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.delayed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <FilterBar
          searchValue=""
          onSearchChange={() => {}}
          searchPlaceholder="Search shipments..."
          filters={
            <FilterSelect
              value={selectedStatus === 'all' ? '' : selectedStatus}
              onChange={(v) => setSelectedStatus(v || 'all')}
              placeholder="All Shipments"
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'in_transit', label: 'In Transit' },
                { value: 'delivered', label: 'Delivered' },
                { value: 'delayed', label: 'Delayed' },
              ]}
            />
          }
        />

        {/* GPS Location Sharing & Route Optimization */}
        <div className="mb-8">
          <Card className="border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Crosshair className="w-5 h-5 mr-2 text-blue-600" />
                {t('shipments.locationSharing', 'GPS Location & Route Optimization')}
              </CardTitle>
              <CardDescription>
                {t('shipments.locationSharingDesc', 'Share your location, then select a shipment below to get the most economical route')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Step 1: Share Location */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">1</div>
                    <span className="font-medium">{t('shipments.step1', 'Share Your Location')}</span>
                  </div>
                  
                  <Button 
                    onClick={handleShareLocation}
                    disabled={isLocating}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    size="lg"
                  >
                    {isLocating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        {t('shipments.locating', 'Getting Location...')}
                      </>
                    ) : (
                      <>
                        <MapPin className="h-5 w-5 mr-2" />
                        {driverLocation ? t('shipments.updateLocation', 'Update My Location') : t('shipments.shareMyLocation', 'Share My Location')}
                      </>
                    )}
                  </Button>

                  {driverLocation && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400 mb-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">{t('shipments.locationCaptured', 'Location Captured')}</span>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <p>{t('shipments.latitude', 'Latitude')}: {driverLocation.lat.toFixed(6)}</p>
                        <p>{t('shipments.longitude', 'Longitude')}: {driverLocation.lng.toFixed(6)}</p>
                        {driverLocation.accuracy && (
                          <p>{t('shipments.accuracy', 'Accuracy')}: {Math.round(driverLocation.accuracy)}m</p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-4">
                    <div className="w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold">2</div>
                    <span className="font-medium">{t('shipments.step2', 'Select a Shipment Below')}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 pl-8">
                    {t('shipments.step2Desc', 'Click the "Optimize Route" button on any shipment to calculate the best, most economical route from your current location.')}
                  </p>
                </div>

                {/* Optimized Route Results */}
                <div>
                  {optimizedRoute && selectedShipmentForRoute ? (
                    <div className="space-y-4">
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                          {t('shipments.optimizedFor', 'Optimized route for')}: {selectedShipmentForRoute.trackingNumber}
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          {selectedShipmentForRoute.origin} → {selectedShipmentForRoute.destination}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                          <Navigation className="h-5 w-5 mx-auto text-blue-600 mb-1" />
                          <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{optimizedRoute.totalDistance} km</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{t('shipments.totalDistance', 'Total Distance')}</p>
                        </div>
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center">
                          <Clock className="h-5 w-5 mx-auto text-purple-600 mb-1" />
                          <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{optimizedRoute.totalDuration} min</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{t('shipments.estimatedTime', 'Estimated Time')}</p>
                        </div>
                      </div>

                      {/* Step-by-Step Route Directions Card */}
                      <div className="border-2 border-blue-200 dark:border-blue-800 rounded-xl bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/20 overflow-hidden shadow-lg">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3">
                          <h4 className="font-semibold text-white flex items-center gap-2">
                            <Route className="h-5 w-5" />
                            {t('shipments.routeDirections', 'Route Directions')}
                          </h4>
                        </div>
                        
                        <div className="p-4 space-y-0">
                          {optimizedRoute.waypoints.map((waypoint, index) => {
                            const isStart = index === 0;
                            const isEnd = index === optimizedRoute.waypoints.length - 1;
                            const isPickup = !isStart && !isEnd;
                            
                            return (
                              <div key={index} className="relative">
                                {/* Connecting Line */}
                                {index < optimizedRoute.waypoints.length - 1 && (
                                  <div className="absolute left-5 top-10 w-0.5 h-12 bg-gradient-to-b from-blue-400 to-blue-300 dark:from-blue-600 dark:to-blue-500" />
                                )}
                                
                                <div className="flex items-start gap-4 py-3">
                                  {/* Step Icon */}
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${
                                    isStart 
                                      ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                                      : isEnd 
                                        ? 'bg-gradient-to-br from-red-500 to-red-600' 
                                        : 'bg-gradient-to-br from-amber-500 to-amber-600'
                                  }`}>
                                    <span className="text-white text-lg">
                                      {isStart ? '📍' : isEnd ? '🏁' : '📦'}
                                    </span>
                                  </div>
                                  
                                  {/* Step Details */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className={`text-xs font-bold uppercase tracking-wide ${
                                        isStart 
                                          ? 'text-blue-600 dark:text-blue-400' 
                                          : isEnd 
                                            ? 'text-red-600 dark:text-red-400' 
                                            : 'text-amber-600 dark:text-amber-400'
                                      }`}>
                                        {isStart ? t('shipments.stepStart', 'Start') : isEnd ? t('shipments.stepDestination', 'Destination') : t('shipments.stepPickup', 'Pickup')}
                                      </span>
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                        Step {index + 1}
                                      </span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                      {waypoint.name}
                                    </p>
                                    {selectedShipmentForRoute && !isStart && (
                                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        {selectedShipmentForRoute.customerName}
                                      </p>
                                    )}
                                  </div>
                                  
                                  {/* ETA Badge */}
                                  <div className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-center ${
                                    isStart 
                                      ? 'bg-blue-100 dark:bg-blue-900/40' 
                                      : isEnd 
                                        ? 'bg-red-100 dark:bg-red-900/40' 
                                        : 'bg-amber-100 dark:bg-amber-900/40'
                                  }`}>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">ETA</p>
                                    <p className={`text-sm font-bold ${
                                      isStart 
                                        ? 'text-blue-700 dark:text-blue-300' 
                                        : isEnd 
                                          ? 'text-red-700 dark:text-red-300' 
                                          : 'text-amber-700 dark:text-amber-300'
                                    }`}>
                                      {waypoint.estimatedArrival}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Turn-by-turn Directions List */}
                        {optimizedRoute.directions && optimizedRoute.directions.length > 0 && (
                          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                            <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                              <Navigation className="h-4 w-4" />
                              {t('shipments.turnByTurn', 'Turn-by-Turn Directions')}
                            </h5>
                            <div className="space-y-2 max-h-[200px] overflow-y-auto">
                              {optimizedRoute.directions.map((dir, idx) => {
                                const getManeuverIcon = (maneuver?: string) => {
                                  switch (maneuver) {
                                    case 'turn-left': return '↰';
                                    case 'turn-right': return '↱';
                                    case 'turn-slight-left': return '↖';
                                    case 'turn-slight-right': return '↗';
                                    case 'straight': return '↑';
                                    case 'merge': return '⤵';
                                    case 'roundabout-left':
                                    case 'roundabout-right': return '↻';
                                    case 'ramp-left':
                                    case 'ramp-right': return '⤴';
                                    case 'fork-left':
                                    case 'fork-right': return '⑂';
                                    case 'uturn-left':
                                    case 'uturn-right': return '↩';
                                    default: return '→';
                                  }
                                };
                                
                                return (
                                  <div key={idx} className="flex items-start gap-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
                                      <span className="text-blue-600 dark:text-blue-400 text-lg font-bold">
                                        {getManeuverIcon(dir.maneuver)}
                                      </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm text-gray-800 dark:text-gray-200 leading-tight">
                                        {dir.instruction}
                                      </p>
                                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        <span>{dir.distance}</span>
                                        <span>•</span>
                                        <span>{dir.duration}</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        
                        {/* Footer with fuel/carbon info */}
                        <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <Fuel className="h-4 w-4" />
                              <span>~{optimizedRoute.fuelEstimate}L fuel</span>
                            </div>
                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <Leaf className="h-4 w-4" />
                              <span>{optimizedRoute.carbonSaved}kg CO₂ saved</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 bg-white/50 dark:bg-gray-800/50 rounded-lg h-full flex flex-col items-center justify-center">
                      <Route className="h-10 w-10 mx-auto mb-3 opacity-50" />
                      <p className="text-sm font-medium">{t('shipments.noRouteYet', 'No route optimized yet')}</p>
                      <p className="text-xs mt-1 max-w-xs">{t('shipments.shareAndSelect', 'Share your location above, then click "Optimize Route" on any shipment below')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Map */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-4">
                  <Map className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {t('shipments.liveMap', 'Live Route Map')}
                  </h3>
                  <span className="text-xs text-gray-500 ml-auto">
                    {filteredShipments.length} {t('shipments.shipmentsOnMap', 'shipments')}
                  </span>
                </div>
                <div className="h-[400px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 isolate">
                  <RouteOptimizationMap
                    driverLocation={driverLocation}
                    shipments={filteredShipments}
                    selectedShipment={selectedShipmentForRoute}
                    optimizedRoute={optimizedRoute}
                    onShipmentSelect={(shipment) => handleOptimizeRoute(shipment)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Shipments List */}
        <div className="space-y-6">
          {filteredShipments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No shipments found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedStatus === 'all' 
                    ? 'Create your first shipment request to get started.' 
                    : `No shipments with status "${selectedStatus}" found.`
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredShipments.map((shipment: Shipment) => (
              <Card key={shipment.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {getStatusIcon(shipment.status)}
                        <h3 className="ml-2 text-lg font-semibold text-gray-900 dark:text-white">
                          {shipment.trackingNumber}
                        </h3>
                        <Badge className={`ml-3 ${getStatusColor(shipment.status)}`}>
                          {formatStatus(shipment.status)}
                        </Badge>

                        <span className="ml-2">
                          <DriverStatusBadge
                            driverLastSeen={shipment.driverLastSeen}
                            shipmentStatus={shipment.status}
                            locale={currentLocale}
                          />
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-4">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Route</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {shipment.origin} → {shipment.destination}
                            </p>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {shipment.customerName}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Delivery</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Pickup / Delivery proof strip — lightbox via ProofViewer */}
                    {(shipment.pickupProofUrl || shipment.deliveryProofUrl) && (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <ProofViewer
                          images={[
                            ...(shipment.pickupProofUrl ? [{
                              url: shipment.pickupProofUrl,
                              label: 'Pickup Proof',
                              timestamp: shipment.pickupConfirmedAt,
                              notes: shipment.pickupNotes,
                            }] : []),
                            ...(shipment.deliveryProofUrl ? [{
                              url: shipment.deliveryProofUrl,
                              label: 'Delivery Proof',
                              timestamp: shipment.deliveryConfirmedAt,
                              signedBy: shipment.deliveryRecipientName,
                              notes: shipment.deliveryNotes,
                            }] : []),
                          ]}
                        />
                      </div>
                    )}

                    {/* Action buttons: max 2 visible — Primary + ⋯ More */}
                    <div className="flex items-center gap-2 mt-4 lg:mt-0 flex-shrink-0">
                      {shipment.status === 'delivered' ? (
                        <>
                          {shipment.deliveryProofUrl ? (
                            <Button
                              size="sm"
                              className="h-9 bg-[#00C9B1] hover:bg-[#00B09C] text-white"
                              onClick={() => window.open(shipment.deliveryProofUrl!, '_blank')}
                            >
                              <FileCheck className="w-4 h-4 mr-1.5" />
                              {t('shipments.viewPOD', 'View POD')}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-9"
                              onClick={() => setActiveDocumentShipmentId(shipment.id)}
                            >
                              <FileText className="w-4 h-4 mr-1.5" />
                              {t('shipments.documents', 'Documents')}
                            </Button>
                          )}
                          <ActionMenu
                            align="end"
                            items={[
                              { label: 'Bill of Lading', icon: FileText, onClick: () => handleDownloadDocument(shipment.id, 'Bill of Lading') },
                              { label: 'Commercial Invoice', icon: Receipt, onClick: () => handleDownloadDocument(shipment.id, 'Commercial Invoice') },
                              { label: 'Packing List', icon: Package, onClick: () => handleDownloadDocument(shipment.id, 'Packing List') },
                              ...(shipment.deliveryProofUrl ? [{ label: 'POD Certificate', icon: FileCheck, onClick: () => handleDownloadDocument(shipment.id, 'Proof of Delivery') }] : []),
                              { label: t('shipments.edit', 'Edit'), icon: Edit, onClick: () => handleEditShipment(shipment), separator: true },
                            ]}
                          />
                        </>
                      ) : (
                        <>
                          {shipment.driverLastSeen ? (
                            <Button
                              size="sm"
                              className="h-9 bg-[#00C9B1] hover:bg-[#00B09C] text-white"
                              onClick={() => setSelectedShipmentForRoute(shipment)}
                            >
                              <Eye className="w-4 h-4 mr-1.5" />
                              {t('shipments.trackLive', 'Track Live')}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="h-9 bg-[#00C9B1] hover:bg-[#00B09C] text-white"
                              onClick={() => generateDriverLinkMutation.mutate(shipment.id)}
                              disabled={generateDriverLinkMutation.isPending}
                            >
                              {generateDriverLinkMutation.isPending ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-1.5" />
                              ) : (
                                <Send className="w-4 h-4 mr-1.5" />
                              )}
                              {generateDriverLinkMutation.isPending ? t('shipments.generating', 'Generating…') : t('shipments.sendToDriver', 'Send to Driver')}
                            </Button>
                          )}
                          <ActionMenu
                            align="end"
                            items={[
                              ...(shipment.status === 'pending' && !pickedShipments.has(shipment.id) ? [{
                                label: t('shipments.markAsPicked', 'Mark as Picked Up'),
                                icon: CheckCircle,
                                onClick: () => markAsPickedMutation.mutate(shipment.id),
                              }] : []),
                              ...((shipment.status === 'in_transit' || pickedShipments.has(shipment.id)) ? [{
                                label: t('shipments.markDelivered', 'Mark as Delivered'),
                                icon: CheckCircle,
                                onClick: () => markAsDeliveredMutation.mutate(shipment.id),
                              }] : []),
                              {
                                label: t('shipments.optimizeRoute', 'Optimize Route'),
                                icon: Route,
                                onClick: () => handleOptimizeRoute(shipment),
                              },
                              {
                                label: t('shipments.edit', 'Edit'),
                                icon: Edit,
                                onClick: () => handleEditShipment(shipment),
                              },
                              ...(shipment.driverLastSeen ? [{
                                label: t('shipments.sendToDriver', 'Resend to Driver'),
                                icon: Send,
                                onClick: () => generateDriverLinkMutation.mutate(shipment.id),
                              }] : []),
                              { label: 'Bill of Lading', icon: FileText, onClick: () => handleDownloadDocument(shipment.id, 'Bill of Lading'), separator: true },
                              { label: 'Packing List', icon: Package, onClick: () => handleDownloadDocument(shipment.id, 'Packing List') },
                              { label: 'Commercial Invoice', icon: Receipt, onClick: () => handleDownloadDocument(shipment.id, 'Commercial Invoice') },
                            ]}
                          />
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Documents Dialog — single controlled instance, prevents overlapping modals */}
      <Dialog open={activeDocumentShipmentId !== null} onOpenChange={(open) => { if (!open) setActiveDocumentShipmentId(null); }}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Shipment Documents</DialogTitle>
            <DialogDescription>
              {docShipment ? `Download documents for shipment ${docShipment.trackingNumber}` : 'Download shipment documents'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Button
              variant="outline"
              className="w-full justify-start min-h-[44px]"
              onClick={() => { if (activeDocumentShipmentId) handleDownloadDocument(activeDocumentShipmentId, 'Bill of Lading'); }}
            >
              <Download className="w-4 h-4 mr-2" />
              Bill of Lading
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start min-h-[44px]"
              onClick={() => { if (activeDocumentShipmentId) handleDownloadDocument(activeDocumentShipmentId, 'Commercial Invoice'); }}
            >
              <Download className="w-4 h-4 mr-2" />
              Commercial Invoice
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start min-h-[44px]"
              onClick={() => { if (activeDocumentShipmentId) handleDownloadDocument(activeDocumentShipmentId, 'Packing List'); }}
            >
              <Download className="w-4 h-4 mr-2" />
              Packing List
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Shipment Dialog */}
      <Dialog open={!!editingShipment} onOpenChange={(open) => !open && setEditingShipment(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('shipments.editTitle', 'Edit Shipment')}</DialogTitle>
            <DialogDescription>
              {t('shipments.editDescription', 'Update the shipment details below.')}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-origin">{t('shipments.origin', 'Origin')}</Label>
              <AddressAutocomplete
                value={editFormData.origin}
                onChange={(value) => setEditFormData(prev => ({ ...prev, origin: value }))}
                placeholder={t('shipments.originPlaceholder', 'Start typing an address...')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-destination">{t('shipments.destination', 'Destination')}</Label>
              <AddressAutocomplete
                value={editFormData.destination}
                onChange={(value) => setEditFormData(prev => ({ ...prev, destination: value }))}
                placeholder={t('shipments.destinationPlaceholder', 'Start typing an address...')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-customerName">{t('shipments.customerName', 'Customer Name')}</Label>
              <Input
                id="edit-customerName"
                value={editFormData.customerName}
                onChange={(e) => setEditFormData(prev => ({ ...prev, customerName: e.target.value }))}
                placeholder="Customer name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">{t('shipments.status', 'Status')}</Label>
              <Select
                value={editFormData.status}
                onValueChange={(value: 'pending' | 'in_transit' | 'delivered' | 'delayed') => 
                  setEditFormData(prev => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">{t('shipments.pending', 'Pending')}</SelectItem>
                  <SelectItem value="in_transit">{t('shipments.inTransit', 'In Transit')}</SelectItem>
                  <SelectItem value="delivered">{t('shipments.delivered', 'Delivered')}</SelectItem>
                  <SelectItem value="delayed">{t('shipments.delayed', 'Delayed')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-weight">{t('shipments.weight', 'Weight (kg)')}</Label>
                <Input
                  id="edit-weight"
                  type="number"
                  min="0"
                  step="0.1"
                  value={editFormData.weight}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, weight: e.target.value }))}
                  placeholder="e.g. 500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-dimensions">{t('shipments.dimensions', 'Dimensions (L×W×H cm)')}</Label>
                <Input
                  id="edit-dimensions"
                  value={editFormData.dimensions}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, dimensions: e.target.value }))}
                  placeholder="e.g. 120×80×100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">{t('shipments.description', 'Description')}</Label>
              <Input
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Cargo description or notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingShipment(null)}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button 
              onClick={handleSaveEdit}
              disabled={updateShipmentMutation.isPending}
            >
              {updateShipmentMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              ) : null}
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Driver Link Modal */}
      {showDriverLinkModal && driverLinkData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: '#00C9B1' }}>
                  <Truck className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Driver Link Generated</h2>
              </div>
              <button onClick={() => setShowDriverLinkModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Link display */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium uppercase tracking-wide">Driver URL</p>
              <p className="text-sm text-gray-800 dark:text-gray-200 break-all font-mono">{driverLinkData.driverUrl}</p>
            </div>

            {/* Copy Link button */}
            <Button
              className="w-full"
              style={{ backgroundColor: '#0B1629', color: '#fff' }}
              onClick={handleCopyDriverLink}
            >
              {linkCopied ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2 text-[#00C9B1]" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Link
                </>
              )}
            </Button>

            {/* WhatsApp button */}
            <Button
              className="w-full"
              style={{ backgroundColor: '#25D366', color: '#fff' }}
              onClick={() => window.open(driverLinkData.whatsappUrl, '_blank')}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Send via WhatsApp
            </Button>

            {/* Expiry notice */}
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Expires {new Date(driverLinkData.expiresAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} (7 days)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}