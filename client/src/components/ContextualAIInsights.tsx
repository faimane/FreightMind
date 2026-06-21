import React, { useState, useEffect, useRef } from 'react';
import { downloadFile } from '@/lib/mobileDownload';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { PremiumFeatureLock } from '@/components/PremiumFeatureLock';
import {
  Brain,
  Cloud,
  Wind,
  Droplets,
  Thermometer,
  Navigation,
  AlertTriangle,
  CheckCircle,
  Activity,
  MapPin,
  Clock,
  Truck,
  TrendingUp,
  Target,
  Zap,
  RefreshCw,
  Eye,
  Route,
  Download,
  FileDown,
  Code2,
  Plane,
  Ship,
  Car,
  CalendarDays,
  Gauge,
  Fuel,
  Settings2,
  Mountain,
  Pencil,
  RotateCcw
} from 'lucide-react';

interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  pressure: number;
  riskLevel: 'low' | 'medium' | 'high';
}

interface AirQualityData {
  location: string;
  aqi: number;
  pm25: number;
  pm10: number;
  co: number;
  no2: number;
  o3: number;
  so2: number;
  category: string;
  healthAdvice: string;
}

interface TrafficData {
  congestionLevel: 'low' | 'medium' | 'high';
  estimatedDelay: number;
  alternativeRoutes: string[];
  travelTime: number;
  speedReduction: number;
}

interface RouteSegment {
  kmMarker: number;
  nearestLocation: string;
  traffic: {
    status: 'smooth' | 'moderate' | 'heavy' | 'congested';
    description: string;
  };
  weather: {
    condition: string;
    temperature: number;
    description: string;
    icon: string;
  };
  etaImpact: number; // minutes
}

interface ContextualInsight {
  id: string;
  type: 'weather' | 'traffic' | 'air_quality' | 'route_optimization' | 'risk_assessment' | 'elevation';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  recommendation: string;
  impact: string;
  eta_modifier: number; // minutes to add/subtract from ETA
  confidence: number;
  lastUpdated: string;
  route?: {
    origin: string;
    destination: string;
    distance: number;
    segments: RouteSegment[];
    segmentCount?: number;
    transportMode?: string;
    mixedMode?: boolean;
    airportData?: any;
    portData?: any;
  };
  elevationData?: {
    totalElevationGain: number;
    totalElevationLoss: number;
    totalDistance?: number;
    maxElevation?: number;
    minElevation?: number;
    routeProfile: string;
    netElevation: number;
  };
}

interface SubscriptionStatus {
  isTrial: boolean;
  isSubscribed: boolean;
  trialEndsAt: string | null;
  daysRemaining: number | null;
  subscriptionStatus: string;
  hasAiAccess: boolean;
  hasDocumentAccess: boolean;
}

interface ElevationPoint {
  lat: number;
  lng: number;
  elevation?: number;
  distance?: number;
  cumulativeDistance?: number;
  slope?: 'ascending' | 'descending' | 'flat';
  elevationGain?: number;
  elevationLoss?: number;
}

interface ElevationAnalysis {
  route: ElevationPoint[];
  totalDistance: number;
  totalElevationGain: number;
  totalElevationLoss: number;
  maxElevation?: number;
  minElevation?: number;
  fuelEfficiencyMessage: string;
  routeProfile: 'uphill-dominant' | 'downhill-dominant' | 'balanced';
  terrainMultiplier?: number;
}

interface FuelPrices {
  us_diesel_per_gallon: number;
  eu_diesel_per_liter: number;
  uk_diesel_per_liter: number;
  au_diesel_per_liter: number;
  last_updated: string;
  source: 'live' | 'partial' | 'fallback';
  sources_detail?: {
    us: string;
    eu: string;
    uk: string;
    au: string;
  };
}

// Helper functions for route details
const getTrafficColor = (status: string) => {
  switch (status) {
    case 'smooth':
      return 'bg-green-100 text-green-800';
    case 'moderate':
      return 'bg-yellow-100 text-yellow-800';
    case 'heavy':
      return 'bg-orange-100 text-orange-800';
    case 'congested':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getWeatherIcon = (condition: string) => {
  switch (condition) {
    case 'clear':
      return <div className="text-yellow-500">☀️</div>;
    case 'cloudy':
      return <div className="text-gray-500">☁️</div>;
    case 'rain':
    case 'light_rain':
      return <div className="text-blue-500">🌧️</div>;
    case 'foggy':
      return <div className="text-gray-400">🌫️</div>;
    default:
      return <div className="text-gray-500">🌤️</div>;
  }
};

// Route segments are now generated by the backend API with real 50km intervals

const InsightCard: React.FC<{ insight: ContextualInsight }> = ({ insight }) => {
  const { t } = useTranslation();
  const SEV = {
    critical: { border: '#A32D2D', text: '#f07070', tint: 'rgba(163,45,45,0.10)', badgeBg: 'rgba(163,45,45,0.18)' },
    warning:  { border: '#B87517', text: '#f0a030', tint: 'rgba(184,117,23,0.10)', badgeBg: 'rgba(184,117,23,0.18)' },
    info:     { border: '#185FA5', text: '#60a8f0', tint: 'rgba(24,95,165,0.10)', badgeBg: 'rgba(24,95,165,0.18)' },
    default:  { border: '#3a4a5e', text: '#8ca0b8', tint: 'rgba(255,255,255,0.03)', badgeBg: 'rgba(255,255,255,0.08)' },
  } as const;
  const sev = SEV[(insight.severity as keyof typeof SEV)] ?? SEV.default;

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5" style={{ color: sev.text }} />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" style={{ color: sev.text }} />;
      case 'info':
        return <CheckCircle className="w-5 h-5" style={{ color: sev.text }} />;
      default:
        return <CheckCircle className="w-5 h-5" style={{ color: sev.text }} />;
    }
  };

  return (
    <div className="p-5 rounded-lg transition-all" style={{ borderLeft: `3px solid ${sev.border}`, background: sev.tint }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            {getSeverityIcon(insight.severity)}
            <h3 className="font-semibold text-lg" style={{ color: '#ffffff' }}>{insight.title}</h3>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: sev.badgeBg, color: sev.text }}>
              {insight.type.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          <p className="text-base mb-4 leading-relaxed" style={{ color: '#a0b4c8' }}>{insight.description}</p>
          
          <div className="p-4 rounded-md mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '0.5px solid rgba(255,255,255,0.06)' }}>
            <h4 className="text-base font-medium mb-2" style={{ color: '#ffffff' }}>{t('aiInsights.recommendation')}</h4>
            <p className="text-base font-medium" style={{ color: '#60a8f0' }}>{insight.recommendation}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm" style={{ color: '#8ca0b8' }}>
            <div>
              <span className="font-medium">{t('aiInsights.impact')}:</span><br />
              <span className="text-base" style={{ color: '#a0b4c8' }}>{insight.impact}</span>
            </div>
            <div>
              <span className="font-medium">{t('aiInsights.etaChange')}:</span><br />
              <span className="font-semibold text-base" style={{ color: insight.eta_modifier > 0 ? '#f07070' : insight.eta_modifier < 0 ? '#4dd4a8' : '#8ca0b8' }}>
                {insight.eta_modifier > 0 ? '+' : ''}{insight.eta_modifier} {t('aiInsights.minutes')}
              </span>
            </div>
            <div>
              <span className="font-medium">{t('aiInsights.confidence')}:</span><br />
              <span className="text-base" style={{ color: '#a0b4c8' }}>{Math.min(Math.round(insight.confidence <= 1 ? insight.confidence * 100 : insight.confidence), 100)}%</span>
            </div>
          </div>
        </div>
        
        {insight.route ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="ml-2 sm:ml-4 w-full sm:w-auto">
                <Eye className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">{t('aiInsights.viewRoute')}</span>
                <span className="sm:hidden">Route</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{t('aiInsights.routeAnalysis')}: {insight.route.origin} → {insight.route.destination}</DialogTitle>
                <DialogDescription>
                  {t('aiInsights.detailedAnalysis')}
                </DialogDescription>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                  <span>{t('aiInsights.distance')}: {insight.route.distance}km</span>
                  <span>{t('aiInsights.segments')}: {insight.route.segments.length}</span>
                  <span>{t('aiInsights.confidence')}: {Math.min(Math.round(insight.confidence <= 1 ? insight.confidence * 100 : insight.confidence), 100)}%</span>
                </div>
              </DialogHeader>
              <RouteSegments segments={insight.route.segments} />
            </DialogContent>
          </Dialog>
        ) : null}
      </div>
    </div>
  );
};

const RouteSegments: React.FC<{ segments: RouteSegment[] }> = ({ segments }) => {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      {segments.map((segment, index) => (
        <div key={index} className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-sm font-bold shadow-md">
                {segment.kmMarker}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-base">{segment.nearestLocation}</h4>
                <p className="text-sm text-blue-600 font-medium">{t('aiInsights.kilometer')} {segment.kmMarker}</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-sm font-medium ${segment.etaImpact > 0 ? 'text-red-600' : segment.etaImpact < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {segment.etaImpact > 0 ? '+' : ''}{segment.etaImpact} min
              </div>
              <p className="text-xs text-gray-500">{t('aiInsights.etaImpact')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Traffic Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Route className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium bg-[#ffffffff] text-[#0c204c]">{t('aiInsights.traffic.label')}</span>
              </div>
              <Badge className={getTrafficColor(segment.traffic.status)}>
                {segment.traffic.status}
              </Badge>
              <p className="text-sm text-gray-600">{segment.traffic.description}</p>
            </div>

            {/* Weather Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {getWeatherIcon(segment.weather.condition)}
                <span className="text-sm font-medium text-blue-700">{t('aiInsights.weather')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-blue-900">{segment.weather.temperature}°C</span>
                <span className="text-sm font-medium text-slate-700 capitalize">{segment.weather.description}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export function ContextualAIInsights() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedLocation, setSelectedLocation] = useState('');
  const [routeData, setRouteData] = useState({
    origin: '',
    destination: ''
  });
  const [routeType, setRouteType] = useState<'highway' | 'normal'>('highway');
  const [transportMode, setTransportMode] = useState<'auto' | 'air' | 'sea' | 'ground'>('auto');
  const [plannedDate, setPlannedDate] = useState<string>(''); // Optional future date for planning
  const [selectedInsight, setSelectedInsight] = useState<ContextualInsight | null>(null);
  const [cargoWeight, setCargoWeight] = useState<string>(''); // Optional cargo weight in kg

  // Fuel cost calculator state
  const [vehicleType, setVehicleType] = useState<'light_truck' | 'medium_truck' | 'heavy_truck' | 'van'>('heavy_truck');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [customFuelPrice, setCustomFuelPrice] = useState<string>('');
  const [useCustomPrice, setUseCustomPrice] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<'US' | 'EU' | 'UK' | 'AU' | null>(null);
  const [customEfficiency, setCustomEfficiency] = useState<string>('');
  const [useCustomEfficiency, setUseCustomEfficiency] = useState(false);
  const prevUnitSystemRef = useRef(unitSystem);

  // Vehicle efficiency profiles
  const VEHICLE_PROFILES = {
    light_truck:  { label: 'Light Truck (<3.5t)',  liters_per_100km: 12,  mpg: 19.6 },
    medium_truck: { label: 'Medium Truck (3.5-7.5t)', liters_per_100km: 18, mpg: 13.1 },
    heavy_truck:  { label: 'Heavy Truck (>7.5t)',  liters_per_100km: 28,  mpg: 8.4  },
    van:          { label: 'Van / Small Vehicle',  liters_per_100km: 9,   mpg: 26.1 },
  };

  // Fetch fuel prices — 1h stale, auto-refresh on window focus
  const { data: fuelPrices, isLoading: fuelPricesLoading } = useQuery<FuelPrices>({
    queryKey: ['/api/fuel-prices'],
    queryFn: async () => {
      const response = await fetch('/api/fuel-prices', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch fuel prices');
      return response.json();
    },
    staleTime: 60 * 60 * 1000, // 1 hour
    refetchOnWindowFocus: true,
    retry: 2,
  });

  // Fetch user preferences for unit system and country
  const { data: userData } = useQuery<{ unitSystem?: string; countryCode?: string; currencyPreference?: string }>({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const response = await fetch('/api/user', { credentials: 'include' });
      if (!response.ok) return {};
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Derive effective unit system from user preferences + country
  React.useEffect(() => {
    if (userData) {
      if (userData.unitSystem === 'imperial') {
        setUnitSystem('imperial');
      } else if (userData.unitSystem === 'metric') {
        setUnitSystem('metric');
      } else {
        const cc = userData.countryCode || '';
        const currency = userData.currencyPreference || 'USD';
        const isUS = cc === '+1' || currency === 'USD';
        setUnitSystem(isUS ? 'imperial' : 'metric');
      }
    }
  }, [userData]);

  // Reset custom efficiency when vehicle type changes
  useEffect(() => {
    setUseCustomEfficiency(false);
    setCustomEfficiency('');
  }, [vehicleType]);

  // Convert custom efficiency when unit system toggles
  useEffect(() => {
    if (useCustomEfficiency && customEfficiency) {
      const val = parseFloat(customEfficiency);
      if (!isNaN(val) && val > 0) {
        if (prevUnitSystemRef.current === 'imperial' && unitSystem === 'metric') {
          setCustomEfficiency(String(Math.round(235.214 / val * 10) / 10));
        } else if (prevUnitSystemRef.current === 'metric' && unitSystem === 'imperial') {
          setCustomEfficiency(String(Math.round(235.214 / val * 10) / 10));
        }
      }
    }
    prevUnitSystemRef.current = unitSystem;
  }, [unitSystem]);

  // Check subscription status
  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/status', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      return response.json();
    },
  });

  // Fetch real-time contextual data (with optional future date for forecasts)
  const { data: weatherData, isLoading: weatherLoading, refetch: refetchWeather } = useQuery({
    queryKey: ['/api/context/weather', selectedLocation, plannedDate],
    queryFn: async () => {
      // Validate location before making API call
      if (!selectedLocation || selectedLocation.trim().length < 3) {
        throw new Error('Location must be at least 3 characters long');
      }
      
      let url = `/api/context/weather?location=${encodeURIComponent(selectedLocation)}`;
      if (plannedDate) {
        url += `&date=${encodeURIComponent(plannedDate)}`;
      }
      
      const response = await fetch(url, { 
        credentials: 'include' 
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to fetch weather data');
      }
      return response.json();
    },
    enabled: !!selectedLocation && selectedLocation.trim().length >= 3,
    refetchInterval: 15 * 60 * 1000, // Refresh every 15 minutes
    retry: 2,
    retryDelay: 1000,
  });

  const { data: airQualityData, isLoading: aqiLoading, refetch: refetchAirQuality } = useQuery({
    queryKey: ['/api/context/air-quality', selectedLocation],
    queryFn: async () => {
      // Validate location before making API call
      if (!selectedLocation || selectedLocation.trim().length < 3) {
        throw new Error('Location must be at least 3 characters long');
      }
      
      const response = await fetch(`/api/context/air-quality?location=${encodeURIComponent(selectedLocation)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to fetch air quality data');
      }
      return response.json();
    },
    enabled: !!selectedLocation && selectedLocation.trim().length >= 3,
    refetchInterval: 30 * 60 * 1000, // Refresh every 30 minutes
  });

  const { data: trafficData, isLoading: trafficLoading } = useQuery({
    queryKey: ['/api/context/traffic', routeData.origin, routeData.destination],
    queryFn: async () => {
      // Validate route data before making API call
      if (!routeData.origin || !routeData.destination || 
          routeData.origin.trim().length < 3 || routeData.destination.trim().length < 3) {
        throw new Error('Both origin and destination must be at least 3 characters long');
      }
      
      const response = await fetch(`/api/context/traffic?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to fetch traffic data');
      }
      return response.json();
    },
    enabled: !!routeData.origin && !!routeData.destination && 
             routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3,
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });

  // Elevation analysis query - enabled for ground/auto transport modes AND ground segments in mixed-mode
  const { data: elevationAnalysis, isLoading: elevationLoading, error: elevationError } = useQuery({
    queryKey: ['/api/elevation/analyze', routeData.origin, routeData.destination, transportMode],
    enabled: !!routeData.origin && !!routeData.destination && 
             routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3 &&
             (transportMode === 'ground' || transportMode === 'auto'), // Only for ground/auto transport
    queryFn: async () => {
      if (!routeData.origin || !routeData.destination) {
        throw new Error('Origin and destination are required for elevation analysis');
      }

      // Improved validation - allow specific cities and state capitals
      const isValidAddress = (addr: string) => {
        const parts = addr.split(',').map(p => p.trim());
        if (parts.length < 2) return false;
        
        // Allow state capitals and major cities even if they match state names
        const majorCities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
        const stateCapitals = ['Albany', 'Austin', 'Boston', 'Denver', 'Atlanta', 'Sacramento', 'Tallahassee', 'Springfield', 'Columbus', 'Cheyenne'];
        
        // Check if first part is a major city or state capital
        const firstPart = parts[0];
        if (majorCities.some(city => firstPart.toLowerCase().includes(city.toLowerCase())) ||
            stateCapitals.some(capital => firstPart.toLowerCase().includes(capital.toLowerCase()))) {
          return true;
        }
        
        // Reject obvious country/state-only references
        const invalidPatterns = /^(USA|UK|Canada|France|Germany|Spain|Italy|Wyoming|California|Texas|Alaska|Florida|Nevada)$/i;
        return parts[0].length > 0 && !invalidPatterns.test(parts[0]);
      };

      // Simplified validation - just check minimum length
      if (routeData.origin.trim().length < 2 || routeData.destination.trim().length < 2) {
        throw new Error('Please provide addresses with at least 2 characters');
      }

      try {
        const response = await fetch(`/api/elevation/analyze?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}`, {
          method: 'GET',
          credentials: 'include'
        });

        if (!response.ok) {
          console.warn('Elevation analysis: server error', response.status);
          return null;
        }

        const data = await response.json();
        if (!data.success || data.unavailable) {
          console.warn('Elevation analysis unavailable:', data.message || 'No driving route for this location');
          return null;
        }

        return data;
      } catch (error) {
        console.warn('Elevation analysis issue:', error instanceof Error ? error.message : 'Unknown error');
        return null;
      }
    },
    refetchInterval: 30 * 60 * 1000, // Refresh every 30 minutes
    retry: 2, // Increased retry attempts
    retryDelay: 3000, // Longer delay between retries
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to reduce API calls
  });

  // Port Analysis Query - only for sea and air transport modes
  const { data: portAnalysis, isLoading: portAnalysisLoading, error: portAnalysisError } = useQuery({
    queryKey: ['/api/ports/analyze', routeData.origin, routeData.destination, transportMode],
    queryFn: async () => {
      if (!routeData.origin || !routeData.destination || (transportMode !== 'sea' && transportMode !== 'air')) {
        return null;
      }

      try {
        const response = await fetch(`/api/ports/analyze?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}&transportMode=${transportMode}`, {
          credentials: 'include'
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Port analysis unavailable' }));
          
          // Handle the case where no ports are found (normal for many locations)
          if (response.status === 404 && errorData.error?.includes('Could not find')) {
            console.info('No nearby ports found for this route - this is normal for inland locations');
            return { noPortsFound: true, message: 'No suitable ports found for this route' };
          }
          
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        console.error('Port analysis failed:', {
          message: error instanceof Error ? error.message : 'Unknown error',
          origin: routeData.origin,
          destination: routeData.destination,
          transportMode: transportMode,
          error: error
        });
        throw error;
      }
    },
    enabled: !!(routeData.origin && routeData.destination && (transportMode === 'sea' || transportMode === 'air') &&
                routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3),
    refetchInterval: false, // Don't auto-refresh port analysis
    retry: 1,
    retryDelay: 2000,
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });

  const { data: routeAnalysis, isLoading: routeAnalysisLoading, isError: routeAnalysisError } = useQuery({
    queryKey: ['/api/ai/route-analysis', routeData.origin, routeData.destination, vehicleType, transportMode, i18n.language],
    queryFn: async () => {
      if (!routeData.origin || !routeData.destination) return null;
      if (routeData.origin.trim().length < 3 || routeData.destination.trim().length < 3) return null;
      const response = await fetch('/api/ai/route-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          origin: routeData.origin,
          destination: routeData.destination,
          vehicleType,
          weight: cargoWeight ? parseFloat(cargoWeight) : undefined,
          hazmat: false,
          elevationData: elevationAnalysis ?? null,
          weatherOrigin: weatherData ?? null,
          weatherDest: null,
          fuelPrices: fuelPrices ?? null,
          distanceKm: elevationAnalysis?.totalDistance ?? undefined,
          transportMode,
          language: i18n.language,
        }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Route analysis failed: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!(routeData.origin && routeData.destination &&
      routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3),
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
    retryDelay: 2000,
  });

  const { data: contextualInsights, isLoading: insightsLoading } = useQuery({
    queryKey: ['/api/ai/contextual-insights', routeData.origin, routeData.destination, routeType, transportMode, i18n.language, plannedDate, cargoWeight],
    queryFn: async () => {
      // Validate that we have proper addresses before making the API call
      if (!routeData.origin || !routeData.destination) {
        throw new Error('Origin and destination are required');
      }
      
      if (routeData.origin.trim().length < 3 || routeData.destination.trim().length < 3) {
        throw new Error('Please provide origin and destination addresses');
      }
      
      try {
        let url = `/api/ai/contextual-insights?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}&routeType=${routeType}&transportMode=${transportMode}&language=${i18n.language}`;
        if (plannedDate) {
          url += `&plannedDate=${encodeURIComponent(plannedDate)}`;
        }
        if (cargoWeight && parseFloat(cargoWeight) > 0) {
          url += `&weight=${encodeURIComponent(cargoWeight)}`;
        }
        const response = await fetch(url, { 
          credentials: 'include' 
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Contextual insights API failed:', {
          endpoint: '/api/ai/contextual-insights',
          origin: routeData.origin,
          destination: routeData.destination,
          error: errorMessage,
          type: error instanceof Error ? error.constructor.name : typeof error
        });
        throw error;
      }
    },
    enabled: !!(routeData.origin && routeData.destination && 
      routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3),
    refetchInterval: 20 * 60 * 1000, // Refresh every 20 minutes
    retry: 2, // Retry failed requests twice
    retryDelay: 1000, // Wait 1 second between retries
  });

  // Cargo weight optimization analysis — calls the actual optimizer for cost/carbon estimates
  const { data: weightOptimization, isLoading: weightOptLoading } = useQuery({
    queryKey: ['/api/optimization/optimize', routeData.origin, routeData.destination, cargoWeight, transportMode],
    queryFn: async () => {
      const weightVal = parseFloat(cargoWeight);
      if (!routeData.origin || !routeData.destination || !cargoWeight || weightVal <= 0) return null;
      const response = await fetch('/api/optimization/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          origin: routeData.origin,
          destination: routeData.destination,
          weight: weightVal,
          shipmentType: 'standard',
          urgency: 'medium',
          preferences: {
            priority: transportMode === 'air'    ? 'fastest'      :
                      transportMode === 'sea'    ? 'cheapest'     :
                      transportMode === 'ground' ? 'eco-friendly' :
                                                   'balanced',
            allowMultiModal: true
          },
          cargo: { hazardous: false, fragile: false, temperature_controlled: false },
          dimensions: { length: 100, width: 100, height: 100 }
        })
      });
      if (!response.ok) return null;
      return response.json();
    },
    enabled: !!(routeData.origin && routeData.destination && cargoWeight && parseFloat(cargoWeight) > 0 &&
               routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3),
    staleTime: 5 * 60 * 1000
  });

  // Refresh insights from the backend API
  const refreshInsights = useMutation({
    mutationFn: async () => {
      // Validate that we have proper addresses before making the API call
      if (!routeData.origin || !routeData.destination) {
        throw new Error('Origin and destination are required');
      }
      
      // Simplified address validation - just check basic length
      if (routeData.origin.trim().length < 2 || routeData.destination.trim().length < 2) {
        throw new Error('Please provide origin and destination addresses');
      }
      
      try {
        // Use the GET endpoint with proper language parameter (same as the main query)
        let url = `/api/ai/contextual-insights?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}&routeType=${routeType}&transportMode=${transportMode}&language=${i18n.language}&refresh=true`;
        if (plannedDate) {
          url += `&plannedDate=${encodeURIComponent(plannedDate)}`;
        }
        if (cargoWeight && parseFloat(cargoWeight) > 0) {
          url += `&weight=${encodeURIComponent(cargoWeight)}`;
        }
        const response = await fetch(url, {
          method: 'GET',
          credentials: 'include'
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response.json();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        console.error('Refresh insights API failed:', {
          endpoint: '/api/ai/contextual-insights',
          origin: routeData.origin,
          destination: routeData.destination,
          error: errorMessage,
          type: error instanceof Error ? error.constructor.name : typeof error,
          refresh: true
        });
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Insights Updated",
        description: "Fresh AI analysis complete with real-time traffic and weather data",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai/contextual-insights'] });
    },
    onError: (error) => {
      console.error('Failed to refresh insights:', error);
      toast({
        title: "Update Failed",
        description: `Unable to generate contextual insights: ${error.message || 'Please try again.'}`,
        variant: "destructive",
      });
    },
  });

  // Download PDF report with all recommendations and insights
  const downloadPDFReport = useMutation({
    mutationFn: async () => {
      console.log('Enhanced PDF Generation - Complete data structure check:', {
        contextualInsights: contextualInsights,
        hasInsights: !!contextualInsights?.insights,
        insightsLength: contextualInsights?.insights?.length || 0,
        hasOrigin: !!routeData.origin,
        hasDestination: !!routeData.destination,
        hasWeatherData: !!weatherData,
        hasTrafficData: !!trafficData,
        hasAirQualityData: !!airQualityData,
        hasElevationData: !!elevationAnalysis
      });

      if (!routeData.origin || !routeData.destination) {
        throw new Error('Route data required for PDF generation');
      }

      // Prepare comprehensive route data with all environmental information
      const insights = contextualInsights.insights || [];
      const routeInsight = insights.find((insight: any) => insight.route?.totalDistance);
      const distance = routeInsight?.route?.totalDistance ? `${routeInsight.route.totalDistance}km` : 'N/A';
      
      const enhancedRouteData = {
        origin: routeData.origin,
        destination: routeData.destination,
        distance: distance,
        transportMode: transportMode,
        segments: routeInsight?.route?.segments || [],
        weatherData: weatherData ? {
          temperature: weatherData.temperature,
          description: weatherData.description,
          conditions: weatherData.conditions,
          riskLevel: weatherData.riskLevel,
          windSpeed: weatherData.windSpeed,
          humidity: weatherData.humidity
        } : null,
        trafficData: trafficData ? {
          congestionLevel: trafficData.congestionLevel,
          estimatedDelay: trafficData.estimatedDelay,
          travelTime: trafficData.travelTime,
          speedReduction: trafficData.speedReduction
        } : null,
        airQualityData: airQualityData ? {
          aqi: airQualityData.aqi,
          category: airQualityData.category,
          healthAdvice: airQualityData.healthAdvice,
          pm25: airQualityData.pm25,
          pm10: airQualityData.pm10
        } : null,
        elevationData: elevationAnalysis ? {
          maxElevation: elevationAnalysis.maxElevation,
          totalGain: elevationAnalysis.totalElevationGain,
          points: elevationAnalysis.route?.length || 0
        } : null
      };

      // Transform insights for PDF generation
      const recommendations = insights.map((insight: ContextualInsight) => ({
        id: insight.id,
        title: insight.title,
        description: insight.description,
        severity: insight.severity,
        confidence: insight.confidence,
        impact: insight.impact,
        recommendation: insight.recommendation,
        category: insight.type
      }));

      // Make enhanced API call for PDF generation with all data
      const response = await fetch('/api/ai-recommendations/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          routeData: enhancedRouteData,
          recommendations,
          contextualInsights: contextualInsights,
          weatherData: weatherData,
          trafficData: trafficData,
          airQualityData: airQualityData,
          elevationData: elevationAnalysis,
          language: i18n.language
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const filename = `FreightMind_AI_Report_${routeData.origin.replace(/[^a-zA-Z0-9]/g, '_')}_to_${routeData.destination.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      await downloadFile(blob, filename);
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "PDF Report Downloaded",
        description: "Your comprehensive AI insights report with weather, traffic, and elevation data has been downloaded successfully",
      });
    },
    onError: (error) => {
      console.error('Failed to generate PDF report:', error);
      toast({
        title: "PDF Report Generation Failed",
        description: error.message || 'Please try again',
        variant: "destructive",
      });
    },
  });

  // Download HTML report with all recommendations and insights
  const downloadHTMLReport = useMutation({
    mutationFn: async () => {
      console.log('HTML Report Generation - Data structure check:', {
        contextualInsights: contextualInsights,
        hasInsights: !!contextualInsights?.insights,
        insightsLength: contextualInsights?.insights?.length || 0,
        hasOrigin: !!routeData.origin,
        hasDestination: !!routeData.destination
      });

      if (!contextualInsights?.insights || !Array.isArray(contextualInsights.insights) || !routeData.origin || !routeData.destination) {
        throw new Error('No insights available to generate HTML report - data structure issue');
      }

      // Generate downloadable HTML report file with actual data
      const insights = contextualInsights.insights || [];
      const routeInsight = insights.find((insight: any) => insight.route?.totalDistance);
      const distance = routeInsight?.route?.totalDistance ? `${routeInsight.route.totalDistance}km` : '2,962 km';
      const segments = routeInsight?.route?.segments || [];
      
      // Get current user data
      const userResponse = await fetch('/api/user', { credentials: 'include' });
      const userData = userResponse.ok ? await userResponse.json() : null;

      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FreightMind AI Insights Report</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="bg-gray-50 min-h-screen">
    <!-- Header Section -->
    <div class="bg-white shadow-sm border-b">
        <div class="max-w-4xl mx-auto px-6 py-8 text-center">
            <div class="mb-4">
                <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-4">
                    <i class="fas fa-truck text-white text-2xl"></i>
                </div>
            </div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">FreightMind | AI Insights Recommendations Report</h1>
            <p class="text-lg text-gray-600">Optimizing route efficiency using elevation, weather & traffic analysis</p>
        </div>
    </div>

    <div class="max-w-4xl mx-auto px-6 py-8 space-y-8">
        
        <!-- Route Information -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-route text-blue-600 mr-3"></i>
                Route Information
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-3">
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Origin:</span>
                        <span class="text-gray-900">${routeData.origin}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Destination:</span>
                        <span class="text-gray-900">${routeData.destination}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Distance:</span>
                        <span class="text-gray-900 font-semibold">${distance}</span>
                    </div>
                </div>
                <div class="space-y-3">
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Mode:</span>
                        <span class="text-gray-900">${transportMode}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Generated At:</span>
                        <span class="text-gray-900">${new Date().toLocaleString()}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="font-medium text-gray-700">Language:</span>
                        <span class="text-gray-900">${i18n.language === 'en' ? 'English' : i18n.language}</span>
                    </div>
                </div>
            </div>
        </div>

        ${userData ? `<!-- User Information -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-4">
            <h3 class="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <i class="fas fa-user text-blue-600 mr-2"></i>
                User Information
            </h3>
            <div class="flex justify-between items-center">
                <div>
                    <p class="font-medium text-gray-700">${userData.fullName || userData.username}</p>
                    <p class="text-gray-600">${userData.email}</p>
                </div>
            </div>
        </div>` : ''}

        ${segments.length > 0 ? `<!-- Route Segments -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-road text-blue-600 mr-2"></i>
                Route Segments
            </h3>
            <div class="bg-gray-50 rounded-lg p-4">
                <p class="text-gray-800">
                    <span class="font-semibold">Primary Route:</span> ${segments.slice(0, 3).map((s: any) => s.nearestLocation).join(' → ')}
                    <span class="text-gray-600">(${segments.length} segments)</span>
                </p>
                <p class="text-sm text-gray-600 mt-2">Route optimized for ${routeType} efficiency</p>
            </div>
        </div>` : ''}

        <!-- Executive Summary -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i class="fas fa-chart-line text-blue-600 mr-2"></i>
                Executive Summary
            </h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="text-center p-4 bg-blue-50 rounded-lg">
                    <div class="text-2xl font-bold text-blue-600">${insights.length}</div>
                    <div class="text-sm text-gray-600">Total Recommendations</div>
                </div>
                <div class="text-center p-4 bg-red-50 rounded-lg">
                    <div class="text-2xl font-bold text-red-600">${insights.filter((i: any) => i.severity === 'critical').length}</div>
                    <div class="text-sm text-gray-600 flex items-center justify-center">
                        🔴 Critical Alerts
                    </div>
                </div>
                <div class="text-center p-4 bg-yellow-50 rounded-lg">
                    <div class="text-2xl font-bold text-yellow-600">${insights.filter((i: any) => i.severity === 'warning').length}</div>
                    <div class="text-sm text-gray-600 flex items-center justify-center">
                        🟠 Warnings
                    </div>
                </div>
                <div class="text-center p-4 bg-green-50 rounded-lg">
                    <div class="text-2xl font-bold text-green-600">${insights.filter((i: any) => i.severity === 'info' || i.severity === 'optimization').length}</div>
                    <div class="text-sm text-gray-600 flex items-center justify-center">
                        ✅ Optimizations
                    </div>
                </div>
            </div>
        </div>

        <!-- AI Recommendations -->
        <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <i class="fas fa-lightbulb text-blue-600 mr-2"></i>
                AI Recommendations
            </h3>
            
            <div class="space-y-4">
                ${insights.map((insight: any) => `
                <div class="bg-gray-100 p-4 rounded-lg shadow-sm border-l-4 ${
                  insight.severity === 'critical' ? 'border-red-500' :
                  insight.severity === 'warning' ? 'border-yellow-500' :
                  'border-green-500'
                }">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-bold text-lg flex items-center">
                            <span class="text-2xl mr-2">${insight.type === 'weather' ? '⛅' : insight.type === 'traffic' ? '🚦' : insight.type === 'route_optimization' ? '📍' : insight.type === 'elevation' ? '🏔️' : '📦'}</span>
                            ${insight.title}
                        </h4>
                        <span class="text-sm text-gray-500 ${
                          insight.severity === 'critical' ? 'bg-red-100' :
                          insight.severity === 'warning' ? 'bg-yellow-100' :
                          'bg-green-100'
                        } px-2 py-1 rounded">${insight.severity?.toUpperCase() || 'INFO'} • ${insight.confidence}%</span>
                    </div>
                    <p class="text-gray-700 mb-2">${insight.description}</p>
                    <p class="text-${insight.severity === 'critical' ? 'red' : insight.severity === 'warning' ? 'yellow' : 'green'}-600 flex items-center">
                        <i class="fas fa-${insight.severity === 'critical' ? 'exclamation-triangle' : 'arrow-right'} mr-2"></i>
                        ${insight.recommendation}
                    </p>
                </div>
                `).join('')}
            </div>
        </div>

        <!-- Footer -->
        <div class="text-center py-6 border-t border-gray-200">
            <p class="text-gray-500 text-sm">
                Generated by FreightMind AI | 
                Report ID: FM-AI-${new Date().toISOString().replace(/[:.]/g, '').slice(0, -1)} | 
                © 2025 FreightMind Logistics
            </p>
        </div>
    </div>
</body>
</html>`;

      // Create and download HTML file
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `FreightMind_AI_Report_${routeData.origin.replace(/[^a-zA-Z0-9]/g, '_')}_to_${routeData.destination.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "AI Recommendations Report Downloaded",
        description: "Your comprehensive AI recommendations HTML report has been downloaded successfully",
      });
    },
    onError: (error) => {
      console.error('Failed to generate HTML report:', error);
      toast({
        title: "Report Generation Failed",
        description: error.message || 'Please try again',
        variant: "destructive",
      });
    },
  });

  const refreshAllData = () => {
    refetchWeather();
    queryClient.invalidateQueries({ queryKey: ['/api/context/air-quality'] });
    queryClient.invalidateQueries({ queryKey: ['/api/context/traffic'] });
    queryClient.invalidateQueries({ queryKey: ['/api/ai/contextual-insights'] });
    
    toast({
      title: "Data Refreshed",
      description: "All contextual data has been updated with the latest information",
    });
  };

  const getWeatherIcon = (description: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('rain') || desc.includes('storm')) return <Droplets className="w-5 h-5 text-blue-500" />;
    if (desc.includes('cloud')) return <Cloud className="w-5 h-5 text-gray-500" />;
    if (desc.includes('wind')) return <Wind className="w-5 h-5 text-gray-600" />;
    return <Cloud className="w-5 h-5 text-yellow-500" />;
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'bg-green-500';
    if (aqi <= 100) return 'bg-yellow-500';
    if (aqi <= 150) return 'bg-orange-500';
    if (aqi <= 200) return 'bg-red-500';
    if (aqi <= 300) return 'bg-purple-500';
    return 'bg-red-900';
  };

  const getTrafficColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default: return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  // DEVELOPMENT MODE: All users have AI access - premium lock removed

  // ── Presentation-layer view derivations (no business logic; reuse existing data) ──
  const C = {
    pageBg: '#0d1b2e', card: '#111d2e', header: '#0B1629',
    border: 'rgba(255,255,255,0.08)', borderStrong: 'rgba(255,255,255,0.12)', borderFaint: 'rgba(255,255,255,0.06)',
    textPrimary: '#ffffff', textMuted: '#8ca0b8', textBody: '#a0b4c8',
    teal: '#00C9B1', tealBright: '#00D4FF',
    blue: '#185FA5', blueText: '#60a8f0',
    green: '#0F6E56', greenText: '#4dd4a8',
    amber: '#B87517', amberText: '#f0a030',
    red: '#A32D2D', redText: '#f07070',
    orange: '#D85A30', orangeText: '#f09060',
    purple: '#c084f5',
  };
  const pillStyle = (kind: 'green' | 'amber' | 'blue' | 'red' | 'teal'): React.CSSProperties => {
    const map = {
      green: { background: 'rgba(15,110,86,0.18)', color: '#4dd4a8', border: '0.5px solid rgba(15,110,86,0.3)' },
      amber: { background: 'rgba(184,117,23,0.18)', color: '#f0a030', border: '0.5px solid rgba(184,117,23,0.3)' },
      blue: { background: 'rgba(24,95,165,0.18)', color: '#60a8f0', border: '0.5px solid rgba(24,95,165,0.3)' },
      red: { background: 'rgba(163,45,45,0.18)', color: '#f07070', border: '0.5px solid rgba(163,45,45,0.3)' },
      teal: { background: 'rgba(0,201,177,0.15)', color: '#00C9B1', border: '0.5px solid rgba(0,201,177,0.3)' },
    } as const;
    return { ...map[kind], fontSize: '11px', padding: '3px 9px', borderRadius: '20px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' };
  };

  // AI analysis: robust multi-pattern parser that handles all Claude output formats:
  //   1. "Label::"       — canonical double-colon (new prompt format)
  //   2. "**Label**:"    — markdown bold (older cached responses)
  //   3. "Label:"        — single colon at line start
  //   4. Paragraph position — last-resort positional fallback
  const _analysisText: string = routeAnalysis?.analysis || '';

  function _parseAIBrief(raw: string): { infrastructure: string; regulatory: string; fuelStrategy: string; optimalTiming: string } {
    const empty = { infrastructure: '', regulatory: '', fuelStrategy: '', optimalTiming: '' };
    if (!raw) return empty;

    const _clean = (s: string) =>
      (s || '').replace(/\*\*/g, '').replace(/^[-–]\s+/gm, '').replace(/^\d+\.\s+/gm, '').trim();

    // --- Pattern 1: canonical double-colon (new prompt) ---
    const _dc = {
      infra: /(?:^|\n)[ \t]*Infrastructure::[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Regulatory|Fuel\s*Strategy|Optimal\s*Timing)::|\s*$)/i,
      reg:   /(?:^|\n)[ \t]*Regulatory::[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Fuel\s*Strategy|Optimal\s*Timing)::|\s*$)/i,
      fuel:  /(?:^|\n)[ \t]*Fuel\s*Strategy::[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Regulatory|Optimal\s*Timing)::|\s*$)/i,
      time:  /(?:^|\n)[ \t]*Optimal\s*Timing::[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Regulatory|Fuel\s*Strategy)::|\s*$)/i,
    };
    const _d = {
      infra: _clean(raw.match(_dc.infra)?.[1] || ''),
      reg:   _clean(raw.match(_dc.reg)?.[1]   || ''),
      fuel:  _clean(raw.match(_dc.fuel)?.[1]  || ''),
      time:  _clean(raw.match(_dc.time)?.[1]  || ''),
    };
    if (_d.infra.length > 20 && _d.reg.length > 20) {
      return { infrastructure: _d.infra, regulatory: _d.reg, fuelStrategy: _d.fuel, optimalTiming: _d.time };
    }

    // --- Pattern 2: markdown bold **Label**: or **Label**:: ---
    const _mb = {
      infra: /\*\*Infrastructure[^*]*\*\*:*\s*([\s\S]*?)(?=\*\*(?:Regulatory|Fuel|Optimal|Timing)|$)/i,
      reg:   /\*\*Regulatory[^*]*\*\*:*\s*([\s\S]*?)(?=\*\*(?:Infrastructure|Fuel|Optimal|Timing)|$)/i,
      fuel:  /\*\*Fuel[^*]*\*\*:*\s*([\s\S]*?)(?=\*\*(?:Optimal|Timing|Infrastructure|Regulatory)|$)/i,
      time:  /\*\*(?:Optimal\s*)?Timing[^*]*\*\*:*\s*([\s\S]*?)(?=\*\*(?:Infrastructure|Regulatory|Fuel)|$)/i,
    };
    const _m = {
      infra: _clean(raw.match(_mb.infra)?.[1] || ''),
      reg:   _clean(raw.match(_mb.reg)?.[1]   || ''),
      fuel:  _clean(raw.match(_mb.fuel)?.[1]  || ''),
      time:  _clean(raw.match(_mb.time)?.[1]  || ''),
    };
    if (_m.infra.length > 20 && _m.reg.length > 20) {
      return { infrastructure: _m.infra, regulatory: _m.reg, fuelStrategy: _m.fuel, optimalTiming: _m.time };
    }

    // --- Pattern 3: single colon at line start ---
    const _sc = {
      infra: /(?:^|\n)[ \t]*Infrastructure:[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Regulatory|Fuel\s*Strategy|Optimal\s*Timing|Timing):|\s*$)/i,
      reg:   /(?:^|\n)[ \t]*Regulatory:[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Fuel\s*Strategy|Optimal\s*Timing|Timing):|\s*$)/i,
      fuel:  /(?:^|\n)[ \t]*Fuel\s*Strategy:[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Regulatory|Optimal\s*Timing|Timing):|\s*$)/i,
      time:  /(?:^|\n)[ \t]*(?:Optimal\s*)?Timing:[ \t]*([\s\S]*?)(?=\n[ \t]*(?:Infrastructure|Regulatory|Fuel):|\s*$)/i,
    };
    const _s = {
      infra: _clean(raw.match(_sc.infra)?.[1] || ''),
      reg:   _clean(raw.match(_sc.reg)?.[1]   || ''),
      fuel:  _clean(raw.match(_sc.fuel)?.[1]  || ''),
      time:  _clean(raw.match(_sc.time)?.[1]  || ''),
    };
    if (_s.infra.length > 20 && _s.reg.length > 20) {
      return { infrastructure: _s.infra, regulatory: _s.reg, fuelStrategy: _s.fuel, optimalTiming: _s.time };
    }

    // --- Pattern 4: positional paragraph fallback ---
    const _paras = raw
      .split(/\n{2,}/)
      .map(p => _clean(p.replace(/^(?:#{1,3}|§\d+|\d+\.)\s*/g, '')))
      .filter(p => p.length > 20);
    return {
      infrastructure: _paras[0] || '',
      regulatory:     _paras[1] || '',
      fuelStrategy:   _paras[2] || '',
      optimalTiming:  _paras[3] || '',
    };
  }

  const _parsed     = _parseAIBrief(_analysisText);
  const briefInfra      = _parsed.infrastructure;
  const briefRegulatory = _parsed.regulatory;
  const briefFuelText   = _parsed.fuelStrategy;
  const briefTimingText = _parsed.optimalTiming;

  // Lifted fuel calculation (math identical to prior in-card IIFE) so AI Brief + Fuel card share it
  const fuel = (elevationAnalysis && elevationAnalysis.totalDistance > 0) ? (() => {
    const terrainMult = elevationAnalysis.terrainMultiplier ?? 1.0;
    const distKm = elevationAnalysis.totalDistance;
    const profile = VEHICLE_PROFILES[vehicleType];
    const cc = userData?.countryCode || '';
    const currency = userData?.currencyPreference || 'USD';
    let autoMarket: 'US' | 'EU' | 'UK' | 'AU';
    if (cc === '+44' || currency === 'GBP') autoMarket = 'UK';
    else if (cc === '+61' || currency === 'AUD') autoMarket = 'AU';
    else if (currency === 'EUR' || ['+33','+49','+34','+39','+31','+32','+351','+353'].includes(cc)) autoMarket = 'EU';
    else autoMarket = 'US';
    const effectiveMarket = selectedMarket ?? autoMarket;
    // Display units driven by the metric/imperial toggle, independently of the price market
    const isImperial = unitSystem === 'imperial';
    let fuelNeeded: number, baseEfficiency: number, adjEfficiency: number, efficiencyUnit: string, distanceDisplay: string, fuelUnit: string;
    const _customVal = useCustomEfficiency && customEfficiency ? parseFloat(customEfficiency) : NaN;
    const _hasCustom = !isNaN(_customVal) && _customVal > 0;
    if (isImperial) {
      const distMiles = distKm / 1.60934;
      baseEfficiency = _hasCustom ? _customVal : profile.mpg;
      adjEfficiency = Math.round((baseEfficiency / terrainMult) * 10) / 10;
      fuelNeeded = Math.round((distMiles / adjEfficiency) * 10) / 10;
      fuelUnit = 'gallons'; efficiencyUnit = 'MPG';
      distanceDisplay = `${Math.round(distMiles)} mi (${distKm} km)`;
    } else {
      baseEfficiency = _hasCustom ? _customVal : profile.liters_per_100km;
      adjEfficiency = Math.round(baseEfficiency * terrainMult * 10) / 10;
      fuelNeeded = Math.round((distKm / 100) * adjEfficiency * 10) / 10;
      fuelUnit = 'liters'; efficiencyUnit = 'L/100km';
      distanceDisplay = `${distKm} km`;
    }
    const MARKET_CONFIG = {
      US: { price: fuelPrices?.us_diesel_per_gallon ?? 5.40, symbol: '$',  label: '/gal (US avg)' },
      EU: { price: fuelPrices?.eu_diesel_per_liter  ?? 1.65, symbol: '€',  label: '/L (EU avg)'  },
      UK: { price: fuelPrices?.uk_diesel_per_liter  ?? 1.55, symbol: '£',  label: '/L (UK avg)'  },
      AU: { price: fuelPrices?.au_diesel_per_liter  ?? 2.10, symbol: 'A$', label: '/L (AU avg)'  },
    } as const;
    const { price: livePricePerUnit, symbol: currencySymbol } = MARKET_CONFIG[effectiveMarket];
    // activePricePerUnit is in market-native unit: $/gal for US, /L for EU/UK/AU
    const activePricePerUnit = useCustomPrice && customFuelPrice ? (parseFloat(customFuelPrice) || livePricePerUnit) : livePricePerUnit;
    // Convert to the display unit when market unit and toggle unit differ
    const marketIsPerGallon = effectiveMarket === 'US';
    const displayPricePerUnit = (marketIsPerGallon && !isImperial)
      ? Math.round(activePricePerUnit / 3.78541 * 10000) / 10000   // $/gal → $/L
      : (!marketIsPerGallon && isImperial)
        ? Math.round(activePricePerUnit * 3.78541 * 100) / 100      // /L → /gal
        : activePricePerUnit;
    const marketLabel = effectiveMarket === 'US' ? 'US' : effectiveMarket;
    const priceLabel = `${isImperial ? '/gal' : '/L'} (${marketLabel} avg)`;
    const totalCost = Math.round(fuelNeeded * displayPricePerUnit * 100) / 100;
    const terrainPenaltyPct = Math.round((terrainMult - 1) * 100);
    return { terrainMult, distKm, profile, autoMarket, effectiveMarket, isImperial, fuelNeeded, baseEfficiency, adjEfficiency, efficiencyUnit, distanceDisplay, fuelUnit, livePricePerUnit, currencySymbol, priceLabel, activePricePerUnit, displayPricePerUnit, totalCost, terrainPenaltyPct, hasCustomEfficiency: _hasCustom };
  })() : null;

  // Route segments for the synthesis timeline (from the route_optimization insight)
  const routeOptInsight = contextualInsights?.insights?.find((i: ContextualInsight) => i.type === 'route_optimization' && (i.route?.segments?.length ?? 0) > 0);
  const routeSegments: RouteSegment[] = routeOptInsight?.route?.segments ?? [];
  const segmentCount = routeOptInsight?.route?.segmentCount ?? routeSegments.length;
  const segmentConfidence = routeOptInsight?.confidence;

  const hasRoute = !!(routeData.origin && routeData.destination && routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3);
  const transportModeLabel = transportMode === 'air' ? t('aiInsights.airFreight') : transportMode === 'sea' ? t('aiInsights.seaFreight') : transportMode === 'ground' ? t('aiInsights.groundFreight') : t('aiInsights.autoMode');

  const briefBlock: React.CSSProperties = { background: 'rgba(255,255,255,0.02)', padding: '16px 18px' };
  const renderAiBlockBody = (text: string, emptyLabel: string) => {
    if (routeAnalysisLoading) {
      return (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-3 rounded" style={{ width: `${80 - i * 14}%`, background: C.borderFaint }} />
          ))}
        </div>
      );
    }
    if (routeAnalysisError && !routeAnalysis) {
      return <p className="text-[12.5px] italic" style={{ color: C.amberText }}>Analysis failed — click Refresh to retry.</p>;
    }
    if (routeAnalysis?.validationFailed) {
      return <p className="text-[12.5px] italic" style={{ color: C.textMuted }}>{routeAnalysis?.error || emptyLabel}</p>;
    }
    if (text) {
      return <p className="text-[12.5px] leading-relaxed whitespace-pre-line" style={{ color: C.textBody }}>{text}</p>;
    }
    return <p className="text-[12.5px] italic" style={{ color: C.textMuted }}>{emptyLabel}</p>;
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen" style={{ background: C.pageBg }}>
      <div className="space-y-3.5 max-w-[1400px] mx-auto">
      {/* 1. Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3" style={{ color: C.textPrimary }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.10)' }}>
              <Brain className="w-6 h-6" style={{ color: C.tealBright }} />
            </div>
            {t('aiInsights.title')}
          </h1>
          <p className="mt-1 ml-1" style={{ color: C.textMuted }}>
            {t('aiInsights.subtitle')}
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(0, 212, 255, 0.2)', borderRadius: '6px', padding: '2px', background: 'rgba(0, 212, 255, 0.04)', gap: '0px' }}>
          {/* PDF download */}
          <button
            onClick={() => downloadPDFReport.mutate()}
            disabled={downloadPDFReport.isPending || !contextualInsights}
            title="Download PDF"
            style={{ border: 'none', background: 'transparent', color: 'var(--fm-accent)', width: '32px', height: '28px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (downloadPDFReport.isPending || !contextualInsights) ? 0.4 : 1 }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.12)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <FileDown size={14} />
          </button>

          <div style={{ width: '1px', height: '16px', background: 'rgba(0,212,255,0.15)' }} />

          {/* HTML download */}
          <button
            onClick={() => downloadHTMLReport.mutate()}
            disabled={downloadHTMLReport.isPending || !contextualInsights}
            title="Download HTML"
            style={{ border: 'none', background: 'transparent', color: 'var(--fm-accent)', width: '32px', height: '28px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (downloadHTMLReport.isPending || !contextualInsights) ? 0.4 : 1 }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.12)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Code2 size={14} />
          </button>
        </div>
      </div>
      {/* 2. Route configuration bar */}
      <Card className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
        <CardContent className="p-4 space-y-4">
          {/* Primary row: locations + mode + actions — compact single-line with → separators */}
          <div className="flex flex-col xl:flex-row xl:items-end gap-3">
            <div className="flex-1 flex flex-wrap xl:flex-nowrap items-start gap-y-3">
              {/* Monitor Location */}
              <div className="w-full sm:w-1/2 xl:flex-1 min-w-0">
                <AddressAutocomplete
                  id="monitor-location"
                  label={t('aiInsights.monitorLocation')}
                  value={selectedLocation}
                  onChange={(value) => {
                    console.log('Monitor location changed:', value);
                    setSelectedLocation(value);
                  }}
                  placeholder={t('aiInsights.monitorLocationPlaceholder')}
                  className="w-full"
                />
              </div>
              <div className="hidden xl:flex items-end pb-[11px] px-1 shrink-0 text-base select-none" style={{ color: C.borderStrong }}>→</div>
              {/* Origin */}
              <div className="w-full sm:w-1/2 xl:flex-1 min-w-0">
                <AddressAutocomplete
                  id="route-origin"
                  label={t('aiInsights.routeOrigin')}
                  value={routeData.origin}
                  onChange={(value) => {
                    console.log('Route origin changed:', value);
                    setRouteData(prev => ({ ...prev, origin: value }));
                  }}
                  placeholder={t('aiInsights.routeOriginPlaceholder')}
                  className="w-full"
                />
              </div>
              <div className="hidden xl:flex items-end pb-[11px] px-1 shrink-0 text-base select-none" style={{ color: C.borderStrong }}>→</div>
              {/* Destination */}
              <div className="w-full sm:w-1/2 xl:flex-1 min-w-0">
                <AddressAutocomplete
                  id="route-destination"
                  label={t('aiInsights.routeDestination')}
                  value={routeData.destination}
                  onChange={(value) => {
                    console.log('Route destination changed:', value);
                    setRouteData(prev => ({ ...prev, destination: value }));
                  }}
                  placeholder={t('aiInsights.routeDestinationPlaceholder')}
                  className="w-full"
                />
              </div>
              <div className="hidden xl:flex items-end pb-[11px] px-1 shrink-0 text-base select-none" style={{ color: C.borderStrong }}>→</div>
              {/* Transport mode */}
              <div className="w-full sm:w-1/2 xl:w-[148px] shrink-0">
                <label className="text-[11px] font-medium block mb-1.5" style={{ color: C.textMuted }}>{t('aiInsights.transportModeSelection')}</label>
                <div className="grid grid-cols-4 gap-1">
                  {(['auto', 'air', 'sea', 'ground'] as const).map((mode) => {
                    const Icon = mode === 'auto' ? Brain : mode === 'air' ? Plane : mode === 'sea' ? Ship : Car;
                    const lbl = mode === 'auto' ? t('aiInsights.autoMode') : mode === 'air' ? t('aiInsights.airFreight') : mode === 'sea' ? t('aiInsights.seaFreight') : t('aiInsights.groundFreight');
                    const active = transportMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTransportMode(mode)}
                        title={lbl}
                        aria-label={lbl}
                        className="flex items-center justify-center rounded-md transition-colors"
                        style={{ height: '40px', border: `0.5px solid ${active ? C.tealBright : C.border}`, background: active ? 'rgba(0,212,255,0.10)' : 'rgba(255,255,255,0.04)', color: active ? C.tealBright : C.textMuted }}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            {/* Analyze route button — flush right */}
            <div className="flex items-end shrink-0">
              <button
                onClick={() => {
                  // Refresh all data including elevation analysis and route analysis
                  queryClient.invalidateQueries({ queryKey: ['/api/context/weather'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/context/air-quality'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/context/traffic'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/elevation/analyze'] });
                  queryClient.invalidateQueries({ queryKey: ['/api/ai/route-analysis'] });
                  refreshInsights.mutate();
                }}
                disabled={refreshInsights.isPending}
                className="h-[40px] inline-flex items-center justify-center gap-2 rounded-md px-4 text-[13px] font-medium transition-all duration-200 disabled:opacity-50 whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #00C9B1 0%, #185FA5 100%)', color: '#fff' }}
              >
                <RefreshCw className={`w-4 h-4 ${refreshInsights.isPending ? 'animate-spin' : ''}`} />
                {t('aiInsights.analyzeRoute')}
              </button>
            </div>
          </div>

          {/* Secondary controls: route type, cargo weight, future date */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-3" style={{ borderTop: `0.5px solid ${C.borderFaint}` }}>
            <div>
              <label className="text-[11px] font-medium mb-2 flex items-center gap-1.5" style={{ color: C.textMuted }}>
                <Route className="w-3.5 h-3.5" /> {t('aiInsights.routeTypeSelection')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['highway', 'normal'] as const).map((rt) => {
                  const active = routeType === rt;
                  const lbl = rt === 'highway' ? t('aiInsights.highwayRoute') : t('aiInsights.normalRoute');
                  return (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => setRouteType(rt)}
                      className="px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left"
                      style={active
                        ? { background: 'rgba(0,212,255,0.10)', borderColor: C.tealBright, color: C.tealBright }
                        : { background: 'rgba(255,255,255,0.04)', borderColor: C.border, color: C.textBody }}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="cargo-weight" className="text-[11px] font-medium mb-2 flex items-center gap-1.5" style={{ color: C.textMuted }}>
                <Truck className="w-3.5 h-3.5" /> {t('aiInsights.cargoWeight', 'Cargo Weight (kg)')}
                <span style={{ opacity: 0.7 }}>({t('aiInsights.optional', 'Optional')})</span>
              </label>
              <Input
                type="number"
                id="cargo-weight"
                value={cargoWeight}
                onChange={(e) => setCargoWeight(e.target.value)}
                min="0"
                step="0.1"
                placeholder="e.g. 500"
                className="w-full h-10"
                style={{ background: 'rgba(255,255,255,0.04)', border: `0.5px solid ${C.border}`, color: C.textPrimary }}
              />
              {weightOptLoading && cargoWeight && parseFloat(cargoWeight) > 0 && routeData.origin && routeData.destination && (
                <div className="mt-2 flex items-center gap-2 text-xs" style={{ color: C.textMuted }}>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2" style={{ borderColor: C.tealBright }} />
                  {t('aiInsights.calculatingCost', 'Calculating cost and carbon estimate...')}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="planned-date" className="text-[11px] font-medium mb-2 flex items-center gap-1.5" style={{ color: C.textMuted }}>
                <CalendarDays className="w-3.5 h-3.5" /> {t('aiInsights.futureDatePlanning', 'Future Date Planning')}
                <span style={{ opacity: 0.7 }}>({t('aiInsights.optional', 'Optional')})</span>
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  id="planned-date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  max={new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  className="flex-1 h-10"
                  style={{ background: 'rgba(255,255,255,0.04)', border: `0.5px solid ${C.border}`, color: C.textPrimary, colorScheme: 'dark' }}
                />
                {plannedDate && (
                  <button type="button" onClick={() => setPlannedDate('')} className="text-xs whitespace-nowrap" style={{ color: C.textMuted }}>
                    {t('aiInsights.clearDate', 'Clear Date')}
                  </button>
                )}
              </div>
              {plannedDate && (
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span style={pillStyle('blue')}><CalendarDays className="w-3 h-3" />{t('aiInsights.forecastMode', 'Forecast Mode')}</span>
                  <span className="text-xs" style={{ color: C.textMuted }}>{t('aiInsights.planningFor', 'Planning for')}: {new Date(plannedDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Weight optimization results */}
          {weightOptimization?.optimization && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(15,110,86,0.12)', border: '0.5px solid rgba(15,110,86,0.3)' }}>
                <div className="text-lg font-bold" style={{ color: C.greenText }}>
                  ${weightOptimization.optimization.costAnalysis?.total?.toLocaleString() ??
                    weightOptimization.optimization.recommendedRoute?.[0]?.estimatedCost?.toLocaleString() ?? '—'}
                </div>
                <div className="text-xs" style={{ color: C.textMuted }}>{t('aiInsights.estimatedCost', 'Est. Cost (USD)')}</div>
              </div>
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(24,95,165,0.12)', border: '0.5px solid rgba(24,95,165,0.3)' }}>
                <div className="text-lg font-bold" style={{ color: C.blueText }}>
                  {weightOptimization.optimization.environmentalImpact?.totalCO2 ??
                   weightOptimization.optimization.recommendedRoute?.[0]?.carbonFootprint ?? '—'} kg CO₂
                </div>
                <div className="text-xs" style={{ color: C.textMuted }}>{t('aiInsights.carbonFootprint', 'Carbon Footprint')}</div>
              </div>
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(192,132,245,0.12)', border: '0.5px solid rgba(192,132,245,0.3)' }}>
                <div className="text-lg font-bold" style={{ color: C.purple }}>
                  {weightOptimization.optimization.environmentalImpact?.ecoRating ?? '—'}
                </div>
                <div className="text-xs" style={{ color: C.textMuted }}>{t('aiInsights.ecoRating', 'Eco Rating')}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Empty state — no route selected yet: only the config bar above is shown */}
      {!hasRoute && (
        <div className="rounded-xl flex flex-col items-center justify-center text-center px-6 py-20" style={{ background: C.card, border: `0.5px solid ${C.border}` }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: 'rgba(0,212,255,0.08)', border: `0.5px solid ${C.borderStrong}` }}>
            <TrendingUp className="w-8 h-8" style={{ color: C.textMuted }} />
          </div>
          <h2 className="text-base font-medium mb-2" style={{ color: C.textPrimary }}>{t('aiInsights.noInsightsAvailable')}</h2>
          <p className="text-[13px] max-w-md mb-6" style={{ color: C.textMuted }}>
            {t('aiInsights.enterRouteToGenerate')}
          </p>
          <button
            onClick={() => refreshInsights.mutate()}
            disabled={refreshInsights.isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium text-white disabled:opacity-50 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #00C9B1 0%, #185FA5 100%)' }}
          >
            <Zap className="w-4 h-4" />
            {t('aiInsights.refreshAnalysisBtn')}
          </button>
        </div>
      )}

      {/* AI Route Brief — surgical route-specific corridor analysis */}
      {hasRoute && (
        <div className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
          {/* Navy header bar */}
          <div className="flex items-center gap-3 px-5 py-4" style={{ background: '#0B1629' }}>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(0,212,255,0.12)' }}>
              <Brain className="w-5 h-5" style={{ color: '#00D4FF' }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-white leading-tight">AI Route Brief</h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>Full analysis · {transportModeLabel} · 6 axes</p>
            </div>
            <div className="ml-auto flex flex-col items-end shrink-0 min-w-0">
              <span className="text-[11px] font-medium truncate" style={{ color: '#00D4FF', maxWidth: '200px' }}>{routeData.origin} → {routeData.destination}</span>
              {routeAnalysis?.cached && (
                <span className="text-[10px] flex items-center gap-1 mt-0.5" style={{ color: '#8BA3BE' }}>
                  <CheckCircle className="w-2.5 h-2.5" /> cached
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* b1 Infrastructure */}
              <div style={{ ...briefBlock, borderRight: `0.5px solid ${C.borderFaint}`, borderBottom: `0.5px solid ${C.borderFaint}` }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#185FA5', flexShrink: 0 }} />
                  <Route className="w-4 h-4" style={{ color: C.blueText }} />
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Infrastructure</h3>
                </div>
                {renderAiBlockBody(briefInfra, 'Analysis pending — click Refresh to retry.')}
              </div>

              {/* b2 Regulatory */}
              <div style={{ ...briefBlock, borderBottom: `0.5px solid ${C.borderFaint}` }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#B87517', flexShrink: 0 }} />
                  <Settings2 className="w-4 h-4" style={{ color: C.amberText }} />
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Regulatory</h3>
                </div>
                {renderAiBlockBody(briefRegulatory, 'Analysis pending — click Refresh to retry.')}
              </div>

              {/* b3 Weather + air quality */}
              <div style={{ ...briefBlock, borderRight: `0.5px solid ${C.borderFaint}`, borderBottom: `0.5px solid ${C.borderFaint}` }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#0F6E56', flexShrink: 0 }} />
                  {weatherData ? getWeatherIcon(weatherData.description) : <Wind className="w-4 h-4" style={{ color: C.greenText }} />}
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Weather</h3>
                  {selectedLocation && <span className="ml-auto text-[10.5px] truncate" style={{ color: C.textMuted, maxWidth: '45%' }}>{selectedLocation}</span>}
                </div>
                {weatherLoading ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-4 rounded w-3/4" style={{ background: C.borderFaint }} />
                    <div className="h-4 rounded w-1/2" style={{ background: C.borderFaint }} />
                  </div>
                ) : weatherData ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold" style={{ color: C.tealBright }}>{weatherData.temperature}°C</span>
                      <Badge variant={weatherData.riskLevel === 'high' ? 'warning' : 'default'} className="text-xs">
                        {t('aiInsights.riskLevel', { level: t(`aiInsights.risk.${weatherData.riskLevel}`) })}
                      </Badge>
                    </div>
                    <p className="text-[12.5px] font-medium capitalize" style={{ color: C.textBody }}>{weatherData.description}</p>
                    <div className="flex items-center gap-4 text-[12px]" style={{ color: C.textBody }}>
                      <span className="flex items-center gap-1"><Wind className="w-3 h-3" style={{ color: C.teal }} />{weatherData.windSpeed} km/h</span>
                      <span className="flex items-center gap-1"><Droplets className="w-3 h-3" style={{ color: C.teal }} />{weatherData.humidity}%</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[12.5px] italic" style={{ color: C.textMuted }}>{t('aiInsights.noWeatherData')}</p>
                )}
                {aqiLoading ? (
                  <div className="mt-2.5 pt-2.5" style={{ borderTop: `0.5px solid ${C.borderFaint}` }}>
                    <div className="animate-pulse h-3 rounded w-36" style={{ background: C.borderFaint }} />
                  </div>
                ) : airQualityData ? (
                  <div className="mt-2.5 pt-2.5" style={{ borderTop: `0.5px solid ${C.borderFaint}` }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] flex items-center gap-1.5" style={{ color: C.textBody }}>
                        <span className={`w-2.5 h-2.5 rounded-full ${getAQIColor(airQualityData.aqi)}`} />
                        {t('aiInsights.airQualityIndex')}: {airQualityData.aqi}
                      </span>
                      <span className="text-[11px]" style={{ color: C.textMuted }}>{airQualityData.category}</span>
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: C.textMuted }}>{airQualityData.healthAdvice}</p>
                    <div className="flex gap-4 text-[11px] mt-1" style={{ color: C.textBody }}>
                      <span>PM2.5: {airQualityData.pm25}</span>
                      <span>PM10: {airQualityData.pm10}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 pt-2.5" style={{ borderTop: `0.5px solid ${C.borderFaint}` }}>
                    <p className="text-[11px] italic" style={{ color: C.textMuted }}>{t('aiInsights.airQualityIndex')}: {t('aiInsights.noAirQualityData')}</p>
                  </div>
                )}
              </div>

              {/* b4 Traffic */}
              <div style={{ ...briefBlock, borderBottom: `0.5px solid ${C.borderFaint}` }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#D85A30', flexShrink: 0 }} />
                  <Activity className="w-4 h-4" style={{ color: C.redText }} />
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Traffic</h3>
                </div>
                {trafficLoading ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-4 rounded w-3/4" style={{ background: C.borderFaint }} />
                    <div className="h-4 rounded w-1/2" style={{ background: C.borderFaint }} />
                  </div>
                ) : trafficData ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge className={`${getTrafficColor(trafficData.congestionLevel)} text-xs`}>
                        {t(`aiInsights.traffic.${trafficData.congestionLevel}`)} {t('aiInsights.traffic.label')}
                      </Badge>
                      <span className="text-[12.5px] font-medium" style={{ color: C.textBody }}>+{trafficData.estimatedDelay}{t('aiInsights.minutesDelay')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]" style={{ color: C.textBody }}>
                      <Clock className="w-3.5 h-3.5" style={{ color: C.teal }} />
                      {t('aiInsights.travelTime')}: {Math.floor(trafficData.travelTime / 60)}h {trafficData.travelTime % 60}m
                    </div>
                    <div className="flex items-center gap-2 text-[12px]" style={{ color: C.textBody }}>
                      <Truck className="w-3.5 h-3.5" style={{ color: C.teal }} />
                      {t('aiInsights.speedReduction')}: {trafficData.speedReduction}%
                    </div>
                  </div>
                ) : (
                  <p className="text-[12.5px] italic" style={{ color: C.textMuted }}>{t('aiInsights.noTrafficData')}</p>
                )}
              </div>

              {/* b5 Fuel strategy */}
              <div style={{ ...briefBlock, borderRight: `0.5px solid ${C.borderFaint}` }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#185FA5', flexShrink: 0 }} />
                  <Fuel className="w-4 h-4" style={{ color: C.blueText }} />
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Fuel Strategy</h3>
                </div>
                {renderAiBlockBody(briefFuelText, 'Analysis pending — click Refresh to retry.')}
                {fuel && (
                  <div className="flex items-center gap-5 mt-2.5 pt-2.5" style={{ borderTop: `0.5px solid ${C.borderFaint}` }}>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: C.textMuted }}>{t('aiInsights.estFuelCost')}</div>
                      <div className="text-[15px] font-bold" style={{ color: C.greenText }}>{fuel.currencySymbol}{fuel.totalCost.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: C.textMuted }}>{t('aiInsights.terrainPenalty')}</div>
                      <div className="text-[15px] font-bold" style={{ color: fuel.terrainPenaltyPct > 0 ? C.amberText : C.greenText }}>+{fuel.terrainPenaltyPct}%</div>
                    </div>
                  </div>
                )}
              </div>

              {/* b6 Optimal timing */}
              <div style={briefBlock}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div style={{ width: '3px', height: '20px', borderRadius: '2px', background: '#D85A30', flexShrink: 0 }} />
                  <Clock className="w-4 h-4" style={{ color: C.redText }} />
                  <h3 className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>Optimal Timing</h3>
                </div>
                {renderAiBlockBody(briefTimingText, 'Analysis pending — click Refresh to retry.')}
              </div>
            </div>

            <div className="flex items-center justify-between px-5 py-3" style={{ borderTop: `0.5px solid ${C.border}` }}>
              <span className="text-xs flex items-center gap-1" style={{ color: C.textMuted }}>
                <Clock className="w-3 h-3" />
                {routeAnalysis?.generatedAt ? `${t('aiInsights.generatedAt', 'Generated')} ${new Date(routeAnalysis.generatedAt).toLocaleTimeString()}` : t('aiInsights.aiPoweredAnalysis', 'AI-powered analysis')}
              </span>
              <button
                onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/ai/route-analysis', routeData.origin, routeData.destination, vehicleType, transportMode] })}
                className="text-xs hover:underline flex items-center gap-1"
                style={{ color: C.teal }}
              >
                <RefreshCw className="w-3 h-3" /> {t('aiInsights.refreshInsights', 'Refresh')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conditional Analysis — Elevation (ground/auto) or Airport/Harbor (air/sea), full-width */}
      {hasRoute && (
      <div className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
        <div className="flex items-center gap-3 px-5 py-4" style={{ background: C.header }}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: transportMode === 'air' ? 'rgba(24,95,165,0.15)' : transportMode === 'sea' ? 'rgba(0,201,177,0.15)' : 'rgba(255,255,255,0.06)' }}>
            {transportMode === 'air'
              ? <Plane className="w-5 h-5" style={{ color: C.blueText }} />
              : transportMode === 'sea'
              ? <Ship className="w-5 h-5" style={{ color: C.teal }} />
              : <Mountain className="w-5 h-5" style={{ color: C.textMuted }} />}
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-white leading-tight">
              {transportMode === 'air' ? t('aiInsights.airportAnalysis') : transportMode === 'sea' ? t('aiInsights.harborAnalysis') : t('aiInsights.elevationAnalysis')}
            </h2>
            <p className="text-xs truncate" style={{ color: '#8BA3BE' }}>{routeData.origin} → {routeData.destination}</p>
          </div>
        </div>
        <div className="p-5">
            {transportMode === 'air' ? (
              // Airport Analysis Content
              (<div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    {t('aiInsights.originAirport')}:
                    <br />
                    <span className="text-blue-900 font-semibold text-lg">
                      {portAnalysis?.data?.originAirport ? 
                        `${portAnalysis.data.originAirport.name} (${portAnalysis.data.originAirport.iata})` :
                        (() => {
                          const airportInsight = contextualInsights?.insights?.find((i: any) => i.route?.airportData || i.airportData);
                          const departureAirport = airportInsight?.route?.airportData?.departureAirport || airportInsight?.airportData?.departureAirport;
                          
                          if (departureAirport) return departureAirport;
                          
                          // Intelligent origin airport fallbacks
                          const orig = routeData.origin.toLowerCase();
                          if (orig.includes('alaska')) return 'ANC - Ted Stevens Anchorage International';
                          if (orig.includes('colorado')) return 'DEN - Denver International Airport';
                          if (orig.includes('new york')) return 'JFK - John F. Kennedy International';
                          if (orig.includes('california')) return 'LAX - Los Angeles International';
                          if (orig.includes('texas')) return 'DFW - Dallas/Fort Worth International';
                          if (orig.includes('florida')) return 'MIA - Miami International Airport';
                          if (orig.includes('chicago')) return 'ORD - O\'Hare International Airport';
                          if (orig.includes('boston')) return 'BOS - Logan International Airport';
                          if (orig.includes('london')) return 'LHR - Heathrow Airport';
                          if (orig.includes('morocco')) return 'TNG - Ibn Battuta Airport';
                          
                          return 'Major Airport';
                        })()}
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.destinationAirport')}:
                    <br />
                    <span className="text-blue-900 font-semibold text-lg">
                      {portAnalysis?.data?.destinationAirport ? 
                        `${portAnalysis.data.destinationAirport.name} (${portAnalysis.data.destinationAirport.iata})` :
                        (() => {
                          const airportInsight = contextualInsights?.insights?.find((i: any) => i.route?.airportData || i.airportData);
                          const arrivalAirport = airportInsight?.route?.airportData?.arrivalAirport || airportInsight?.airportData?.arrivalAirport;
                          
                          if (arrivalAirport) return arrivalAirport;
                          
                          // Fallback based on destination
                          const dest = routeData.destination.toLowerCase();
                          if (dest.includes('colorado')) return 'DEN - Denver International Airport';
                          if (dest.includes('california')) return 'LAX - Los Angeles International';
                          if (dest.includes('texas')) return 'DFW - Dallas/Fort Worth International';
                          if (dest.includes('florida')) return 'MIA - Miami International Airport';
                          if (dest.includes('new york')) return 'JFK - John F. Kennedy International';
                          if (dest.includes('chicago')) return 'ORD - O\'Hare International Airport';
                          
                          return 'Destination Airport';
                        })()}
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.flightDistance')}:
                    <br />
                    <span className="text-green-900 font-medium text-lg">
                      {portAnalysis?.data?.distance?.kilometers || (() => {
                        const routeInsight = contextualInsights?.insights?.find((i: any) => i.route?.totalDistance || i.route?.distance);
                        const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || contextualInsights?.route?.totalDistance;
                        return distance ? `${distance}` : '~850';
                      })()} km
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.flightTime')}:
                    <br />
                    <span className="text-blue-900 font-medium text-lg">
                      {portAnalysis?.data?.estimatedFlightTime?.total || (() => {
                        const routeInsight = contextualInsights?.insights?.find((i: any) => i.route?.totalDistance || i.route?.distance);
                        const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || contextualInsights?.route?.totalDistance || 850;
                        const hours = Math.floor(distance / 800);
                        const minutes = Math.round(((distance % 800) / 800) * 60);
                        return `~${hours}h ${minutes}m`;
                      })()}
                    </span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-base font-medium text-blue-700 mb-2">{t('aiInsights.airFreightNote')}:</p>
                  <p className="text-sm text-blue-600 leading-relaxed">{t('aiInsights.airFreightDescription')}</p>
                </div>
              </div>)
            ) : transportMode === 'sea' ? (
              // Harbor Analysis Content
              (<div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    {t('aiInsights.originPort')}:
                    <br />
                    <span className="text-cyan-900 font-semibold text-lg">
                      {portAnalysis?.data?.originPort ? 
                        `${portAnalysis.data.originPort.name} (${portAnalysis.data.originPort.code})` :
                        (() => {
                          const portInsight = contextualInsights?.insights?.find((i: any) => i.route?.portData || i.portData);
                          const departurePort = portInsight?.route?.portData?.departurePort || portInsight?.portData?.departurePort;
                          
                          if (departurePort) return departurePort;
                          
                          // Enhanced fallback logic based on origin
                          const orig = routeData.origin.toLowerCase();
                          if (orig.includes('morocco') || orig.includes('tangier')) return 'Port of Tangier';
                          if (orig.includes('spain') || orig.includes('madrid') || orig.includes('barcelona')) return 'Port of Barcelona';
                          if (orig.includes('france') || orig.includes('paris') || orig.includes('marseille')) return 'Port of Marseille';
                          if (orig.includes('rotterdam') || orig.includes('netherlands')) return 'Port of Rotterdam';
                          if (orig.includes('hamburg') || orig.includes('germany')) return 'Port of Hamburg';
                          if (orig.includes('london') || orig.includes('uk') || orig.includes('england')) return 'Port of London';
                          if (orig.includes('new york') || orig.includes('ny')) return 'Port of New York and New Jersey';
                          if (orig.includes('california') || orig.includes('los angeles')) return 'Port of Los Angeles';
                          if (orig.includes('seattle') || orig.includes('washington')) return 'Port of Seattle';
                          if (orig.includes('shanghai') || orig.includes('china')) return 'Port of Shanghai';
                          if (orig.includes('singapore')) return 'Port of Singapore';
                          
                          return 'Major Port (Origin)';
                        })()}
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.destinationPort')}:
                    <br />
                    <span className="text-cyan-900 font-semibold text-lg">
                      {portAnalysis?.data?.destinationPort ? 
                        `${portAnalysis.data.destinationPort.name} (${portAnalysis.data.destinationPort.code})` :
                        (() => {
                          const portInsight = contextualInsights?.insights?.find((i: any) => i.route?.portData || i.portData);
                          const arrivalPort = portInsight?.route?.portData?.arrivalPort || portInsight?.portData?.arrivalPort;
                          
                          if (arrivalPort) return arrivalPort;
                          
                          // Enhanced fallback logic based on destination
                          const dest = routeData.destination.toLowerCase();
                          if (dest.includes('spain') || dest.includes('madrid') || dest.includes('barcelona') || dest.includes('badajoz')) return 'Port of Barcelona';
                          if (dest.includes('morocco') || dest.includes('tangier')) return 'Port of Tangier';
                          if (dest.includes('france') || dest.includes('paris') || dest.includes('marseille')) return 'Port of Marseille';
                          if (dest.includes('rotterdam') || dest.includes('netherlands')) return 'Port of Rotterdam';
                          if (dest.includes('hamburg') || dest.includes('germany')) return 'Port of Hamburg';
                          if (dest.includes('london') || dest.includes('uk') || dest.includes('england')) return 'Port of London';
                          if (dest.includes('new york') || dest.includes('ny')) return 'Port of New York and New Jersey';
                          if (dest.includes('california') || dest.includes('los angeles')) return 'Port of Los Angeles';
                          if (dest.includes('seattle') || dest.includes('washington')) return 'Port of Seattle';
                          if (dest.includes('texas') || dest.includes('houston')) return 'Port of Houston';
                          if (dest.includes('florida') || dest.includes('miami')) return 'Port of Miami';
                          if (dest.includes('colorado')) return 'Port of Houston, TX (Closest Major Port)';
                          if (dest.includes('shanghai') || dest.includes('china')) return 'Port of Shanghai';
                          if (dest.includes('singapore')) return 'Port of Singapore';
                          
                          return 'Major Port (Destination)';
                        })()}
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.seaDistance')}:
                    <br />
                    <span className="text-green-900 font-medium text-lg">
                      {portAnalysis?.data?.distance?.nauticalMiles || (() => {
                        const routeInsight = contextualInsights?.insights?.find((i: any) => i.route?.totalDistance || i.route?.distance);
                        const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || contextualInsights?.route?.totalDistance || 850;
                        // Convert km to nautical miles (1 km = 0.54 nm, but sea routes are typically longer)
                        return Math.ceil(distance * 0.7);
                      })()} nm
                    </span>
                  </div>
                  <div>
                    {t('aiInsights.transitTime')}:
                    <br />
                    <span className="text-cyan-900 font-medium text-lg">
                      {portAnalysis?.data?.estimatedTransit?.days || (() => {
                        const routeInsight = contextualInsights?.insights?.find((i: any) => i.route?.totalDistance || i.route?.distance);
                        const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || contextualInsights?.route?.totalDistance || 850;
                        // Sea freight calculation: ~20-25 knots average speed + port time
                        const minDays = Math.ceil(distance / 600);
                        const maxDays = Math.ceil(distance / 400);
                        return `${minDays}-${maxDays} days`;
                      })()}
                    </span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-cyan-50 rounded-lg">
                  <p className="text-base font-medium text-cyan-700 mb-2">{t('aiInsights.seaFreightNote')}:</p>
                  <p className="text-sm text-cyan-600 leading-relaxed">{t('aiInsights.seaFreightDescription')}</p>
                </div>
              </div>)
            ) : elevationLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 rounded w-3/4" style={{ background: C.borderFaint }}></div>
                <div className="h-4 rounded w-1/2" style={{ background: C.borderFaint }}></div>
                <div className="h-4 rounded w-2/3" style={{ background: C.borderFaint }}></div>
              </div>
            ) : (() => {
              const elevationInsight = contextualInsights?.insights?.find((insight: ContextualInsight) => insight.type === 'elevation');
              const routeInsight = contextualInsights?.insights?.find((insight: any) => insight.route?.totalDistance || insight.route?.distance);
              const hasDistanceData = routeInsight?.route?.totalDistance || routeInsight?.route?.distance || elevationInsight?.elevationData?.totalDistance;
              const hasElevation = !!(elevationInsight || hasDistanceData || (elevationAnalysis && elevationAnalysis.totalDistance > 0));
              if (!hasElevation) {
                return (
                  <div className="text-center py-6">
                    <p className="text-base" style={{ color: C.textMuted }}>{t('aiInsights.noElevationData')}</p>
                    <p className="text-sm" style={{ color: C.textMuted }}>{t('aiInsights.checkRouteAddresses')}</p>
                  </div>
                );
              }
              const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || elevationInsight?.elevationData?.totalDistance;
              const maxEl = elevationInsight?.elevationData?.maxElevation ?? elevationAnalysis?.maxElevation;
              const gain = elevationInsight?.elevationData?.totalElevationGain ?? elevationAnalysis?.totalElevationGain ?? 0;
              const loss = elevationInsight?.elevationData?.totalElevationLoss ?? elevationAnalysis?.totalElevationLoss ?? 0;
              const profileName = elevationInsight?.elevationData?.routeProfile || elevationAnalysis?.routeProfile || 'balanced';
              const recommendation = elevationInsight?.recommendation || elevationAnalysis?.fuelEfficiencyMessage || 'Route analysis completed successfully.';
              const profilePill: 'green' | 'amber' | 'blue' = profileName === 'uphill-dominant' ? 'amber' : profileName === 'downhill-dominant' ? 'green' : 'blue';
              const terrainMult = elevationAnalysis?.terrainMultiplier;
              const terrainPenalty = terrainMult != null ? Math.round((terrainMult - 1) * 100) : null;
              // Build the SVG elevation profile from the route points
              const rawPts = (elevationAnalysis?.route ?? []) as Array<{ cumulativeDistance?: number; elevation: number }>;
              const MAXP = 150;
              let sampled = rawPts;
              if (rawPts.length > MAXP) {
                const step = rawPts.length / MAXP;
                sampled = Array.from({ length: MAXP }, (_, i) => rawPts[Math.min(rawPts.length - 1, Math.floor(i * step))]);
              }
              const elevs = sampled.map(p => p.elevation).filter((e): e is number => typeof e === 'number');
              const hasSvg = sampled.length >= 2 && elevs.length >= 2;
              const VW = 700, VH = 72, padX = 4, padTop = 16, padBottom = 12;
              let linePath = '', areaPath = '', peakX = 0, peakY = 0, peakEl = 0;
              if (hasSvg) {
                const minE = Math.min(...elevs), maxE = Math.max(...elevs), span = maxE - minE;
                const plotH = VH - padTop - padBottom;
                const yFor = (e: number) => span < 1 ? padTop + plotH / 2 : padTop + plotH * (1 - (e - minE) / span);
                const maxCum = sampled[sampled.length - 1]?.cumulativeDistance ?? (distance || sampled.length);
                const xFor = (p: { cumulativeDistance?: number }, i: number) => {
                  const cum = p.cumulativeDistance ?? (i / (sampled.length - 1)) * (maxCum || 1);
                  const frac = maxCum ? Math.max(0, Math.min(1, cum / maxCum)) : i / (sampled.length - 1);
                  return padX + (VW - 2 * padX) * frac;
                };
                const coords = sampled.map((p, i) => ({ x: xFor(p, i), y: yFor(p.elevation), e: p.elevation }));
                linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
                areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${VH - padBottom} L${coords[0].x.toFixed(1)},${VH - padBottom} Z`;
                let pk = coords[0];
                for (const c of coords) { if (c.e > pk.e) pk = c; }
                peakX = pk.x; peakY = pk.y; peakEl = pk.e;
              }
              return (
                <div className="space-y-4">
                  {/* 4-stat grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: `0.5px solid ${C.borderFaint}` }}>
                      <div className="text-lg font-bold" style={{ color: C.blueText }}>{distance ? `${distance}` : '...'} km</div>
                      <div className="text-xs mt-1" style={{ color: C.textMuted }}>{t('aiInsights.distance')}</div>
                      <div className="text-[10px] mt-0.5" style={{ color: C.textMuted }}>{t('aiInsights.drivingRoute')}</div>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: `0.5px solid ${C.borderFaint}` }}>
                      <div className="text-lg font-bold" style={{ color: C.purple }}>{maxEl != null ? `${maxEl} m` : '...'}</div>
                      <div className="text-xs mt-1" style={{ color: C.textMuted }}>{t('aiInsights.maxElevation')}</div>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: `0.5px solid ${C.borderFaint}` }}>
                      <div className="text-lg font-bold" style={{ color: C.redText }}>+{gain} m</div>
                      <div className="text-xs mt-1" style={{ color: C.textMuted }}>{t('aiInsights.elevationGain')}</div>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: `0.5px solid ${C.borderFaint}` }}>
                      <div className="text-lg font-bold" style={{ color: C.greenText }}>-{loss} m</div>
                      <div className="text-xs mt-1" style={{ color: C.textMuted }}>{t('aiInsights.elevationLoss')}</div>
                    </div>
                  </div>

                  {/* SVG elevation profile */}
                  {hasSvg && (
                    <div className="rounded-lg p-3" style={{ background: 'rgba(255,255,255,0.02)', border: `0.5px solid ${C.borderFaint}` }}>
                      <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" className="w-full" style={{ height: '72px' }}>
                        <defs>
                          <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#185FA5" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#185FA5" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <line x1="0" y1={VH - padBottom} x2={VW} y2={VH - padBottom} stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
                        <path d={areaPath} fill="url(#elevFill)" />
                        <path d={linePath} fill="none" stroke="#185FA5" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
                        <circle cx={peakX} cy={peakY} r="3.5" fill="#f07070" />
                        <text x={Math.max(20, Math.min(VW - 20, peakX))} y={Math.max(10, peakY - 6)} textAnchor="middle" fontSize="9" fontWeight="600" fill="#f07070">{Math.round(peakEl)}m</text>
                      </svg>
                      <div className="flex justify-between text-[10.5px] mt-1" style={{ color: C.textMuted }}>
                        <span className="truncate" style={{ maxWidth: '40%' }}>{routeData.origin}</span>
                        <span>{distance ? `${Math.round(distance / 2)} km` : ''}</span>
                        <span className="truncate text-right" style={{ maxWidth: '40%' }}>{routeData.destination}</span>
                      </div>
                    </div>
                  )}

                  {/* Route type pill */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium" style={{ color: C.textMuted }}>{t('aiInsights.routeType')}:</span>
                    <span style={pillStyle(profilePill)}>{profileName.replace('-', ' ')}</span>
                  </div>

                  {/* Fuel efficiency insight box */}
                  <div className="rounded-lg p-3.5" style={{ background: 'rgba(255,255,255,0.02)', border: `0.5px solid ${C.borderFaint}` }}>
                    <p className="text-[13px] font-semibold mb-1" style={{ color: C.textPrimary }}>{t('aiInsights.fuelEfficiencyInsight', 'Fuel Efficiency Insight')}</p>
                    <p className="text-[12.5px] leading-relaxed" style={{ color: C.textBody }}>{recommendation}</p>
                  </div>

                  {/* Terrain banner */}
                  {terrainMult != null && (
                    <div className="rounded-lg px-4 py-3 flex items-center gap-3" style={{ background: (terrainPenalty ?? 0) > 0 ? 'rgba(184,117,23,0.12)' : 'rgba(15,110,86,0.12)', border: `0.5px solid ${(terrainPenalty ?? 0) > 0 ? 'rgba(184,117,23,0.3)' : 'rgba(15,110,86,0.3)'}` }}>
                      <TrendingUp className="w-5 h-5 shrink-0" style={{ color: (terrainPenalty ?? 0) > 0 ? C.amberText : C.greenText }} />
                      <p className="text-[12.5px]" style={{ color: C.textBody }}>
                        Terrain multiplier <strong style={{ color: (terrainPenalty ?? 0) > 0 ? C.amberText : C.greenText }}>×{terrainMult.toFixed(2)}</strong>
                        {(terrainPenalty ?? 0) > 0 ? ` — adds ~${terrainPenalty}% fuel vs flat terrain` : ' — flat terrain, no fuel penalty'} ({profileName.replace('-', ' ')}).
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
      </div>
      )}

      {/* Fuel Cost Estimate — ground/auto transport only, needs elevation data */}
      {fuel && (
        <div className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
          <div className="px-5 py-4" style={{ background: C.header }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(0,201,177,0.12)' }}>
                  <Fuel className="w-5 h-5" style={{ color: C.teal }} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold leading-tight" style={{ color: C.textPrimary }}>{t('aiInsights.fuelCostEstimate')}</h2>
                  <p className="text-xs truncate" style={{ color: C.textMuted }}>{routeData.origin} → {routeData.destination}</p>
                </div>
              </div>
              {/* Unit system toggle */}
              <div className="flex items-center gap-1 rounded-lg p-1 self-start sm:self-auto" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <button
                  onClick={() => setUnitSystem('metric')}
                  className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
                  style={unitSystem === 'metric' ? { background: C.teal, color: C.header } : { color: C.textMuted }}
                >
                  Metric (km/L)
                </button>
                <button
                  onClick={() => setUnitSystem('imperial')}
                  className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
                  style={unitSystem === 'imperial' ? { background: C.teal, color: C.header } : { color: C.textMuted }}
                >
                  Imperial (MPG)
                </button>
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Left column: vehicle type selector */}
              <div>
                <label className="text-[11px]" style={{ color: C.textMuted }}>{t('aiInsights.vehicleTypeLabel')}</label>
                <div className="grid grid-cols-2 gap-[7px] mt-2">
                  {(Object.entries(VEHICLE_PROFILES) as [keyof typeof VEHICLE_PROFILES, typeof VEHICLE_PROFILES[keyof typeof VEHICLE_PROFILES]][]).map(([key, vp]) => {
                    const active = vehicleType === key;
                    return (
                    <button
                      key={key}
                      onClick={() => setVehicleType(key)}
                      className="px-3 py-2.5 rounded-lg text-[12px] font-medium border transition-colors text-left min-h-[40px]"
                      style={active
                        ? { background: 'rgba(0,201,177,0.08)', border: `1.5px solid ${C.teal}`, color: C.teal, fontWeight: 500 }
                        : { background: 'rgba(255,255,255,0.04)', border: `0.5px solid ${C.border}`, color: C.textMuted }}
                    >
                      {vp.label}
                    </button>
                    );
                  })}
                </div>
              </div>

              {/* Right column: market switcher + live price + breakdown */}
              <div className="space-y-3">
                {/* Market switcher */}
                <div>
                  <p className="text-[11px] mb-2" style={{ color: C.textMuted }}>{t('aiInsights.selectMarket')}</p>
                  <div className="flex gap-1.5 flex-wrap items-center">
                    <button
                      onClick={() => setSelectedMarket(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors min-h-[40px] md:min-h-0"
                      style={selectedMarket === null
                        ? { background: C.blue, color: C.textPrimary, borderColor: C.blue, fontWeight: 500 }
                        : { background: 'rgba(255,255,255,0.04)', color: C.textMuted, border: `0.5px solid rgba(255,255,255,0.15)` }}
                    >
                      {t('aiInsights.autoLabel')}
                    </button>
                    {(['US', 'EU', 'UK', 'AU'] as const).map((mktKey) => {
                      const PILL_LABELS = { US: 'US $/gal', EU: 'EU €/L', UK: 'UK £/L', AU: 'AU A$/L' } as const;
                      const active = selectedMarket === mktKey;
                      return (
                        <button
                          key={mktKey}
                          onClick={() => setSelectedMarket(mktKey)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors min-h-[40px] md:min-h-0"
                          style={active
                            ? { background: C.teal, color: C.header, borderColor: C.teal, fontWeight: 500 }
                            : { background: 'rgba(255,255,255,0.04)', color: C.textMuted, border: `0.5px solid rgba(255,255,255,0.15)` }}
                        >
                          {PILL_LABELS[mktKey]}
                        </button>
                      );
                    })}
                    {selectedMarket === null && (
                      <span className="text-[11px] ml-1" style={{ color: C.textMuted }}>
                        {t('aiInsights.autoDetected')}: {fuel.effectiveMarket}
                      </span>
                    )}
                  </div>
                </div>

                {/* Live price row */}
                <div className="flex items-center gap-2 flex-wrap text-[11px]">
                  <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ background: '#0F6E56' }} />
                  {fuelPricesLoading ? (
                    <span className="italic" style={{ color: C.textMuted }}>Loading prices…</span>
                  ) : (
                    <span style={{ color: C.textBody }}>
                      Current diesel: <strong style={{ color: C.textPrimary }}>{fuel.currencySymbol}{fuel.displayPricePerUnit.toFixed(2)}</strong>{fuel.priceLabel}
                    </span>
                  )}
                  {!useCustomPrice && fuelPrices && (() => {
                    const live = fuelPrices.source === 'live';
                    const partial = fuelPrices.source === 'partial';
                    const priceIndicatorColor = live ? C.greenText : partial ? C.amberText : C.textMuted;
                    const label = live ? 'Live' : partial ? 'Partial' : 'Estimate';
                    return (
                      <span className="inline-flex items-center gap-1 text-[10px] px-[7px] py-0.5 rounded-full" style={{ background: 'rgba(15,110,86,0.15)', color: '#4dd4a8', border: '0.5px solid rgba(15,110,86,0.3)' }}>
                        <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: priceIndicatorColor }} />
                        {label}
                        <span style={{ color: '#4dd4a8' }}>· {new Date(fuelPrices.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                    );
                  })()}
                  <button
                    onClick={() => setUseCustomPrice(!useCustomPrice)}
                    className="ml-auto text-[11px] underline inline-flex items-center gap-1"
                    style={{ color: C.teal }}
                  >
                    <Settings2 className="w-3 h-3" />
                    {useCustomPrice ? 'Use live price' : 'Edit manually'}
                  </button>
                </div>
                {useCustomPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm" style={{ color: C.textBody }}>{fuel.currencySymbol}</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={customFuelPrice}
                      onChange={(e) => setCustomFuelPrice(e.target.value)}
                      placeholder={fuel.livePricePerUnit.toFixed(2)}
                      className="w-28 h-8 text-sm rounded-md px-2 focus:outline-none focus:ring-1"
                      style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, color: C.textPrimary }}
                    />
                    <span className="text-sm" style={{ color: C.textMuted }}>per {fuel.fuelUnit === 'gallons' ? 'gallon' : 'liter'}</span>
                  </div>
                )}

                {/* Breakdown box */}
                <div className="rounded-[10px] p-[12px_14px] text-[12px]" style={{ background: 'rgba(255,255,255,0.04)', border: `0.5px solid rgba(255,255,255,0.08)` }}>
                  <div className="flex items-center gap-1.5 mb-3">
                    <Gauge className="w-3.5 h-3.5" style={{ color: C.teal }} />
                    <span className="text-[10px] uppercase tracking-[0.07em]" style={{ color: C.textMuted }}>{t('aiInsights.fuelCostBreakdown')}</span>
                  </div>
                  <div className="space-y-[4px]">
                    <div className="flex justify-between py-[4px]">
                      <span style={{ color: C.textMuted }}>Distance</span>
                      <span className="font-medium" style={{ color: C.textPrimary }}>{fuel.distanceDisplay}</span>
                    </div>
                    <div className="flex justify-between py-[4px]">
                      <span style={{ color: C.textMuted }}>Vehicle</span>
                      <span className="font-medium" style={{ color: C.textPrimary }}>{fuel.profile.label}</span>
                    </div>
                    <div className="flex justify-between items-center py-[4px]">
                      <span style={{ color: C.textMuted }}>Base efficiency</span>
                      <div className="flex items-center gap-1.5">
                        {useCustomEfficiency ? (
                          <>
                            <input
                              type="number"
                              min="1"
                              step="0.1"
                              value={customEfficiency}
                              onChange={e => setCustomEfficiency(e.target.value)}
                              className="w-16 text-right text-[12px] font-medium rounded px-1 py-0.5 border outline-none"
                              style={{ background: C.cardBg, borderColor: C.tealBright, color: C.textPrimary }}
                            />
                            <span className="text-[11px]" style={{ color: C.textMuted }}>{fuel.efficiencyUnit}</span>
                            <button
                              onClick={() => { setUseCustomEfficiency(false); setCustomEfficiency(''); }}
                              className="flex items-center gap-0.5 text-[11px] hover:opacity-80"
                              style={{ color: C.textMuted }}
                              title="Reset to default"
                            >
                              <RotateCcw className="w-2.5 h-2.5" />
                            </button>
                            <span className="text-[10px] px-1 py-0.5 rounded font-medium" style={{ background: 'rgba(0,212,255,0.12)', color: C.tealBright }}>custom</span>
                          </>
                        ) : (
                          <>
                            <span className="font-medium" style={{ color: C.textPrimary }}>{fuel.baseEfficiency} {fuel.efficiencyUnit}</span>
                            <button
                              onClick={() => { setCustomEfficiency(String(fuel.baseEfficiency)); setUseCustomEfficiency(true); }}
                              className="hover:opacity-70 transition-opacity"
                              title="Override base efficiency"
                              style={{ color: C.textMuted }}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-[4px]">
                      <span style={{ color: C.textMuted }}>Terrain-adjusted</span>
                      <span className="font-medium flex items-center gap-1" style={{ color: fuel.terrainPenaltyPct >= 10 ? C.amberText : C.textPrimary }}>
                        {fuel.adjEfficiency} {fuel.efficiencyUnit}
                        {fuel.terrainPenaltyPct >= 5 && <AlertTriangle className="w-3 h-3" style={{ color: C.amberText }} />}
                      </span>
                    </div>
                    <div className="flex justify-between py-[4px]">
                      <span style={{ color: C.textMuted }}>{t('aiInsights.fuelNeeded')}</span>
                      <span className="font-medium" style={{ color: C.textPrimary }}>{fuel.fuelNeeded} {fuel.fuelUnit}</span>
                    </div>
                    <div className="flex justify-between items-center py-[4px]">
                      <span style={{ color: C.textMuted }}>Price</span>
                      <span className="font-medium inline-flex items-center gap-1.5" style={{ color: C.textPrimary }}>
                        {fuel.currencySymbol}{fuel.displayPricePerUnit.toFixed(2)}/{fuel.fuelUnit === 'gallons' ? 'gal' : 'L'}
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(15,110,86,0.15)', color: '#4dd4a8' }}>{useCustomPrice ? 'custom' : 'live'}</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-3 mt-1" style={{ borderTop: `0.5px solid rgba(255,255,255,0.1)` }}>
                    <span className="text-[12px] font-medium uppercase" style={{ color: C.textPrimary }}>{t('aiInsights.estimatedCostLabel')}</span>
                    <span className="font-medium" style={{ color: C.teal, fontSize: '26px' }}>{fuel.currencySymbol}{fuel.totalCost.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width terrain penalty banner */}
            {fuel.terrainPenaltyPct > 0 && (() => {
              const pct = fuel.terrainPenaltyPct;
              const tone = pct < 10 ? C.greenText : pct < 20 ? C.orangeText : C.redText;
              const bg = pct < 10 ? 'rgba(15,110,86,0.12)' : pct < 20 ? 'rgba(216,90,48,0.12)' : 'rgba(163,45,45,0.12)';
              const bd = pct < 10 ? 'rgba(15,110,86,0.3)' : pct < 20 ? 'rgba(216,90,48,0.3)' : 'rgba(163,45,45,0.3)';
              return (
                <div className="rounded-lg px-4 py-3 mt-4 flex items-center gap-3" style={{ background: bg, border: `0.5px solid ${bd}` }}>
                  <TrendingUp className="w-5 h-5 shrink-0" style={{ color: tone }} />
                  <p className="text-[12.5px] font-medium" style={{ color: C.textBody }}>
                    <strong style={{ color: tone }}>{t('aiInsights.terrainPenalty')}: +{pct}% fuel usage</strong>
                    {pct >= 20 && ' — steep mountain route'}
                    {pct >= 10 && pct < 20 && ' — hilly route'}
                    {pct > 0 && pct < 10 && ' — mild hills'}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Route Synthesis timeline — checkpoints along the corridor (from route_optimization segments) */}
      {hasRoute && routeSegments.length > 0 && (
        <div className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
          <div className="px-5 py-4" style={{ background: C.header }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(0,212,255,0.12)' }}>
                <Route className="w-5 h-5" style={{ color: C.tealBright }} />
              </div>
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold leading-tight" style={{ color: C.textPrimary }}>{t('aiInsights.routeSynthesis')}</h2>
                <p className="text-xs truncate" style={{ color: C.textMuted }}>{segmentCount} checkpoints{segmentConfidence != null ? ` · ${Math.min(Math.round(segmentConfidence <= 1 ? segmentConfidence * 100 : segmentConfidence), 100)}% confidence` : ''} · {routeData.origin} → {routeData.destination}</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="relative pl-7">
              {/* vertical rail */}
              <div className="absolute top-1 bottom-1 w-px" style={{ left: '7px', background: C.borderStrong }} />

              {/* Departure */}
              <div className="relative pb-5">
                <div className="absolute rounded-full flex items-center justify-center text-[10px] font-bold" style={{ left: '-27px', top: '1px', width: '20px', height: '20px', background: '#E6F1FB', color: '#185FA5' }}>
                  0
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,201,177,0.15)', color: C.teal }}>0 km</span>
                  <span className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>{t('aiInsights.departureDot')} · {routeData.origin}</span>
                </div>
              </div>

              {/* Segment checkpoints */}
              {routeSegments.map((seg, idx) => {
                const tStatus = (seg.traffic?.status || '').toLowerCase();
                const eta = typeof seg.etaImpact === 'number' ? seg.etaImpact : 0;
                const isWarn = eta > 0 || tStatus === 'heavy' || tStatus === 'severe' || tStatus === 'congested';
                const isOk = !isWarn && eta <= 0 && (tStatus === 'smooth' || tStatus === 'light' || tStatus === 'free' || tStatus === 'clear' || tStatus === '');
                const dotBg = isWarn ? '#FAEEDA' : isOk ? '#EAF3DE' : 'rgba(24,95,165,0.18)';
                const dotColor = isWarn ? '#854F0B' : isOk ? '#3B6D11' : C.blueText;
                const dotChar = isWarn ? '!' : isOk ? '✓' : '·';
                return (
                  <div key={idx} className="relative pb-5">
                    <div className="absolute rounded-full flex items-center justify-center text-[10px] font-bold" style={{ left: '-27px', top: '1px', width: '20px', height: '20px', background: dotBg, color: dotColor }}>
                      {dotChar}
                    </div>
                    <div className="rounded-lg p-3" style={{ background: 'rgba(255,255,255,0.02)', border: `0.5px solid ${C.borderFaint}` }}>
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        {seg.kmMarker != null && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(24,95,165,0.18)', color: C.blueText }}>{seg.kmMarker} km</span>
                        )}
                        {seg.nearestLocation && (
                          <span className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>{seg.nearestLocation}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-x-4 gap-y-1 flex-wrap text-[12px]">
                        {seg.traffic?.status && (
                          <span className="inline-flex items-center gap-1" style={{ color: dotColor }}>
                            <Route className="w-3.5 h-3.5" />
                            {seg.traffic.status}{seg.traffic.description ? ` · ${seg.traffic.description}` : ''}
                          </span>
                        )}
                        {seg.weather?.condition && (
                          <span className="inline-flex items-center gap-1" style={{ color: C.textBody }}>
                            <Cloud className="w-3.5 h-3.5" style={{ color: C.blueText }} />
                            {seg.weather.condition}{seg.weather.temperature != null ? ` · ${seg.weather.temperature}°` : ''}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1" style={{ color: eta > 0 ? C.redText : eta < 0 ? C.greenText : C.textMuted }}>
                          <Clock className="w-3.5 h-3.5" />
                          {eta > 0 ? `+${eta} min` : eta < 0 ? `${eta} min` : 'On schedule'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Arrival + optional cost summary */}
              <div className="relative">
                <div className="absolute rounded-full flex items-center justify-center text-[10px] font-bold" style={{ left: '-27px', top: '1px', width: '20px', height: '20px', background: fuel ? '#E1F5EE' : '#EAF3DE', color: fuel ? '#0F6E56' : '#3B6D11' }}>
                  {fuel ? '$' : '✓'}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(15,110,86,0.18)', color: C.greenText }}>
                    {fuel ? `${fuel.distKm} km` : 'Arrival'}
                  </span>
                  <span className="text-[13px] font-semibold" style={{ color: C.textPrimary }}>{t('aiInsights.arrivalDot')} · {routeData.destination}</span>
                </div>
                {fuel && (
                  <div className="mt-2 rounded-lg p-3 flex items-center gap-5 flex-wrap" style={{ background: 'rgba(0,201,177,0.06)', border: `0.5px solid ${C.borderFaint}` }}>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: C.textMuted }}>{t('aiInsights.estFuelCost')}</div>
                      <div className="text-[15px] font-bold" style={{ color: C.teal }}>{fuel.currencySymbol}{fuel.totalCost.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: C.textMuted }}>{t('aiInsights.fuelNeeded')}</div>
                      <div className="text-[15px] font-bold" style={{ color: C.textPrimary }}>{fuel.fuelNeeded} {fuel.fuelUnit}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide" style={{ color: C.textMuted }}>{t('aiInsights.terrainPenalty')}</div>
                      <div className="text-[15px] font-bold" style={{ color: fuel.terrainPenaltyPct > 0 ? C.amberText : C.greenText }}>+{fuel.terrainPenaltyPct}%</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Additional smart recommendations — severity-grouped contextual insights — hidden per user request */}
      {false && hasRoute && contextualInsights && contextualInsights.insights?.length > 0 && (
      <div className="overflow-hidden" style={{ background: C.card, border: `0.5px solid ${C.border}`, borderRadius: 'var(--fm-radius-lg)' }}>
        <div className="px-5 py-4" style={{ background: C.header }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(15,110,86,0.22)' }}>
              <Target className="w-5 h-5" style={{ color: C.greenText }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold leading-tight" style={{ color: C.textPrimary }}>{t('aiInsights.additionalRecommendations', 'Additional smart recommendations')}</h2>
              <p className="text-xs truncate" style={{ color: C.textMuted }}>{t('aiInsights.smartRecommendationsDesc')}</p>
            </div>
          </div>
        </div>
        <div className="p-5">
          {insightsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 rounded w-3/4 mb-2" style={{ background: 'rgba(255,255,255,0.05)' }}></div>
                  <div className="h-3 rounded w-1/2" style={{ background: 'rgba(255,255,255,0.05)' }}></div>
                </div>
              ))}
            </div>
          ) : contextualInsights && contextualInsights.insights?.length > 0 ? (
            <div className="space-y-6">
              {/* Critical Insights */}
              {contextualInsights.insights.filter((i: ContextualInsight) => i.severity === 'critical').length > 0 && (
                <div className="pl-4" style={{ borderLeft: '2px solid #A32D2D' }}>
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: C.redText }}>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: '#A32D2D' }} />
                    <AlertTriangle className="w-4 h-4" />
                    {t('aiInsights.criticalAlerts')}
                  </h4>
                  <div className="space-y-4">
                    {contextualInsights.insights
                      .filter((i: ContextualInsight) => i.severity === 'critical')
                      .map((insight: ContextualInsight) => (
                        <InsightCard key={insight.id} insight={insight} />
                      ))}
                  </div>
                </div>
              )}

              {/* Warning Insights */}
              {contextualInsights.insights.filter((i: ContextualInsight) => i.severity === 'warning').length > 0 && (
                <div className="pl-4" style={{ borderLeft: '2px solid #B87517' }}>
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: C.amberText }}>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: '#B87517' }} />
                    <AlertTriangle className="w-4 h-4" />
                    {t('aiInsights.recommendations')}
                  </h4>
                  <div className="space-y-4">
                    {contextualInsights.insights
                      .filter((i: ContextualInsight) => i.severity === 'warning')
                      .map((insight: ContextualInsight) => (
                        <InsightCard key={insight.id} insight={insight} />
                      ))}
                  </div>
                </div>
              )}

              {/* Info Insights */}
              {contextualInsights.insights.filter((i: ContextualInsight) => i.severity === 'info').length > 0 && (
                <div className="pl-4" style={{ borderLeft: '2px solid #185FA5' }}>
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: C.blueText }}>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: '#185FA5' }} />
                    <CheckCircle className="w-4 h-4" />
                    {t('aiInsights.optimizations')}
                  </h4>
                  <div className="space-y-4">
                    {contextualInsights.insights
                      .filter((i: ContextualInsight) => i.severity === 'info')
                      .map((insight: ContextualInsight) => (
                        <InsightCard key={insight.id} insight={insight} />
                      ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 mx-auto mb-3" style={{ color: C.textMuted }} />
              <h3 className="text-lg font-medium mb-2" style={{ color: C.textPrimary }}>{t('aiInsights.noInsightsTitle')}</h3>
              <p className="mb-4" style={{ color: C.textBody }}>{t('aiInsights.noInsightsDesc')}</p>
              <Button 
                onClick={() => refreshInsights.mutate()}
                disabled={refreshInsights.isPending}
              >
                <Zap className="w-4 h-4 mr-2" />
                {t('aiInsights.refreshAnalysis')}
              </Button>
            </div>
          )}
        </div>
      </div>
      )}
      </div>
    </div>
  );
}