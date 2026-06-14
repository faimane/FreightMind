import React, { useState, useEffect } from 'react';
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
  Settings2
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
  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-l-red-500 bg-red-50';
      case 'warning':
        return 'border-l-orange-500 bg-orange-50';
      case 'info':
        return 'border-l-blue-500 bg-blue-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'info':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      default:
        return <CheckCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className={`p-5 border-l-4 rounded-lg transition-all hover:shadow-md ${getSeverityStyle(insight.severity)}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            {getSeverityIcon(insight.severity)}
            <h3 className="font-semibold text-lg text-gray-900">{insight.title}</h3>
            <Badge variant="default" className={`text-sm ${insight.severity === 'critical' ? 'bg-red-100 text-red-800' : insight.severity === 'warning' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
              {insight.type.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
          <p className="text-base text-gray-700 mb-4 leading-relaxed">{insight.description}</p>
          
          <div className="bg-white/70 p-4 rounded-md mb-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">{t('aiInsights.recommendation')}</h4>
            <p className="text-base text-blue-700 font-medium">{insight.recommendation}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
            <div>
              <span className="font-medium">{t('aiInsights.impact')}:</span><br />
              <span className="text-gray-800 text-base">{insight.impact}</span>
            </div>
            <div>
              <span className="font-medium">{t('aiInsights.etaChange')}:</span><br />
              <span className={`font-semibold text-base ${insight.eta_modifier > 0 ? 'text-red-600' : insight.eta_modifier < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {insight.eta_modifier > 0 ? '+' : ''}{insight.eta_modifier} {t('aiInsights.minutes')}
              </span>
            </div>
            <div>
              <span className="font-medium">{t('aiInsights.confidence')}:</span><br />
              <span className="text-gray-800 text-base">{Math.min(Math.round(insight.confidence <= 1 ? insight.confidence * 100 : insight.confidence), 100)}%</span>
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

  // Vehicle efficiency profiles
  const VEHICLE_PROFILES = {
    light_truck:  { label: 'Light Truck (<3.5t)',  liters_per_100km: 12,  mpg: 19.6 },
    medium_truck: { label: 'Medium Truck (3.5-7.5t)', liters_per_100km: 18, mpg: 13.1 },
    heavy_truck:  { label: 'Heavy Truck (>7.5t)',  liters_per_100km: 28,  mpg: 8.4  },
    van:          { label: 'Van / Small Vehicle',  liters_per_100km: 9,   mpg: 26.1 },
  };

  // Fetch fuel prices
  const { data: fuelPrices, isLoading: fuelPricesLoading } = useQuery<FuelPrices>({
    queryKey: ['/api/fuel-prices'],
    queryFn: async () => {
      const response = await fetch('/api/fuel-prices', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch fuel prices');
      return response.json();
    },
    staleTime: 6 * 60 * 60 * 1000, // 6 hours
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

  const { data: routeAnalysis, isLoading: routeAnalysisLoading } = useQuery({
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

  return (
    <div className="p-4 sm:p-6 min-h-screen" style={{ background: 'var(--theme-bg)' }}>
      <div className="space-y-3.5 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00D4FF]/10 flex items-center justify-center">
              <Brain className="w-6 h-6 text-[#00D4FF]" />
            </div>
            {t('aiInsights.title')}
          </h1>
          <p className="text-gray-600 dark:text-[#8BA3BE] mt-1 ml-1">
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

          <div style={{ width: '1px', height: '16px', background: 'rgba(0,212,255,0.15)' }} />

          {/* Refresh */}
          <button
            onClick={() => refreshInsights.mutate()}
            disabled={refreshInsights.isPending}
            title="Refresh Insights"
            style={{ border: 'none', background: 'transparent', color: 'var(--fm-cta)', width: '32px', height: '28px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: refreshInsights.isPending ? 0.6 : 1 }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,201,177,0.12)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <RefreshCw size={14} className={refreshInsights.isPending ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>
      {/* Location and Route Controls */}
      <Card style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-[15px]" style={{ color: 'var(--theme-text)' }}>
            <MapPin className="w-4 h-4" style={{ color: 'var(--theme-cta)' }} />
            {t('aiInsights.locationRouteConfig')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <AddressAutocomplete
                id="monitor-location"
                label={t('aiInsights.monitorLocation')}
                value={selectedLocation}
                onChange={(value) => {
                  console.log('Monitor location changed:', value);
                  setSelectedLocation(value);
                }}
                placeholder={t('aiInsights.monitorLocationPlaceholder')}
                className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500">{t('aiInsights.realTimeMonitoring')}</p>
            </div>
            <div className="space-y-1">
              <AddressAutocomplete
                id="route-origin"
                label={t('aiInsights.routeOrigin')}
                value={routeData.origin}
                onChange={(value) => {
                  console.log('Route origin changed:', value);
                  setRouteData(prev => ({ ...prev, origin: value }));
                }}
                placeholder={t('aiInsights.routeOriginPlaceholder')}
                className="w-full transition-all duration-200 focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-500">{t('aiInsights.startingPoint')}</p>
            </div>
            <div className="space-y-1">
              <AddressAutocomplete
                id="route-destination"
                label={t('aiInsights.routeDestination')}
                value={routeData.destination}
                onChange={(value) => {
                  console.log('Route destination changed:', value);
                  setRouteData(prev => ({ ...prev, destination: value }));
                }}
                placeholder={t('aiInsights.routeDestinationPlaceholder')}
                className="w-full transition-all duration-200 focus:ring-2 focus:ring-orange-500"
              />
              <p className="text-xs text-gray-500">{t('aiInsights.finalDestination')}</p>
            </div>
          </div>
          
          {/* Route Type Selection */}
          <div className="mt-6">
            <Label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
              <Route className="w-4 h-4" />
              {t('aiInsights.routeTypeSelection')}
            </Label>
            <div className="flex gap-4">
              <div 
                className={`flex items-center space-x-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  routeType === 'highway' 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setRouteType('highway')}
              >
                <input
                  type="radio"
                  id="highway"
                  name="routeType"
                  checked={routeType === 'highway'}
                  onChange={() => setRouteType('highway')}
                  className="w-4 h-4 text-blue-600"
                />
                <label htmlFor="highway" className="cursor-pointer">
                  <div className="font-medium">{t('aiInsights.highwayRoute')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.highwayRouteDesc')}
                  </div>
                </label>
              </div>
              
              <div 
                className={`flex items-center space-x-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  routeType === 'normal' 
                    ? 'border-green-500 bg-green-50 text-green-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setRouteType('normal')}
              >
                <input
                  type="radio"
                  id="normal"
                  name="routeType"
                  checked={routeType === 'normal'}
                  onChange={() => setRouteType('normal')}
                  className="w-4 h-4 text-green-600"
                />
                <label htmlFor="normal" className="cursor-pointer">
                  <div className="font-medium">{t('aiInsights.normalRoute')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.normalRouteDesc')}
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          {/* Transport Mode Selection */}
          <div className="mt-6">
            <Label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
              <Truck className="w-4 h-4" />
              {t('aiInsights.transportModeSelection')}
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div 
                className={`flex flex-col items-center space-y-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  transportMode === 'auto' 
                    ? 'border-purple-500 bg-purple-50 text-purple-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setTransportMode('auto')}
              >
                <input
                  type="radio"
                  id="auto-mode"
                  name="transportMode"
                  checked={transportMode === 'auto'}
                  onChange={() => setTransportMode('auto')}
                  className="w-4 h-4 text-purple-600"
                />
                <Brain className="w-6 h-6" />
                <label htmlFor="auto-mode" className="cursor-pointer text-center">
                  <div className="font-medium text-sm">{t('aiInsights.autoMode')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.autoModeDesc')}
                  </div>
                </label>
              </div>
              
              <div 
                className={`flex flex-col items-center space-y-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  transportMode === 'air' 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setTransportMode('air')}
              >
                <input
                  type="radio"
                  id="air-mode"
                  name="transportMode"
                  checked={transportMode === 'air'}
                  onChange={() => setTransportMode('air')}
                  className="w-4 h-4 text-blue-600"
                />
                <Plane className="w-6 h-6" />
                <label htmlFor="air-mode" className="cursor-pointer text-center">
                  <div className="font-medium text-sm">{t('aiInsights.airFreight')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.airFreightDesc')}
                  </div>
                </label>
              </div>
              
              <div 
                className={`flex flex-col items-center space-y-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  transportMode === 'sea' 
                    ? 'border-cyan-500 bg-cyan-50 text-cyan-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setTransportMode('sea')}
              >
                <input
                  type="radio"
                  id="sea-mode"
                  name="transportMode"
                  checked={transportMode === 'sea'}
                  onChange={() => setTransportMode('sea')}
                  className="w-4 h-4 text-cyan-600"
                />
                <Ship className="w-6 h-6" />
                <label htmlFor="sea-mode" className="cursor-pointer text-center">
                  <div className="font-medium text-sm">{t('aiInsights.seaFreight')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.seaFreightDesc')}
                  </div>
                </label>
              </div>
              
              <div 
                className={`flex flex-col items-center space-y-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  transportMode === 'ground' 
                    ? 'border-green-500 bg-green-50 text-green-700' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => setTransportMode('ground')}
              >
                <input
                  type="radio"
                  id="ground-mode"
                  name="transportMode"
                  checked={transportMode === 'ground'}
                  onChange={() => setTransportMode('ground')}
                  className="w-4 h-4 text-green-600"
                />
                <Car className="w-6 h-6" />
                <label htmlFor="ground-mode" className="cursor-pointer text-center">
                  <div className="font-medium text-sm">{t('aiInsights.groundFreight')}</div>
                  <div className="text-xs text-gray-500">
                    {t('aiInsights.groundFreightDesc')}
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          {/* Cargo Weight */}
          <div className="mt-6">
            <Label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
              <Truck className="w-4 h-4" />
              {t('aiInsights.cargoWeight', 'Cargo Weight (kg)')}
              <span className="text-xs text-gray-400 ml-2">({t('aiInsights.optional', 'Optional')})</span>
            </Label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="w-full sm:w-auto">
                <Input
                  type="number"
                  id="cargo-weight"
                  value={cargoWeight}
                  onChange={(e) => setCargoWeight(e.target.value)}
                  min="0"
                  step="0.1"
                  placeholder="e.g. 500"
                  className="w-full sm:w-48 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('aiInsights.cargoWeightDesc', 'Used for cost and carbon footprint calculations')}
                </p>
              </div>
              {cargoWeight && parseFloat(cargoWeight) > 0 && (
                <Badge className="bg-blue-50 text-blue-700 border border-blue-200">
                  <Truck className="w-3 h-3 mr-1" />
                  {parseFloat(cargoWeight).toLocaleString()} kg
                </Badge>
              )}
            </div>
            {weightOptimization?.optimization && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-green-700">
                    ${weightOptimization.optimization.costAnalysis?.total?.toLocaleString() ?? 
                      weightOptimization.optimization.recommendedRoute?.[0]?.estimatedCost?.toLocaleString() ?? '—'}
                  </div>
                  <div className="text-xs text-green-600">{t('aiInsights.estimatedCost', 'Est. Cost (USD)')}</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-blue-700">
                    {weightOptimization.optimization.environmentalImpact?.totalCO2 ?? 
                     weightOptimization.optimization.recommendedRoute?.[0]?.carbonFootprint ?? '—'} kg CO₂
                  </div>
                  <div className="text-xs text-blue-600">{t('aiInsights.carbonFootprint', 'Carbon Footprint')}</div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-purple-700">
                    {weightOptimization.optimization.environmentalImpact?.ecoRating ?? '—'}
                  </div>
                  <div className="text-xs text-purple-600">{t('aiInsights.ecoRating', 'Eco Rating')}</div>
                </div>
              </div>
            )}
            {weightOptLoading && cargoWeight && parseFloat(cargoWeight) > 0 && routeData.origin && routeData.destination && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500" />
                {t('aiInsights.calculatingCost', 'Calculating cost and carbon estimate...')}
              </div>
            )}
          </div>

          {/* Optional Future Date Planning */}
          <div className="mt-6">
            <Label className="text-sm font-medium text-gray-700 mb-3 block flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              {t('aiInsights.futureDatePlanning', 'Future Date Planning')}
              <span className="text-xs text-gray-400 ml-2">({t('aiInsights.optional', 'Optional')})</span>
            </Label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="w-full sm:w-auto">
                <Input
                  type="date"
                  id="planned-date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  max={new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  className="w-full sm:w-48 transition-all duration-200 focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('aiInsights.futureDateDesc', 'Select a date for weather forecasts (up to 5 days ahead)')}
                </p>
              </div>
              {plannedDate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPlannedDate('')}
                  className="text-gray-500 hover:text-gray-700"
                >
                  {t('aiInsights.clearDate', 'Clear Date')}
                </Button>
              )}
              {plannedDate && (
                <Badge variant="default" className="bg-purple-50 text-purple-700 border-purple-200">
                  <CalendarDays className="w-3 h-3 mr-1" />
                  {t('aiInsights.forecastMode', 'Forecast Mode')}
                </Badge>
              )}
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Brain className="w-4 h-4 text-blue-600" />
                {plannedDate && (
                  <span className="text-purple-600 font-medium">
                    {t('aiInsights.planningFor', 'Planning for')}: {new Date(plannedDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                <Button 
                  onClick={() => downloadPDFReport.mutate()}
                  disabled={downloadPDFReport.isPending || !contextualInsights?.insights?.length}
                  size="sm"
                  variant="outline"
                  className="transition-all duration-200 w-full sm:w-auto min-h-[40px]"
                >
                  <Download className={`w-4 h-4 mr-2 ${downloadPDFReport.isPending ? 'animate-pulse' : ''}`} />
                  <span className="hidden sm:inline">{downloadPDFReport.isPending ? t('aiInsights.downloadingReport') : t('aiInsights.downloadReport')}</span>
                  <span className="sm:hidden">Report</span>
                </Button>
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
                  className="w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 rounded-md px-4 text-[13px] font-medium transition-all duration-200 disabled:opacity-50"
                  style={{ background: '#0B1629', color: '#00D4FF' }}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${refreshInsights.isPending ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">{t('aiInsights.refreshData')}</span>
                  <span className="sm:hidden">Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Route Brief — surgical route-specific corridor analysis */}
      {(routeData.origin && routeData.destination && routeData.origin.trim().length >= 3 && routeData.destination.trim().length >= 3) && (
        <div className="overflow-hidden" style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
          {/* Navy header bar */}
          <div className="flex items-center gap-3 px-5 py-4" style={{ background: '#0B1629' }}>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(0,212,255,0.12)' }}>
              <Brain className="w-5 h-5" style={{ color: '#00D4FF' }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-white leading-tight">AI Route Brief</h2>
              <p className="text-xs truncate" style={{ color: '#8BA3BE' }}>{routeData.origin} → {routeData.destination}</p>
            </div>
            {routeAnalysis?.cached && (
              <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0" style={{ background: 'rgba(0,201,177,0.15)', color: '#00C9B1' }}>
                <CheckCircle className="w-3 h-3" /> cached
              </span>
            )}
          </div>
          <div className="p-5">
            {routeAnalysisLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="flex items-center gap-2 text-sm mb-2" style={{ color: 'var(--theme-cta)' }}>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing {routeData.origin} → {routeData.destination}…</span>
                </div>
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-4 rounded" style={{ width: `${75 + i * 5}%`, background: 'var(--theme-card-hover)' }} />
                ))}
              </div>
            ) : routeAnalysis?.validationFailed ? (
              <div className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(184,117,23,0.10)', border: '1px solid rgba(184,117,23,0.3)' }}>
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#B87517' }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: '#B87517' }}>Analysis not available for this route</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--theme-text-body)' }}>{routeAnalysis.error || 'Insufficient corridor-specific data to generate surgical recommendations.'}</p>
                </div>
              </div>
            ) : routeAnalysis?.analysis ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {routeAnalysis.analysis.split('\n\n').filter((p: string) => p.trim()).map((paragraph: string, idx: number) => {
                    const icons = [Route, Truck, Fuel, Clock, TrendingUp, AlertTriangle];
                    const Icon = icons[idx % icons.length];
                    const isCritical = /hazmat|prohibit|forbidden|danger|closure|strike|theft/i.test(paragraph);
                    const isWarning = /caution|delay|congest|peak|avoid|restriction/i.test(paragraph);
                    const accents = ['#185FA5', '#B87517', '#0F6E56', '#D85A30'];
                    const accent = isCritical ? '#A32D2D' : isWarning ? '#B87517' : accents[idx % accents.length];
                    return (
                      <div key={idx} className="flex gap-3 p-3 rounded-lg h-full" style={{ background: 'var(--theme-card-hover)', borderLeft: `3px solid ${accent}` }}>
                        <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accent }} />
                        <p className="text-[13px] leading-relaxed" style={{ color: 'var(--theme-text-body)' }}>{paragraph.trim()}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-2" style={{ borderTop: '0.5px solid var(--theme-border)' }}>
                  <span className="text-xs flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
                    <Clock className="w-3 h-3" />
                    {routeAnalysis.generatedAt ? `Generated ${new Date(routeAnalysis.generatedAt).toLocaleTimeString()}` : 'AI-powered analysis'}
                  </span>
                  <button
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/ai/route-analysis', routeData.origin, routeData.destination, vehicleType, transportMode] })}
                    className="text-xs hover:underline flex items-center gap-1"
                    style={{ color: 'var(--theme-cta)' }}
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--theme-text-muted)' }}>
                Enter a route above to generate surgical corridor-specific analysis.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Real-time Context Cards */}
      <div className="grid lg:grid-cols-3 gap-3.5">
        {/* Conditional Analysis Card - Elevation for ground/auto, Airport/Harbor for air/sea */}
        <Card className={`order-3 ${
          (() => {
            const elevationInsight = contextualInsights?.insights?.find((insight: ContextualInsight) => insight.type === 'elevation');
            return elevationInsight ? (
              elevationInsight.elevationData?.routeProfile === 'uphill-dominant' ? 'border-2 border-red-500 shadow-lg shadow-red-100' :
              elevationInsight.elevationData?.routeProfile === 'downhill-dominant' ? 'border-2 border-green-500 shadow-lg shadow-green-100' :
              ''
            ) : '';
          })()
        }`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {transportMode === 'air' ? (
                <>
                  <Plane className="w-5 h-5 text-blue-600" />
                  {t('aiInsights.airportAnalysis')}
                </>
              ) : transportMode === 'sea' ? (
                <>
                  <Ship className="w-5 h-5 text-cyan-600" />
                  {t('aiInsights.harborAnalysis')}
                </>
              ) : (
                <>
                  <TrendingUp className={
                    (() => {
                      const elevationInsight = contextualInsights?.insights?.find((insight: ContextualInsight) => insight.type === 'elevation');
                      return elevationInsight?.elevationData?.routeProfile === 'uphill-dominant' ? 'w-5 h-5 text-red-600' :
                             elevationInsight?.elevationData?.routeProfile === 'downhill-dominant' ? 'w-5 h-5 text-green-600' :
                             'w-5 h-5 text-gray-600';
                    })()
                  } />
                  {t('aiInsights.elevationAnalysis')}
                </>
              )}
            </CardTitle>
            <CardDescription className="text-base">{routeData.origin} → {routeData.destination}</CardDescription>
          </CardHeader>
          <CardContent>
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
              // Elevation Loading State
              (<div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>)
            ) : (() => {
              // Get elevation insight from contextual insights response
              const elevationInsight = contextualInsights?.insights?.find((insight: ContextualInsight) => insight.type === 'elevation');
              const routeInsight = contextualInsights?.insights?.find((insight: any) => insight.route?.totalDistance || insight.route?.distance);
              
              // For sea/air modes, show distance even if elevation insight is minimal  
              const hasDistanceData = routeInsight?.route?.totalDistance || routeInsight?.route?.distance || elevationInsight?.elevationData?.totalDistance;
              
              return (elevationInsight || hasDistanceData) ? (
                // Elevation Analysis Content from contextual insights  
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <div className="text-lg font-semibold text-blue-700">
                        {(() => {
                          const routeInsight = contextualInsights?.insights?.find((i: any) => i.route?.totalDistance || i.route?.distance);
                          const distance = elevationAnalysis?.totalDistance || routeInsight?.route?.totalDistance || routeInsight?.route?.distance || elevationInsight?.elevationData?.totalDistance;
                          return distance ? `${distance}` : '...';
                        })()} km
                      </div>
                      <div className="text-sm text-blue-600 mt-1">{t('aiInsights.distance')}</div>
                      <div className="text-xs text-blue-500">
                        {'Driving route'}
                      </div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                      <div className="text-lg font-semibold text-purple-700">
                        {elevationInsight?.elevationData?.maxElevation != null
                            ? `${elevationInsight.elevationData.maxElevation} m`
                            : elevationAnalysis?.maxElevation != null
                              ? `${elevationAnalysis.maxElevation} m`
                              : '...'
                        }
                      </div>
                      <div className="text-sm text-purple-600 mt-1">Max Elevation</div>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                      <div className="text-lg font-semibold text-red-700">
                        {`+${elevationInsight?.elevationData?.totalElevationGain || 0} m`}
                      </div>
                      <div className="text-sm text-red-600 mt-1">{t('aiInsights.elevationGain')}</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                      <div className="text-lg font-semibold text-green-700">
                        {`-${elevationInsight?.elevationData?.totalElevationLoss || 0} m`}
                      </div>
                      <div className="text-sm text-green-600 mt-1">{t('aiInsights.elevationLoss')}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-gray-700">{t('aiInsights.routeType')}:</span>
                      <Badge 
                        variant={
                          elevationInsight?.elevationData?.routeProfile === 'uphill-dominant' ? 'warning' :
                          elevationInsight?.elevationData?.routeProfile === 'downhill-dominant' ? 'success' : 'default'
                        } 
                        className="ml-2"
                      >
                        {elevationInsight?.elevationData?.routeProfile?.replace('-', ' ') || 'balanced'}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg font-semibold">
                    <p className="text-base font-medium text-gray-700 mb-2">
                      {t('aiInsights.fuelEfficiencyInsight', 'Fuel Efficiency Insight')}:
                    </p>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {elevationInsight?.recommendation || 'Route analysis completed successfully.'}
                    </p>
                  </div>
                </div>
              ) : (
                // No Elevation Data
                <div className="text-center py-4">
                  <p className="text-gray-500 text-base">{t('aiInsights.noElevationData')}</p>
                  <p className="text-sm text-gray-400">{t('aiInsights.checkRouteAddresses')}</p>
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Weather + Air Quality (environmental context) */}
        <Card className="order-1" style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-[15px]" style={{ color: 'var(--theme-text)' }}>
              {weatherData && getWeatherIcon(weatherData.description)}
              {t('aiInsights.weatherConditions')}
            </CardTitle>
            <CardDescription>{selectedLocation}</CardDescription>
          </CardHeader>
          <CardContent>
            {weatherLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 rounded w-3/4" style={{ background: 'var(--theme-card-hover)' }}></div>
                <div className="h-4 rounded w-1/2" style={{ background: 'var(--theme-card-hover)' }}></div>
              </div>
            ) : weatherData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold" style={{ color: 'var(--theme-accent)' }}>{weatherData.temperature}°C</span>
                  <Badge variant={weatherData.riskLevel === 'high' ? 'warning' : 'default'} className="text-sm">
{t('aiInsights.riskLevel', { level: t(`aiInsights.risk.${weatherData.riskLevel}`) })}
                  </Badge>
                </div>
                <p className="text-base font-semibold capitalize" style={{ color: 'var(--theme-text-body)' }}>{weatherData.description}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1" style={{ color: 'var(--theme-text-body)' }}>
                    <Wind className="w-3 h-3" style={{ color: 'var(--theme-accent)' }} />
                    <span className="font-medium">{weatherData.windSpeed} km/h</span>
                  </div>
                  <div className="flex items-center gap-1" style={{ color: 'var(--theme-text-body)' }}>
                    <Droplets className="w-3 h-3" style={{ color: 'var(--theme-accent)' }} />
                    <span className="font-medium">{weatherData.humidity}%</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-base" style={{ color: 'var(--theme-text-muted)' }}>{t('aiInsights.noWeatherData')}</p>
            )}

            {/* Air Quality — folded into environmental context */}
            <div className="mt-4 pt-4" style={{ borderTop: '0.5px solid var(--theme-border)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4" style={{ color: '#854F0B' }} />
                <span className="text-[13px] font-semibold" style={{ color: 'var(--theme-text)' }}>{t('aiInsights.airQualityIndex')}</span>
              </div>
              {aqiLoading ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-4 rounded w-3/4" style={{ background: 'var(--theme-card-hover)' }}></div>
                  <div className="h-4 rounded w-1/2" style={{ background: 'var(--theme-card-hover)' }}></div>
                </div>
              ) : airQualityData ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold" style={{ color: 'var(--theme-text)' }}>{airQualityData.aqi}</span>
                    <div className={`w-4 h-4 rounded-full ${getAQIColor(airQualityData.aqi)}`}></div>
                  </div>
                  <p className="text-base" style={{ color: 'var(--theme-text-body)' }}>{airQualityData.category}</p>
                  <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{airQualityData.healthAdvice}</p>
                  <div className="grid grid-cols-2 gap-1 text-sm" style={{ color: 'var(--theme-text-body)' }}>
                    <div>PM2.5: {airQualityData.pm25}</div>
                    <div>PM10: {airQualityData.pm10}</div>
                  </div>
                </div>
              ) : (
                <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{t('aiInsights.noAirQualityData')}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Traffic Conditions */}
        <Card className="order-2" style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-[15px]" style={{ color: 'var(--theme-text)' }}>
              <Route className="w-4 h-4" style={{ color: '#D85A30' }} />
              {t('aiInsights.trafficAnalysis')}
            </CardTitle>
            <CardDescription>{routeData.origin} → {routeData.destination}</CardDescription>
          </CardHeader>
          <CardContent>
            {trafficLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 rounded w-3/4" style={{ background: 'var(--theme-card-hover)' }}></div>
                <div className="h-4 rounded w-1/2" style={{ background: 'var(--theme-card-hover)' }}></div>
              </div>
            ) : trafficData ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge className={`${getTrafficColor(trafficData.congestionLevel)} text-sm`}>
                    {t(`aiInsights.traffic.${trafficData.congestionLevel}`)} {t('aiInsights.traffic.label')}
                  </Badge>
                  <span className="text-base font-medium" style={{ color: 'var(--theme-text-body)' }}>
                    +{trafficData.estimatedDelay}{t('aiInsights.minutesDelay')}
                  </span>
                </div>
                <div className="text-base space-y-2" style={{ color: 'var(--theme-text-body)' }}>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" style={{ color: 'var(--theme-accent)' }} />
                    <span className="font-medium">{t('aiInsights.travelTime')}: {Math.floor(trafficData.travelTime / 60)}h {trafficData.travelTime % 60}m</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5" style={{ color: 'var(--theme-accent)' }} />
                    <span className="font-medium">{t('aiInsights.speedReduction')}: {trafficData.speedReduction}%</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-base" style={{ color: 'var(--theme-text-muted)' }}>{t('aiInsights.noTrafficData')}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fuel Cost Estimate — ground/auto transport only, needs elevation data */}
      {elevationAnalysis && elevationAnalysis.totalDistance > 0 && (
        <Card className="overflow-hidden" style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
          <div className="px-5 py-4" style={{ background: '#0B1629' }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(0,201,177,0.12)' }}>
                  <Fuel className="w-5 h-5" style={{ color: '#00C9B1' }} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-white leading-tight">Fuel Cost Estimate</h2>
                  <p className="text-xs truncate" style={{ color: '#8BA3BE' }}>{routeData.origin} → {routeData.destination}</p>
                </div>
              </div>
              {/* Unit system toggle */}
              <div className="flex items-center gap-1 rounded-lg p-1 self-start sm:self-auto" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <button
                  onClick={() => setUnitSystem('metric')}
                  className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
                  style={unitSystem === 'metric' ? { background: '#00C9B1', color: '#0B1629' } : { color: '#8BA3BE' }}
                >
                  Metric (km/L)
                </button>
                <button
                  onClick={() => setUnitSystem('imperial')}
                  className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
                  style={unitSystem === 'imperial' ? { background: '#00C9B1', color: '#0B1629' } : { color: '#8BA3BE' }}
                >
                  Imperial (MPG)
                </button>
              </div>
            </div>
          </div>
          <CardContent className="pt-5">
            {(() => {
              const terrainMult = elevationAnalysis.terrainMultiplier ?? 1.0;
              const distKm = elevationAnalysis.totalDistance;
              const profile = VEHICLE_PROFILES[vehicleType];

              // Auto-detect market from country / currency (same logic as before)
              const cc = userData?.countryCode || '';
              const currency = userData?.currencyPreference || 'USD';
              let autoMarket: 'US' | 'EU' | 'UK' | 'AU';
              if (unitSystem === 'imperial') autoMarket = 'US';
              else if (cc === '+44' || currency === 'GBP') autoMarket = 'UK';
              else if (cc === '+61' || currency === 'AUD') autoMarket = 'AU';
              else if (currency === 'EUR' || ['+33','+49','+34','+39','+31','+32','+351','+353'].includes(cc)) autoMarket = 'EU';
              else autoMarket = 'US';
              const effectiveMarket = selectedMarket ?? autoMarket;

              // Fuel quantity — unit driven by market: US → gallons, all others → liters
              const isImperial = effectiveMarket === 'US';
              let fuelNeeded: number, baseEfficiency: number, adjEfficiency: number, efficiencyUnit: string, distanceDisplay: string, fuelUnit: string;
              if (isImperial) {
                const distMiles = distKm / 1.60934;
                baseEfficiency = profile.mpg;
                adjEfficiency = Math.round((profile.mpg / terrainMult) * 10) / 10;
                fuelNeeded = Math.round((distMiles / adjEfficiency) * 10) / 10;
                fuelUnit = 'gallons'; efficiencyUnit = 'MPG';
                distanceDisplay = `${Math.round(distMiles)} mi (${distKm} km)`;
              } else {
                baseEfficiency = profile.liters_per_100km;
                adjEfficiency = Math.round(profile.liters_per_100km * terrainMult * 10) / 10;
                fuelNeeded = Math.round((distKm / 100) * adjEfficiency * 10) / 10;
                fuelUnit = 'liters'; efficiencyUnit = 'L/100km';
                distanceDisplay = `${distKm} km`;
              }

              // Market price table
              const MARKET_CONFIG = {
                US: { price: fuelPrices?.us_diesel_per_gallon ?? 5.40, symbol: '$',  label: '/gal (US avg)' },
                EU: { price: fuelPrices?.eu_diesel_per_liter  ?? 1.65, symbol: '€',  label: '/L (EU avg)'  },
                UK: { price: fuelPrices?.uk_diesel_per_liter  ?? 1.55, symbol: '£',  label: '/L (UK avg)'  },
                AU: { price: fuelPrices?.au_diesel_per_liter  ?? 2.10, symbol: 'A$', label: '/L (AU avg)'  },
              } as const;
              const { price: livePricePerUnit, symbol: currencySymbol, label: priceLabel } = MARKET_CONFIG[effectiveMarket];

              const activePricePerUnit = useCustomPrice && customFuelPrice ? (parseFloat(customFuelPrice) || livePricePerUnit) : livePricePerUnit;
              const totalCost = Math.round(fuelNeeded * activePricePerUnit * 100) / 100;
              const terrainPenaltyPct = Math.round((terrainMult - 1) * 100);
              const penaltyColor = terrainPenaltyPct < 10 ? 'text-green-700' : terrainPenaltyPct < 20 ? 'text-orange-600' : 'text-red-600';
              const penaltyBorderColor = terrainPenaltyPct < 10 ? 'border-green-300 bg-green-50' : terrainPenaltyPct < 20 ? 'border-orange-300 bg-orange-50' : 'border-red-300 bg-red-50';

              return (
                <div className="space-y-4">
                  {/* Vehicle type selector */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium" style={{ color: 'var(--theme-text-body)' }}>Vehicle Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.entries(VEHICLE_PROFILES) as [keyof typeof VEHICLE_PROFILES, typeof VEHICLE_PROFILES[keyof typeof VEHICLE_PROFILES]][]).map(([key, vp]) => {
                        const active = vehicleType === key;
                        return (
                        <button
                          key={key}
                          onClick={() => setVehicleType(key)}
                          className="px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left"
                          style={active
                            ? { background: 'rgba(0,201,177,0.12)', borderColor: 'var(--theme-cta)', color: 'var(--theme-cta)' }
                            : { background: 'var(--theme-card-hover)', borderColor: 'var(--theme-border)', color: 'var(--theme-text-body)' }}
                        >
                          {vp.label}
                        </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Market switcher pills */}
                  <div className="space-y-1">
                    <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>Select market</p>
                    <div className="flex gap-1.5 flex-wrap items-center">
                      <button
                        onClick={() => setSelectedMarket(null)}
                        className="px-2.5 py-1 rounded-full text-xs font-medium border transition-colors"
                        style={selectedMarket === null
                          ? { background: '#00C9B1', color: '#0B1629', borderColor: '#00C9B1' }
                          : { background: 'transparent', color: 'var(--theme-text-muted)', borderColor: 'var(--theme-border)' }}
                      >
                        Auto
                      </button>
                      {(['US', 'EU', 'UK', 'AU'] as const).map((mktKey) => {
                        const PILL_LABELS = { US: 'US $/gal', EU: 'EU €/L', UK: 'UK £/L', AU: 'AU A$/L' } as const;
                        const active = selectedMarket === mktKey;
                        return (
                          <button
                            key={mktKey}
                            onClick={() => setSelectedMarket(mktKey)}
                            className="px-2.5 py-1 rounded-full text-xs font-medium border transition-colors"
                            style={active
                              ? { background: '#00C9B1', color: '#0B1629', borderColor: '#00C9B1' }
                              : { background: 'transparent', color: 'var(--theme-text-muted)', borderColor: 'var(--theme-border)' }}
                          >
                            {PILL_LABELS[mktKey]}
                          </button>
                        );
                      })}
                      {selectedMarket === null && (
                        <span className="text-[11px] ml-1" style={{ color: 'var(--theme-text-muted)' }}>
                          Auto-detected: {effectiveMarket}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Fuel price row */}
                  <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                    <span style={{ color: 'var(--theme-text-body)' }}>
                      {fuelPricesLoading ? (
                        <span className="italic" style={{ color: 'var(--theme-text-muted)' }}>Loading prices…</span>
                      ) : (
                        <>
                          Current diesel: <strong style={{ color: 'var(--theme-text)' }}>{currencySymbol}{activePricePerUnit.toFixed(2)}</strong>{priceLabel}
                          {!useCustomPrice && fuelPrices && (
                            <span className="ml-1 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                              · {fuelPrices.source === 'live' ? 'Live' : fuelPrices.source === 'partial' ? 'Partial' : 'Estimate'}
                              · {new Date(fuelPrices.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </>
                      )}
                    </span>
                    <button
                      onClick={() => setUseCustomPrice(!useCustomPrice)}
                      className="text-xs underline flex items-center gap-1"
                      style={{ color: 'var(--theme-cta)' }}
                    >
                      <Settings2 className="w-3 h-3" />
                      {useCustomPrice ? 'Use live price' : 'Edit manually'}
                    </button>
                  </div>

                  {useCustomPrice && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: 'var(--theme-text-body)' }}>{currencySymbol}</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={customFuelPrice}
                        onChange={(e) => setCustomFuelPrice(e.target.value)}
                        placeholder={livePricePerUnit.toFixed(2)}
                        className="w-28 h-8 text-sm rounded-md px-2 focus:outline-none focus:ring-1"
                        style={{ background: 'var(--theme-input-bg)', border: '1px solid var(--theme-border)', color: 'var(--theme-text)' }}
                      />
                      <span className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>per {fuelUnit === 'gallons' ? 'gallon' : 'liter'}</span>
                    </div>
                  )}

                  {/* Summary card */}
                  <div className="border rounded-lg overflow-hidden text-sm">
                    <div className="bg-[#0B1629] text-white px-4 py-2 text-sm font-semibold tracking-wider flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-[#00C9B1]" />
                      FUEL COST BREAKDOWN
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Distance</span>
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{distanceDisplay}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Vehicle</span>
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{profile.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Base efficiency</span>
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{baseEfficiency} {efficiencyUnit}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Terrain-adjusted</span>
                        <span className="font-medium flex items-center gap-1" style={{ color: terrainPenaltyPct >= 10 ? '#D85A30' : 'var(--theme-text)' }}>
                          {adjEfficiency} {efficiencyUnit}
                          {terrainPenaltyPct >= 5 && <span>⚠️</span>}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Fuel needed</span>
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{fuelNeeded} {fuelUnit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Price</span>
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>
                          {currencySymbol}{activePricePerUnit.toFixed(2)}/{fuelUnit === 'gallons' ? 'gal' : 'L'}
                          <span className="text-xs ml-1" style={{ color: 'var(--theme-text-muted)' }}>{useCustomPrice ? '(custom)' : '(live)'}</span>
                        </span>
                      </div>
                      <div className="pt-3 mt-1 flex justify-between items-center" style={{ borderTop: '0.5px solid var(--theme-border)' }}>
                        <span className="font-bold text-base" style={{ color: 'var(--theme-text)' }}>ESTIMATED COST</span>
                        <span className="font-bold text-2xl text-[#00C9B1]">{currencySymbol}{totalCost.toFixed(2)}</span>
                      </div>
                      {terrainPenaltyPct > 0 && (
                        <div className={`border rounded-md px-3 py-2 text-sm font-medium mt-1 ${penaltyBorderColor} ${penaltyColor}`}>
                          Terrain penalty: +{terrainPenaltyPct}% fuel usage
                          {terrainPenaltyPct >= 20 && ' — steep mountain route'}
                          {terrainPenaltyPct >= 10 && terrainPenaltyPct < 20 && ' — hilly route'}
                          {terrainPenaltyPct > 0 && terrainPenaltyPct < 10 && ' — mild hills'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Contextual AI Insights */}
      <Card className="overflow-hidden" style={{ background: 'var(--theme-card)', border: '0.5px solid var(--theme-border)', borderRadius: 'var(--fm-radius-lg)' }}>
        <div className="px-5 py-4" style={{ background: '#0B1629' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(15,110,86,0.22)' }}>
              <Target className="w-5 h-5" style={{ color: '#34D399' }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-white leading-tight">{t('aiInsights.smartRecommendations')}</h2>
              <p className="text-xs truncate" style={{ color: '#8BA3BE' }}>{t('aiInsights.smartRecommendationsDesc')}</p>
            </div>
          </div>
        </div>
        <CardContent className="pt-5">
          {insightsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 rounded w-3/4 mb-2" style={{ background: 'var(--theme-card-hover)' }}></div>
                  <div className="h-3 rounded w-1/2" style={{ background: 'var(--theme-card-hover)' }}></div>
                </div>
              ))}
            </div>
          ) : contextualInsights && contextualInsights.insights?.length > 0 ? (
            <div className="space-y-6">
              {/* Critical Insights */}
              {contextualInsights.insights.filter((i: ContextualInsight) => i.severity === 'critical').length > 0 && (
                <div className="pl-4" style={{ borderLeft: '2px solid #A32D2D' }}>
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: '#A32D2D' }}>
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
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: '#B87517' }}>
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
                  <h4 className="flex items-center gap-2 text-base font-semibold mb-4" style={{ color: '#185FA5' }}>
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
              <TrendingUp className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--theme-text-muted)' }} />
              <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--theme-text)' }}>{t('aiInsights.noInsightsTitle')}</h3>
              <p className="mb-4" style={{ color: 'var(--theme-text-body)' }}>{t('aiInsights.noInsightsDesc')}</p>
              <Button 
                onClick={() => refreshInsights.mutate()}
                disabled={refreshInsights.isPending}
              >
                <Zap className="w-4 h-4 mr-2" />
                {t('aiInsights.refreshAnalysis')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}