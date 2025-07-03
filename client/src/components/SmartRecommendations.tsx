import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Brain,
  Eye,
  MapPin,
  Clock,
  Navigation,
  AlertTriangle,
  CheckCircle,
  Cloud,
  Wind,
  Droplets,
  Thermometer,
  Route,
  TrendingUp,
  X,
  ChevronRight,
  Zap
} from 'lucide-react';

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

interface Recommendation {
  id: string;
  title: string;
  description: string;
  recommendation: string;
  type: 'traffic' | 'weather' | 'route' | 'timing';
  severity: 'low' | 'medium' | 'high';
  confidence: number;
  etaModifier: number;
  impact: string;
  route: {
    origin: string;
    destination: string;
    distance: number;
    segments: RouteSegment[];
  };
}

interface SmartRecommendationsProps {
  className?: string;
}

// Mock data for demonstration
const mockRecommendations: Recommendation[] = [
  {
    id: '1',
    title: 'Heavy Traffic Detected on Primary Route',
    description: 'Significant congestion detected between kilometer 50-100 due to construction work.',
    recommendation: 'Consider alternative route via Highway 401 or delay departure by 2 hours.',
    type: 'traffic',
    severity: 'high',
    confidence: 0.89,
    etaModifier: 45,
    impact: 'High delay expected',
    route: {
      origin: 'New York, NY',
      destination: 'Boston, MA',
      distance: 215,
      segments: [
        {
          kmMarker: 0,
          nearestLocation: 'New York City',
          traffic: { status: 'smooth', description: 'Light traffic, optimal conditions' },
          weather: { condition: 'clear', temperature: 18, description: 'Clear skies', icon: '☀️' },
          etaImpact: 0
        },
        {
          kmMarker: 50,
          nearestLocation: 'Hartford, CT',
          traffic: { status: 'heavy', description: 'Construction zone causing delays' },
          weather: { condition: 'cloudy', temperature: 16, description: 'Overcast', icon: '☁️' },
          etaImpact: 25
        },
        {
          kmMarker: 100,
          nearestLocation: 'Springfield, MA',
          traffic: { status: 'congested', description: 'Rush hour traffic building up' },
          weather: { condition: 'light_rain', temperature: 14, description: 'Light rain', icon: '🌦️' },
          etaImpact: 20
        },
        {
          kmMarker: 150,
          nearestLocation: 'Worcester, MA',
          traffic: { status: 'moderate', description: 'Traffic easing, moderate flow' },
          weather: { condition: 'clear', temperature: 15, description: 'Clearing up', icon: '⛅' },
          etaImpact: 5
        },
        {
          kmMarker: 215,
          nearestLocation: 'Boston, MA',
          traffic: { status: 'smooth', description: 'Approaching destination smoothly' },
          weather: { condition: 'clear', temperature: 17, description: 'Clear skies', icon: '☀️' },
          etaImpact: 0
        }
      ]
    }
  },
  {
    id: '2',
    title: 'Weather Advisory: Rain Expected',
    description: 'Moderate to heavy rain forecasted along 60% of route in next 3 hours.',
    recommendation: 'Reduce speed by 10-15% and ensure proper tire conditions. Allow extra time.',
    type: 'weather',
    severity: 'medium',
    confidence: 0.76,
    etaModifier: 20,
    impact: 'Moderate delay',
    route: {
      origin: 'Chicago, IL',
      destination: 'Detroit, MI',
      distance: 280,
      segments: [
        {
          kmMarker: 0,
          nearestLocation: 'Chicago, IL',
          traffic: { status: 'moderate', description: 'City traffic, normal flow' },
          weather: { condition: 'clear', temperature: 22, description: 'Sunny start', icon: '☀️' },
          etaImpact: 0
        },
        {
          kmMarker: 70,
          nearestLocation: 'Kalamazoo, MI',
          traffic: { status: 'smooth', description: 'Highway clear, good conditions' },
          weather: { condition: 'rain', temperature: 18, description: 'Heavy rain', icon: '🌧️' },
          etaImpact: 15
        },
        {
          kmMarker: 140,
          nearestLocation: 'Battle Creek, MI',
          traffic: { status: 'moderate', description: 'Slower due to rain visibility' },
          weather: { condition: 'rain', temperature: 17, description: 'Moderate rain', icon: '🌦️' },
          etaImpact: 12
        },
        {
          kmMarker: 210,
          nearestLocation: 'Jackson, MI',
          traffic: { status: 'smooth', description: 'Traffic improving' },
          weather: { condition: 'cloudy', temperature: 19, description: 'Rain clearing', icon: '☁️' },
          etaImpact: 3
        },
        {
          kmMarker: 280,
          nearestLocation: 'Detroit, MI',
          traffic: { status: 'moderate', description: 'Approaching metro area' },
          weather: { condition: 'clear', temperature: 20, description: 'Clear weather', icon: '☀️' },
          etaImpact: 0
        }
      ]
    }
  },
  {
    id: '3',
    title: 'Optimal Route Timing',
    description: 'Current conditions are favorable for fastest delivery time.',
    recommendation: 'Proceed as planned. Optimal departure window for next 2 hours.',
    type: 'timing',
    severity: 'low',
    confidence: 0.92,
    etaModifier: -10,
    impact: 'Time savings',
    route: {
      origin: 'Los Angeles, CA',
      destination: 'San Francisco, CA',
      distance: 380,
      segments: [
        {
          kmMarker: 0,
          nearestLocation: 'Los Angeles, CA',
          traffic: { status: 'smooth', description: 'Early morning, light traffic' },
          weather: { condition: 'clear', temperature: 24, description: 'Perfect conditions', icon: '☀️' },
          etaImpact: -5
        },
        {
          kmMarker: 95,
          nearestLocation: 'Bakersfield, CA',
          traffic: { status: 'smooth', description: 'Highway clear, optimal speed' },
          weather: { condition: 'clear', temperature: 26, description: 'Sunny and warm', icon: '☀️' },
          etaImpact: -3
        },
        {
          kmMarker: 190,
          nearestLocation: 'Fresno, CA',
          traffic: { status: 'smooth', description: 'Consistent flow maintained' },
          weather: { condition: 'clear', temperature: 28, description: 'Hot but clear', icon: '☀️' },
          etaImpact: -2
        },
        {
          kmMarker: 285,
          nearestLocation: 'Modesto, CA',
          traffic: { status: 'moderate', description: 'Light morning traffic building' },
          weather: { condition: 'clear', temperature: 25, description: 'Cooling down', icon: '☀️' },
          etaImpact: 0
        },
        {
          kmMarker: 380,
          nearestLocation: 'San Francisco, CA',
          traffic: { status: 'moderate', description: 'City approach, manageable' },
          weather: { condition: 'foggy', temperature: 18, description: 'Morning fog', icon: '🌫️' },
          etaImpact: 0
        }
      ]
    }
  }
];

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'high':
      return <AlertTriangle className="w-4 h-4 text-red-500" />;
    case 'medium':
      return <Clock className="w-4 h-4 text-yellow-500" />;
    default:
      return <CheckCircle className="w-4 h-4 text-green-500" />;
  }
};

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

const RouteSegments: React.FC<{ segments: RouteSegment[] }> = ({ segments }) => {
  return (
    <div className="space-y-4">
      {segments.map((segment, index) => (
        <div key={index} className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                {segment.kmMarker}
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{segment.nearestLocation}</h4>
                <p className="text-sm text-gray-500">Kilometer {segment.kmMarker}</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-sm font-medium ${segment.etaImpact > 0 ? 'text-red-600' : segment.etaImpact < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {segment.etaImpact > 0 ? '+' : ''}{segment.etaImpact} min
              </div>
              <p className="text-xs text-gray-500">ETA impact</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Traffic Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Route className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium">Traffic</span>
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
                <span className="text-sm font-medium">Weather</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-medium">{segment.weather.temperature}°C</span>
                <span className="text-sm text-gray-600">{segment.weather.description}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const RecommendationDetailModal: React.FC<{ recommendation: Recommendation }> = ({ recommendation }) => {
  const totalEtaImpact = recommendation.route.segments.reduce((sum, segment) => sum + segment.etaImpact, 0);
  
  return (
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-3">
          {getSeverityIcon(recommendation.severity)}
          {recommendation.title}
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-6">
        {/* Overall Summary */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{Math.round(recommendation.confidence * 100)}%</div>
              <div className="text-sm text-gray-600">Confidence</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${totalEtaImpact > 0 ? 'text-red-600' : totalEtaImpact < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                {totalEtaImpact > 0 ? '+' : ''}{totalEtaImpact} min
              </div>
              <div className="text-sm text-gray-600">Total ETA Impact</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{recommendation.route.distance} km</div>
              <div className="text-sm text-gray-600">Total Distance</div>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h3 className="font-medium text-gray-900 mb-2">Route Overview</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <MapPin className="w-4 h-4" />
              {recommendation.route.origin} → {recommendation.route.destination}
            </div>
            <p className="text-sm text-gray-700 mb-2">{recommendation.description}</p>
            <div className="bg-white rounded-md p-3 border-l-4 border-blue-500">
              <p className="text-sm font-medium text-blue-700">{recommendation.recommendation}</p>
            </div>
          </div>
        </div>

        {/* Route Segments */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Navigation className="w-5 h-5 text-blue-600" />
            Route Analysis (50km Segments)
          </h3>
          <RouteSegments segments={recommendation.route.segments} />
        </div>
      </div>
    </DialogContent>
  );
};

export const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({ className }) => {
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null);

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-600" />
            Smart Route Recommendations
          </CardTitle>
          <CardDescription>
            AI-powered insights with detailed route analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockRecommendations.map((recommendation) => (
              <Dialog key={recommendation.id}>
                <div className="p-4 border rounded-lg hover:bg-gray-50 transition-all duration-200 hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getSeverityIcon(recommendation.severity)}
                        <h3 className="font-medium text-gray-900">{recommendation.title}</h3>
                        <Badge variant="default" className="text-xs">
                          {recommendation.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{recommendation.description}</p>
                      <p className="text-sm font-medium text-blue-600 mb-2">{recommendation.recommendation}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Impact: {recommendation.impact}</span>
                        <span>ETA: {recommendation.etaModifier > 0 ? '+' : ''}{recommendation.etaModifier} min</span>
                        <span>Confidence: {Math.round(recommendation.confidence * 100)}%</span>
                      </div>
                    </div>
                    <DialogTrigger asChild>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="ml-4 hover:bg-blue-50"
                        onClick={() => setSelectedRecommendation(recommendation)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                    </DialogTrigger>
                  </div>
                </div>
                {selectedRecommendation?.id === recommendation.id && (
                  <RecommendationDetailModal recommendation={recommendation} />
                )}
              </Dialog>
            ))}
          </div>

          {mockRecommendations.length === 0 && (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Available</h3>
              <p className="text-gray-600 mb-4">
                Generate AI recommendations to see smart route insights
              </p>
              <Button>
                <Zap className="w-4 h-4 mr-2" />
                Generate Recommendations
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartRecommendations;