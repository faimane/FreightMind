import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Route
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

interface ContextualInsight {
  id: string;
  type: 'weather' | 'traffic' | 'air_quality' | 'route_optimization' | 'risk_assessment';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  recommendation: string;
  impact: string;
  eta_modifier: number; // minutes to add/subtract from ETA
  confidence: number;
  lastUpdated: string;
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

export function ContextualAIInsights() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedLocation, setSelectedLocation] = useState('New York');
  const [routeData, setRouteData] = useState({
    origin: 'New York',
    destination: 'Los Angeles'
  });

  // Check subscription status
  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/status', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      return response.json();
    },
  });

  // Fetch real-time contextual data
  const { data: weatherData, isLoading: weatherLoading, refetch: refetchWeather } = useQuery({
    queryKey: ['/api/context/weather', selectedLocation],
    queryFn: async () => {
      const response = await fetch(`/api/context/weather?location=${encodeURIComponent(selectedLocation)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch weather data');
      return response.json();
    },
    refetchInterval: 15 * 60 * 1000, // Refresh every 15 minutes
  });

  const { data: airQualityData, isLoading: aqiLoading } = useQuery({
    queryKey: ['/api/context/air-quality', selectedLocation],
    queryFn: async () => {
      const response = await fetch(`/api/context/air-quality?location=${encodeURIComponent(selectedLocation)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch air quality data');
      return response.json();
    },
    refetchInterval: 30 * 60 * 1000, // Refresh every 30 minutes
  });

  const { data: trafficData, isLoading: trafficLoading } = useQuery({
    queryKey: ['/api/context/traffic', routeData.origin, routeData.destination],
    queryFn: async () => {
      const response = await fetch(`/api/context/traffic?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch traffic data');
      return response.json();
    },
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });

  const { data: contextualInsights, isLoading: insightsLoading } = useQuery({
    queryKey: ['/api/ai/contextual-insights', routeData.origin, routeData.destination],
    queryFn: async () => {
      const response = await fetch(`/api/ai/contextual-insights?origin=${encodeURIComponent(routeData.origin)}&destination=${encodeURIComponent(routeData.destination)}`, { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch contextual insights');
      return response.json();
    },
    enabled: !!routeData.origin && !!routeData.destination,
    refetchInterval: 20 * 60 * 1000, // Refresh every 20 minutes
  });

  // Generate new contextual insights
  const generateInsights = useMutation({
    mutationFn: async (params: { origin: string; destination: string }) => {
      return await apiRequest('POST', '/api/ai/generate-contextual-insights', params);
    },
    onSuccess: () => {
      toast({
        title: "Insights Updated",
        description: "Context-aware AI analysis complete with latest weather, traffic, and air quality data",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai/contextual-insights'] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Unable to generate contextual insights. Please try again.",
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

  // Check if user has AI access
  if (subscriptionStatus && !subscriptionStatus.hasAiAccess) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <PremiumFeatureLock
          feature="ai_recommendations"
          title="AI-Powered Contextual Insights"
          description="Get real-time weather, traffic, and air quality aware logistics intelligence with AI recommendations"
        >
          <div className="p-6 space-y-6">
            {/* Preview of locked content */}
            <div className="flex items-center gap-3 mb-4">
              <Brain className="w-8 h-8 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold">Contextual AI Insights</h2>
                <p className="text-gray-600">Real-time logistics intelligence</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-medium text-gray-900">Weather Analysis</h3>
                <p className="text-sm text-gray-600 mt-1">Current conditions and forecasts</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-medium text-gray-900">Traffic Intelligence</h3>
                <p className="text-sm text-gray-600 mt-1">Real-time route optimization</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-medium text-gray-900">Air Quality Insights</h3>
                <p className="text-sm text-gray-600 mt-1">Environmental impact analysis</p>
              </div>
            </div>
          </div>
        </PremiumFeatureLock>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-600" />
            Contextual AI Insights
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time weather, traffic, and air quality aware logistics intelligence
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={refreshAllData}
            variant="outline"
            size="sm"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
          <Button 
            onClick={() => generateInsights.mutate(routeData)}
            disabled={generateInsights.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Zap className="w-4 h-4 mr-2" />
            {generateInsights.isPending ? 'Analyzing...' : 'Generate Insights'}
          </Button>
        </div>
      </div>

      {/* Location and Route Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Location & Route Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="location">Monitor Location</Label>
              <AddressAutocomplete
                id="location"
                value={selectedLocation}
                onChange={setSelectedLocation}
                placeholder="Enter city or address"
              />
            </div>
            <div>
              <Label htmlFor="origin">Route Origin</Label>
              <AddressAutocomplete
                id="origin"
                value={routeData.origin}
                onChange={(value) => setRouteData(prev => ({ ...prev, origin: value }))}
                placeholder="Origin address"
              />
            </div>
            <div>
              <Label htmlFor="destination">Route Destination</Label>
              <AddressAutocomplete
                id="destination"
                value={routeData.destination}
                onChange={(value) => setRouteData(prev => ({ ...prev, destination: value }))}
                placeholder="Destination address"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Context Cards */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weather Widget */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {weatherData && getWeatherIcon(weatherData.description)}
              Weather Conditions
            </CardTitle>
            <CardDescription>{selectedLocation}</CardDescription>
          </CardHeader>
          <CardContent>
            {weatherLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ) : weatherData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{weatherData.temperature}°C</span>
                  <Badge variant={weatherData.riskLevel === 'high' ? 'destructive' : weatherData.riskLevel === 'medium' ? 'default' : 'secondary'}>
                    {weatherData.riskLevel} risk
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 capitalize">{weatherData.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3" />
                    {weatherData.windSpeed} km/h
                  </div>
                  <div className="flex items-center gap-1">
                    <Droplets className="w-3 h-3" />
                    {weatherData.humidity}%
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No weather data available</p>
            )}
          </CardContent>
        </Card>

        {/* Air Quality Index */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-600" />
              Air Quality Index
            </CardTitle>
            <CardDescription>{selectedLocation}</CardDescription>
          </CardHeader>
          <CardContent>
            {aqiLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ) : airQualityData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{airQualityData.aqi}</span>
                  <div className={`w-4 h-4 rounded-full ${getAQIColor(airQualityData.aqi)}`}></div>
                </div>
                <p className="text-sm text-gray-600">{airQualityData.category}</p>
                <p className="text-xs text-gray-500">{airQualityData.healthAdvice}</p>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  <div>PM2.5: {airQualityData.pm25}</div>
                  <div>PM10: {airQualityData.pm10}</div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No air quality data available</p>
            )}
          </CardContent>
        </Card>

        {/* Traffic Conditions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Route className="w-5 h-5 text-orange-600" />
              Traffic Analysis
            </CardTitle>
            <CardDescription>{routeData.origin} → {routeData.destination}</CardDescription>
          </CardHeader>
          <CardContent>
            {trafficLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ) : trafficData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className={getTrafficColor(trafficData.congestionLevel)}>
                    {trafficData.congestionLevel} traffic
                  </Badge>
                  <span className="text-sm text-gray-600">
                    +{trafficData.estimatedDelay}min delay
                  </span>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Travel time: {Math.floor(trafficData.travelTime / 60)}h {trafficData.travelTime % 60}m
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4" />
                    Speed reduction: {trafficData.speedReduction}%
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No traffic data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Contextual AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-green-600" />
            Smart Recommendations
          </CardTitle>
          <CardDescription>
            AI-generated insights based on current weather, traffic, and air quality conditions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {insightsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : contextualInsights && contextualInsights.insights?.length > 0 ? (
            <div className="space-y-4">
              {contextualInsights.insights.map((insight: ContextualInsight) => (
                <div
                  key={insight.id}
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getSeverityIcon(insight.severity)}
                        <h3 className="font-medium text-gray-900">{insight.title}</h3>
                        <Badge variant="outline" className="text-xs">
                          {insight.type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                      <p className="text-sm font-medium text-blue-600 mb-1">{insight.recommendation}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Impact: {insight.impact}</span>
                        <span>ETA modifier: {insight.eta_modifier > 0 ? '+' : ''}{insight.eta_modifier} minutes</span>
                        <span>Confidence: {Math.round(insight.confidence * 100)}%</span>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Contextual Insights Available</h3>
              <p className="text-gray-600 mb-4">
                Generate AI recommendations to see context-aware insights based on current conditions
              </p>
              <Button 
                onClick={() => generateInsights.mutate(routeData)}
                disabled={generateInsights.isPending}
              >
                <Zap className="w-4 h-4 mr-2" />
                Generate Insights
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}