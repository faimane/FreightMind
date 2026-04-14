import { useState, useRef, useCallback, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Truck, MapPin, CheckCircle, FileText, Navigation, Camera,
  Download, Home, Route, Package, AlertCircle, Wifi, WifiOff,
  ChevronRight, Clock, Fuel, Star, RefreshCw
} from 'lucide-react';

type Screen = 'home' | 'route' | 'confirm' | 'documents';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  customerName?: string;
  estimatedDelivery?: string;
  deliveryInstructions?: string;
  driverName?: string;
  weight?: number;
}

interface TokenShipment extends Shipment {
  shipmentNumber: string;
  cargo?: string;
  specialInstructions?: string;
}

export default function DriverApp() {
  const { toast } = useToast();
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedShipmentId, setSelectedShipmentId] = useState<number | null>(null);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pwaInstallEvent, setPwaInstallEvent] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Token-based driver access
  const [tokenShipment, setTokenShipment] = useState<TokenShipment | null>(null);
  const [tokenError, setTokenError] = useState<'expired' | 'network' | 'none' | null>(null);
  const [tokenLoading, setTokenLoading] = useState(false);

  const [trackingActive, setTrackingActive] = useState(false);

  // Pickup confirmation state
  const [pickupPhoto, setPickupPhoto] = useState<string | null>(null);
  const [pickupNotes, setPickupNotes] = useState('');
  const [pickupSubmitting, setPickupSubmitting] = useState(false);
  const pickupInputRef = useRef<HTMLInputElement>(null);

  // Delivery confirmation state
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [deliveryPhoto, setDeliveryPhoto] = useState<string | null>(null);
  const [deliveryRecipientName, setDeliveryRecipientName] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [deliverySubmitting, setDeliverySubmitting] = useState(false);
  const deliveryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const urlToken = new URLSearchParams(window.location.search).get('token');
    const storedToken = sessionStorage.getItem('driverToken');
    const token = urlToken || storedToken;

    if (!token) {
      setTokenError('none');
      return;
    }

    if (urlToken) {
      sessionStorage.setItem('driverToken', urlToken);
    }

    const loadShipment = async (attempt = 1): Promise<void> => {
      try {
        const res = await fetch(`/api/driver/shipment?token=${encodeURIComponent(token)}`);
        if (res.status === 401) {
          sessionStorage.removeItem('driverToken');
          setTokenError('expired');
        } else if (!res.ok) {
          setTokenError('expired');
        } else {
          const data: TokenShipment = await res.json();
          setTokenShipment(data);
        }
      } catch {
        // Network error — retry once after 3s (handles server cold-start)
        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 3000));
          return loadShipment(attempt + 1);
        }
        setTokenError('network');
      }
    };

    setTokenLoading(true);
    loadShipment().finally(() => setTokenLoading(false));
  }, []);

  // GPS tracking — send location every 30s while driver is active
  useEffect(() => {
    const token = sessionStorage.getItem('driverToken') ||
      new URLSearchParams(window.location.search).get('token');
    if (!token || !tokenShipment) return;
    if (!navigator.geolocation) return;

    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetch('/api/driver/update-location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }),
          }).then(() => setTrackingActive(true)).catch(() => {});
        },
        (err) => console.warn('GPS error:', err.message),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

    sendLocation(); // send immediately on load
    const interval = setInterval(sendLocation, 30000);
    return () => clearInterval(interval);
  }, [tokenShipment]);

  // Listen for PWA install prompt and online/offline status changes
  useEffect(() => {
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setPwaInstallEvent(e);
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // On the /driver route, drivers use token-based access — never call the
  // authenticated /api/shipments endpoint (it would 401 and redirect to login).
  const isDriverTokenMode = window.location.pathname.startsWith('/driver');

  const { data: shipments, isLoading, refetch } = useQuery<Shipment[]>({
    queryKey: ['/api/shipments'],
    enabled: !isDriverTokenMode,
  });

  const activeShipments = shipments?.filter(
    (s) => s.status === 'in_transit' || s.status === 'pending'
  ) ?? [];

  const selectedShipment = shipments?.find((s) => s.id === selectedShipmentId)
    ?? activeShipments[0]
    ?? null;

  const deliveryProofMutation = useMutation({
    mutationFn: async ({ shipmentId, deliveryProofUrl }: { shipmentId: number; deliveryProofUrl: string }) => {
      return apiRequest('POST', `/api/shipments/${shipmentId}/delivery-proof`, { deliveryProofUrl });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      toast({ title: 'Delivery Confirmed', description: 'Proof of delivery submitted successfully.' });
      setProofImage(null);
      setScreen('home');
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to submit delivery proof. Please try again.', variant: 'destructive' });
    },
  });

  const handleInstallPwa = async () => {
    if (pwaInstallEvent) {
      pwaInstallEvent.prompt();
      const { outcome } = await pwaInstallEvent.userChoice;
      if (outcome === 'accepted') {
        setPwaInstallEvent(null);
        toast({ title: 'App Installed', description: 'FreightMind Driver has been added to your home screen.' });
      }
    }
  };

  const handlePhotoCapture = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProofImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleConfirmDelivery = () => {
    if (!proofImage) {
      toast({ title: 'Photo Required', description: 'Please take a photo as proof of delivery.', variant: 'destructive' });
      return;
    }
    if (!selectedShipment) return;
    deliveryProofMutation.mutate({ shipmentId: selectedShipment.id, deliveryProofUrl: proofImage });
  };

  const openGoogleMaps = (destination: string) => {
    const encoded = encodeURIComponent(destination);
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`, '_blank');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // ── Token loading screen ────────────────────────────────────────────────
  if (tokenLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center max-w-md mx-auto px-6">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#00C9B1' }}>
          <Truck className="h-7 w-7 text-white animate-pulse" />
        </div>
        <p className="text-gray-600 text-sm">Loading your assignment…</p>
      </div>
    );
  }

  // ── No token screen ──────────────────────────────────────────────────────
  if (tokenError === 'none') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center max-w-md mx-auto px-6 text-center" style={{ backgroundColor: '#0B1629' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: '#00C9B1' }}>
          <Truck className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">FreightMind Driver</h1>
        <p className="text-gray-300 text-sm leading-relaxed">
          No active assignment found.<br />
          Ask your dispatcher to send you a driver link.
        </p>
      </div>
    );
  }

  // ── Error screens ─────────────────────────────────────────────────────────
  if (tokenError === 'network') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center max-w-md mx-auto px-6 text-center" style={{ backgroundColor: '#0B1629' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6 bg-red-500">
          <AlertCircle className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Connection Error</h1>
        <p className="text-gray-300 text-sm leading-relaxed mb-6">
          Could not reach the server. Please check your internet connection and try again.
        </p>
        <button
          onClick={() => { setTokenError(null); setTokenLoading(false); window.location.reload(); }}
          className="px-6 py-3 rounded-lg font-semibold text-white"
          style={{ backgroundColor: '#00C9B1' }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (tokenError === 'expired') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center max-w-md mx-auto px-6 text-center" style={{ backgroundColor: '#0B1629' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6 bg-amber-500">
          <AlertCircle className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Link Expired</h1>
        <p className="text-gray-300 text-sm leading-relaxed">
          This driver link has expired or is invalid.<br />
          Ask your dispatcher to generate a new link.
        </p>
      </div>
    );
  }

  // ── Token shipment screen — multi-step workflow ──────────────────────────
  if (tokenShipment) {
    const drvToken = sessionStorage.getItem('driverToken') || new URLSearchParams(window.location.search).get('token') || '';
    const status = tokenShipment.status;

    // Derive active step index: 0=Pickup, 1=En Route, 2=Delivery, 3=Done
    const activeStep =
      status === 'delivered' ? 3 :
      (status === 'in_transit' && showDeliveryForm) ? 2 :
      status === 'in_transit' ? 1 : 0;

    const steps = ['Pickup', 'En Route', 'Delivery', 'Done'];

    const capturePhoto = (setter: (v: string | null) => void) =>
      (e: { target: HTMLInputElement }) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          const MAX_WIDTH = 1200;
          const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setter(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = objectUrl;
      };

    const handleConfirmPickup = async () => {
      if (!pickupPhoto) {
        toast({ title: 'Photo required', description: 'Please take a pickup photo first.', variant: 'destructive' });
        return;
      }
      setPickupSubmitting(true);
      try {
        const res = await fetch('/api/driver/confirm-pickup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: drvToken, pickupProofUrl: pickupPhoto, notes: pickupNotes }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed');
        setTokenShipment(prev => prev ? { ...prev, status: 'in_transit' } : prev);
        setPickupPhoto(null);
        setPickupNotes('');
        toast({ title: 'Pickup confirmed!', description: 'Status updated to In Transit.' });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'An error occurred';
        toast({ title: 'Error', description: msg, variant: 'destructive' });
      } finally {
        setPickupSubmitting(false);
      }
    };

    const handleConfirmDelivery = async () => {
      if (!deliveryPhoto) {
        toast({ title: 'Photo required', description: 'Please take a delivery photo first.', variant: 'destructive' });
        return;
      }
      if (!deliveryRecipientName.trim()) {
        toast({ title: 'Recipient required', description: 'Please enter the recipient\'s name.', variant: 'destructive' });
        return;
      }
      setDeliverySubmitting(true);
      try {
        const res = await fetch('/api/driver/confirm-delivery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: drvToken,
            deliveryProofUrl: deliveryPhoto,
            recipientName: deliveryRecipientName.trim(),
            notes: deliveryNotes,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed');
        setTokenShipment(prev => prev ? { ...prev, status: 'delivered' } : prev);
        setShowDeliveryForm(false);
        setDeliveryPhoto(null);
        setDeliveryRecipientName('');
        setDeliveryNotes('');
        toast({ title: 'Delivery confirmed!', description: 'Package marked as delivered.' });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'An error occurred';
        toast({ title: 'Error', description: msg, variant: 'destructive' });
      } finally {
        setDeliverySubmitting(false);
      }
    };

    return (
      <div className="min-h-screen flex flex-col max-w-md mx-auto" style={{ backgroundColor: '#0B1629' }}>
        {/* Header */}
        <header className="px-6 pt-8 pb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: '#00C9B1' }}>
              <Truck className="h-5 w-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">FreightMind Driver</span>
          </div>
          <p className="text-gray-400 text-xs">{tokenShipment.shipmentNumber || tokenShipment.trackingNumber}</p>
        </header>

        {/* Step progress bar */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-0">
            {steps.map((label, i) => {
              const done = i < activeStep;
              const active = i === activeStep;
              return (
                <div key={label} className="flex items-center" style={{ flex: i < steps.length - 1 ? 1 : 'none' }}>
                  <div className="flex flex-col items-center">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: done ? '#00C9B1' : active ? '#ffffff' : 'rgba(255,255,255,0.15)',
                        color: done || active ? '#0B1629' : 'rgba(255,255,255,0.4)',
                      }}
                    >
                      {done ? <CheckCircle className="w-4 h-4" style={{ color: '#0B1629' }} /> : i + 1}
                    </div>
                    <span className="text-xs mt-1 whitespace-nowrap" style={{ color: active ? '#00C9B1' : done ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{label}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className="flex-1 h-0.5 mx-1 mb-4" style={{ backgroundColor: i < activeStep ? '#00C9B1' : 'rgba(255,255,255,0.15)' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <main className="flex-1 bg-gray-50 rounded-t-3xl px-5 py-6 space-y-4 overflow-y-auto">
          {/* Shipment summary — always visible */}
          <div className="bg-white rounded-xl shadow-sm p-4 space-y-2">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#00C9B1] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Pickup</p>
                <p className="text-sm font-semibold text-gray-900">{tokenShipment.origin}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Delivery</p>
                <p className="text-sm font-semibold text-gray-900">{tokenShipment.destination}</p>
              </div>
            </div>
          </div>

          {/* ── STEP 0: Confirm Pickup ── */}
          {activeStep === 0 && (
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Package className="w-4 h-4 text-[#00C9B1]" />
                <p className="text-sm font-bold text-gray-900">Confirm Pickup</p>
              </div>
              <p className="text-xs text-gray-500">Take a photo of the cargo before loading.</p>

              {/* Photo capture */}
              <input ref={pickupInputRef} type="file" accept="image/*" capture="environment" className="hidden"
                onChange={capturePhoto(setPickupPhoto)} />
              {pickupPhoto ? (
                <div className="relative">
                  <img src={pickupPhoto} alt="Pickup proof" className="w-full h-40 object-cover rounded-lg" />
                  <button onClick={() => setPickupPhoto(null)}
                    className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    Retake
                  </button>
                </div>
              ) : (
                <button onClick={() => pickupInputRef.current?.click()}
                  className="w-full h-36 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-[#00C9B1] hover:text-[#00C9B1] transition-colors">
                  <Camera className="w-7 h-7" />
                  <span className="text-sm font-medium">Tap to capture photo</span>
                  <span className="text-xs">Required</span>
                </button>
              )}

              {/* Optional notes */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Notes (optional)</label>
                <textarea
                  value={pickupNotes}
                  onChange={e => setPickupNotes(e.target.value)}
                  placeholder="Any pickup notes…"
                  rows={2}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#00C9B1]"
                />
              </div>

              <button
                onClick={handleConfirmPickup}
                disabled={!pickupPhoto || pickupSubmitting}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: '#00C9B1' }}
              >
                {pickupSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {pickupSubmitting ? 'Submitting…' : 'Confirm Pickup'}
              </button>
            </div>
          )}

          {/* ── STEP 1: En Route ── */}
          {activeStep === 1 && (
            <>
              {(tokenShipment.deliveryInstructions || tokenShipment.specialInstructions) && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Instructions</p>
                  <p className="text-sm text-amber-900">{tokenShipment.deliveryInstructions || tokenShipment.specialInstructions}</p>
                </div>
              )}

              <button
                className="w-full py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2"
                style={{ backgroundColor: '#00C9B1' }}
                onClick={() => {
                  const dest = encodeURIComponent(tokenShipment.destination);
                  window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}`, '_blank');
                }}
              >
                <Navigation className="w-4 h-4" />
                Navigate to Delivery
              </button>

              {/* GPS tracking status */}
              <div className="flex items-center justify-center gap-2">
                {trackingActive ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-[#00C9B1] animate-pulse inline-block" />
                    <span className="text-[#00C9B1] text-xs">Sharing location with dispatcher</span>
                  </>
                ) : navigator.geolocation ? (
                  <span className="text-gray-400 text-xs">Acquiring GPS signal…</span>
                ) : (
                  <span className="text-amber-500 text-xs">GPS not available on this device</span>
                )}
              </div>

              <button
                onClick={() => setShowDeliveryForm(true)}
                className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border-2"
                style={{ borderColor: '#00C9B1', color: '#00C9B1', backgroundColor: 'white' }}
              >
                <Package className="w-4 h-4" />
                Confirm Delivery
              </button>
            </>
          )}

          {/* ── STEP 2: Delivery confirmation form ── */}
          {activeStep === 2 && (
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle className="w-4 h-4 text-[#00C9B1]" />
                <p className="text-sm font-bold text-gray-900">Confirm Delivery</p>
              </div>
              <p className="text-xs text-gray-500">Take a photo of the delivered package and get the recipient's name.</p>

              {/* Photo capture */}
              <input ref={deliveryInputRef} type="file" accept="image/*" capture="environment" className="hidden"
                onChange={capturePhoto(setDeliveryPhoto)} />
              {deliveryPhoto ? (
                <div className="relative">
                  <img src={deliveryPhoto} alt="Delivery proof" className="w-full h-40 object-cover rounded-lg" />
                  <button onClick={() => setDeliveryPhoto(null)}
                    className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    Retake
                  </button>
                </div>
              ) : (
                <button onClick={() => deliveryInputRef.current?.click()}
                  className="w-full h-36 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-[#00C9B1] hover:text-[#00C9B1] transition-colors">
                  <Camera className="w-7 h-7" />
                  <span className="text-sm font-medium">Tap to capture photo</span>
                  <span className="text-xs">Required</span>
                </button>
              )}

              {/* Recipient name — required */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Recipient Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={deliveryRecipientName}
                  onChange={e => setDeliveryRecipientName(e.target.value)}
                  placeholder="Full name of person who received the package"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#00C9B1]"
                />
              </div>

              {/* Optional notes */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Notes (optional)</label>
                <textarea
                  value={deliveryNotes}
                  onChange={e => setDeliveryNotes(e.target.value)}
                  placeholder="Any delivery notes…"
                  rows={2}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#00C9B1]"
                />
              </div>

              <button
                onClick={handleConfirmDelivery}
                disabled={!deliveryPhoto || !deliveryRecipientName.trim() || deliverySubmitting}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: '#00C9B1' }}
              >
                {deliverySubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {deliverySubmitting ? 'Submitting…' : 'Confirm Delivery'}
              </button>

              <button onClick={() => setShowDeliveryForm(false)}
                className="w-full text-sm text-gray-400 py-1 hover:text-gray-600">
                ← Back to En Route
              </button>
            </div>
          )}

          {/* ── STEP 3: Done ── */}
          {activeStep === 3 && (
            <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#dcfce7' }}>
                <CheckCircle className="w-9 h-9 text-green-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">Delivery Complete!</p>
                <p className="text-sm text-gray-500 mt-1">This shipment has been successfully delivered.</p>
              </div>
              <div className="w-full bg-gray-50 rounded-lg p-3 text-left space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Shipment</span>
                  <span className="font-medium text-gray-900">{tokenShipment.shipmentNumber || tokenShipment.trackingNumber}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Delivered to</span>
                  <span className="font-medium text-gray-900">{tokenShipment.destination}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Completed</span>
                  <span className="font-medium text-gray-900">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400">You can close this page. Your dispatcher has been notified.</p>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto"
      style={{ paddingBottom: 'calc(80px + env(safe-area-inset-bottom))' }}
    >
      {/* Top bar */}
      <header className="bg-blue-700 text-white px-4 pt-safe-top" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <Truck className="h-6 w-6" />
            <span className="font-bold text-lg">FM Driver</span>
          </div>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-300" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-300" />
            )}
            <Button variant="ghost" size="sm" className="text-white hover:bg-blue-600 p-1" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* PWA Install Banner */}
        {pwaInstallEvent && (
          <div className="bg-blue-800 rounded-lg p-3 mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Install Driver App</p>
              <p className="text-xs text-blue-200">Add to home screen for offline access</p>
            </div>
            <Button size="sm" className="bg-white text-blue-700 hover:bg-blue-50 min-h-[36px]" onClick={handleInstallPwa}>
              Install
            </Button>
          </div>
        )}
      </header>

      {/* Screen content */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

        {/* ─── SCREEN 1: HOME DASHBOARD ─── */}
        {screen === 'home' && (
          <>
            <h2 className="text-xl font-bold text-gray-900">Today's Assignment</h2>

            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            )}

            {!isLoading && activeShipments.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mb-3" />
                  <p className="font-semibold text-gray-800">All deliveries complete!</p>
                  <p className="text-sm text-gray-500 mt-1">No active shipments for today.</p>
                </CardContent>
              </Card>
            )}

            {activeShipments.map((shipment) => (
              <Card
                key={shipment.id}
                className={`cursor-pointer border-2 transition-colors ${selectedShipment?.id === shipment.id ? 'border-blue-500' : 'border-transparent'}`}
                onClick={() => setSelectedShipmentId(shipment.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">#{shipment.trackingNumber}</CardTitle>
                    <Badge className={getStatusColor(shipment.status)}>
                      {shipment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  {shipment.customerName && (
                    <p className="text-sm text-gray-500">{shipment.customerName}</p>
                  )}
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">Pickup</p>
                      <p className="text-sm font-medium">{shipment.origin}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">Delivery</p>
                      <p className="text-sm font-medium">{shipment.destination}</p>
                    </div>
                  </div>
                  {shipment.estimatedDelivery && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>ETA: {new Date(shipment.estimatedDelivery).toLocaleDateString()}</span>
                    </div>
                  )}
                  {shipment.weight && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Package className="h-3.5 w-3.5" />
                      <span>{shipment.weight} kg</span>
                    </div>
                  )}
                  {shipment.deliveryInstructions && (
                    <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs text-amber-800">
                      <AlertCircle className="h-3.5 w-3.5 inline mr-1" />
                      {shipment.deliveryInstructions}
                    </div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 min-h-[40px]"
                      onClick={(e) => { e.stopPropagation(); setSelectedShipmentId(shipment.id); setScreen('route'); }}
                    >
                      <Route className="h-4 w-4 mr-1" />
                      Navigate
                    </Button>
                    {shipment.status === 'in_transit' && (
                      <Button
                        size="sm"
                        className="flex-1 min-h-[40px] bg-green-600 hover:bg-green-700"
                        onClick={(e) => { e.stopPropagation(); setSelectedShipmentId(shipment.id); setScreen('confirm'); }}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Confirm
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}

        {/* ─── SCREEN 2: ROUTE & NAVIGATION ─── */}
        {screen === 'route' && selectedShipment && (
          <>
            <div className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Route</h2>
            </div>

            <Card>
              <CardContent className="pt-4 space-y-4">
                <div className="relative pl-6">
                  <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gray-200" />

                  <div className="relative mb-6">
                    <div className="absolute -left-6 top-1 h-4 w-4 rounded-full bg-green-500 border-2 border-white shadow" />
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Start</p>
                    <p className="text-sm font-semibold text-gray-900">Your Location</p>
                  </div>

                  <div className="relative mb-6">
                    <div className="absolute -left-6 top-1 h-4 w-4 rounded-full bg-blue-500 border-2 border-white shadow" />
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Pickup</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedShipment.origin}</p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-6 top-1 h-4 w-4 rounded-full bg-red-500 border-2 border-white shadow" />
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Destination</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedShipment.destination}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <Clock className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-500">Est. Arrival</p>
                    <p className="text-sm font-bold text-blue-700">
                      {selectedShipment.estimatedDelivery
                        ? new Date(selectedShipment.estimatedDelivery).toLocaleDateString()
                        : 'TBD'}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <Fuel className="h-5 w-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xs text-gray-500">Est. Fuel</p>
                    <p className="text-sm font-bold text-green-700">~{selectedShipment.weight ? Math.round(selectedShipment.weight * 0.05) : '—'}L</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold"
              onClick={() => openGoogleMaps(selectedShipment.destination)}
            >
              <Navigation className="h-5 w-5 mr-2" />
              Open in Google Maps
            </Button>

            <Button
              variant="outline"
              className="w-full min-h-[48px]"
              onClick={() => openGoogleMaps(selectedShipment.origin)}
            >
              <MapPin className="h-5 w-5 mr-2" />
              Navigate to Pickup
            </Button>
          </>
        )}

        {/* ─── SCREEN 3: DELIVERY CONFIRMATION ─── */}
        {screen === 'confirm' && selectedShipment && (
          <>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-xl font-bold text-gray-900">Confirm Delivery</h2>
            </div>

            <Card>
              <CardContent className="pt-4 space-y-1">
                <p className="text-xs text-gray-500">Shipment</p>
                <p className="font-semibold">#{selectedShipment.trackingNumber}</p>
                <p className="text-sm text-gray-600">{selectedShipment.destination}</p>
              </CardContent>
            </Card>

            {/* Photo upload */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Proof of Delivery Photo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handlePhotoCapture}
                />

                {proofImage ? (
                  <div className="space-y-3">
                    <img
                      src={proofImage}
                      alt="Proof of delivery"
                      className="w-full max-h-48 object-cover rounded-lg border"
                    />
                    <Button
                      variant="outline"
                      className="w-full min-h-[44px]"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Retake Photo
                    </Button>
                  </div>
                ) : (
                  <button
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center gap-3 text-gray-500 hover:border-blue-400 hover:bg-blue-50 transition-colors min-h-[140px]"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-10 w-10 text-gray-400" />
                    <span className="text-sm font-medium">Tap to take photo</span>
                    <span className="text-xs">Required proof of delivery</span>
                  </button>
                )}
              </CardContent>
            </Card>

            <Button
              className="w-full min-h-[52px] bg-green-600 hover:bg-green-700 text-base font-semibold"
              onClick={handleConfirmDelivery}
              disabled={deliveryProofMutation.isPending || !proofImage}
            >
              {deliveryProofMutation.isPending ? (
                <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-5 w-5 mr-2" />
              )}
              {deliveryProofMutation.isPending ? 'Submitting…' : 'Confirm Delivery'}
            </Button>

            {!proofImage && (
              <p className="text-center text-xs text-amber-600">
                <AlertCircle className="h-3.5 w-3.5 inline mr-1" />
                Photo is required before confirming delivery
              </p>
            )}
          </>
        )}

        {/* ─── SCREEN 4: DOCUMENTS ─── */}
        {screen === 'documents' && (
          <>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-700" />
              <h2 className="text-xl font-bold text-gray-900">Documents</h2>
            </div>

            {!selectedShipment ? (
              <Card>
                <CardContent className="py-10 text-center text-gray-500">
                  <FileText className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">Select a shipment from Home to view documents.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardContent className="pt-4">
                    <p className="text-xs text-gray-500 mb-1">Shipment</p>
                    <p className="font-semibold">#{selectedShipment.trackingNumber}</p>
                    <p className="text-sm text-gray-600">{selectedShipment.destination}</p>
                  </CardContent>
                </Card>

                {[
                  { label: 'Bill of Lading', desc: 'BOL — cargo receipt and contract' },
                  { label: 'Delivery Note', desc: 'Recipient acknowledgment form' },
                ].map((doc) => (
                  <Card key={doc.label}>
                    <CardContent className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 rounded-lg p-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{doc.label}</p>
                          <p className="text-xs text-gray-500">{doc.desc}</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-[40px]"
                        onClick={() =>
                          window.open(
                            `/api/documents/generate?shipmentId=${selectedShipment.id}&type=${encodeURIComponent(doc.label)}`,
                            '_blank'
                          )
                        }
                      >
                        <Download className="h-4 w-4 mr-1" />
                        PDF
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
          </>
        )}
      </main>

      {/* Bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 flex"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'route', label: 'Route', icon: Route },
            { id: 'confirm', label: 'Deliver', icon: CheckCircle },
            { id: 'documents', label: 'Docs', icon: FileText },
          ] as { id: Screen; label: string; icon: any }[]
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors min-h-[64px] ${
              screen === id ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-50'
            }`}
            onClick={() => setScreen(id)}
          >
            <Icon className={`h-5 w-5 ${screen === id ? 'text-blue-600' : 'text-gray-400'}`} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
