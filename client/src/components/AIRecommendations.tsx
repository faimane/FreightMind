import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  Brain,
  Route,
  DollarSign,
  Clock,
  TrendingUp,
  MapPin,
  Truck,
  Package,
  AlertCircle,
  CheckCircle,
  Zap,
  Target,
  BarChart3,
  Lightbulb,
  Navigation,
  Fuel,
  Calendar,
  Users,
  Star,
  ArrowRight,
  Eye
} from 'lucide-react';

interface RouteOptimization {
  id: string;
  origin: string;
  destination: string;
  currentRoute: {
    distance: number;
    duration: number;
    cost: number;
    fuelConsumption: number;
  };
  optimizedRoute: {
    distance: number;
    duration: number;
    cost: number;
    fuelConsumption: number;
    savings: number;
    savingsPercentage: number;
  };
  recommendations: string[];
  riskFactors: string[];
  confidence: number;
}

interface CostAnalysis {
  category: string;
  currentCost: number;
  optimizedCost: number;
  potentialSavings: number;
  implementation: string[];
  priority: 'high' | 'medium' | 'low';
}

interface PredictiveInsight {
  type: 'delivery_delay' | 'demand_forecast' | 'capacity_optimization' | 'maintenance_alert';
  title: string;
  description: string;
  probability: number;
  impact: 'high' | 'medium' | 'low';
  recommendedActions: string[];
  timeline: string;
}

export function AIRecommendations() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('route-optimization');
  const [selectedShipment, setSelectedShipment] = useState('');
  const [routeParams, setRouteParams] = useState({
    origin: '',
    destination: '',
    weight: '',
    dimensions: '',
    priority: 'medium',
    preferredCarrier: ''
  });

  // Fetch AI recommendations
  const { data: routeOptimizations, isLoading: routeLoading } = useQuery({
    queryKey: ['/api/ai/route-optimization'],
    queryFn: async () => {
      const response = await fetch('/api/ai/route-optimization', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch route optimizations');
      return response.json();
    },
  });

  const { data: costAnalysis, isLoading: costLoading } = useQuery({
    queryKey: ['/api/ai/cost-analysis'],
    queryFn: async () => {
      const response = await fetch('/api/ai/cost-analysis', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch cost analysis');
      return response.json();
    },
  });

  const { data: predictiveInsights, isLoading: insightsLoading } = useQuery({
    queryKey: ['/api/ai/predictive-insights'],
    queryFn: async () => {
      const response = await fetch('/api/ai/predictive-insights', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch predictive insights');
      return response.json();
    },
  });

  // Generate new recommendations
  const generateRecommendations = useMutation({
    mutationFn: async (params: any) => {
      return await apiRequest('POST', '/api/ai/generate-recommendations', params);
    },
    onSuccess: () => {
      toast({
        title: "Recommendations Generated",
        description: "AI analysis complete with optimized logistics recommendations",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai/route-optimization'] });
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate AI recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateRecommendations = () => {
    if (!routeParams.origin || !routeParams.destination) {
      toast({
        title: "Missing Information",
        description: "Please provide origin and destination for route optimization",
        variant: "destructive",
      });
      return;
    }

    generateRecommendations.mutate(routeParams);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'delivery_delay': return <Clock className="w-5 h-5" />;
      case 'demand_forecast': return <TrendingUp className="w-5 h-5" />;
      case 'capacity_optimization': return <Package className="w-5 h-5" />;
      case 'maintenance_alert': return <AlertCircle className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-600" />
            {t('ai.title')}
          </h1>
          <p className="text-gray-600 mt-1">
            AI-powered logistics optimization and predictive analytics
          </p>
        </div>
        
        <Button 
          onClick={handleGenerateRecommendations}
          disabled={generateRecommendations.isPending}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Zap className="w-4 h-4 mr-2" />
          {generateRecommendations.isPending ? 'Generating...' : 'Generate New Insights'}
        </Button>
      </div>

      {/* AI Recommendations Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 h-auto">
          <TabsTrigger value="route-optimization" className="flex items-center gap-2 p-3">
            <Route className="w-4 h-4" />
            <span className="hidden sm:inline">{t('ai.routeOptimization')}</span>
            <span className="sm:hidden">Routes</span>
          </TabsTrigger>
          <TabsTrigger value="cost-analysis" className="flex items-center gap-2 p-3">
            <DollarSign className="w-4 h-4" />
            <span className="hidden sm:inline">{t('ai.costSavings')}</span>
            <span className="sm:hidden">Costs</span>
          </TabsTrigger>
          <TabsTrigger value="predictive" className="flex items-center gap-2 p-3">
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">{t('ai.deliveryPrediction')}</span>
            <span className="sm:hidden">Insights</span>
          </TabsTrigger>
          <TabsTrigger value="optimization" className="flex items-center gap-2 p-3">
            <Target className="w-4 h-4" />
            <span className="hidden sm:inline">Optimization</span>
            <span className="sm:hidden">Optimize</span>
          </TabsTrigger>
        </TabsList>

        {/* Route Optimization Tab */}
        <TabsContent value="route-optimization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Route Input Form */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Route Parameters
                </CardTitle>
                <CardDescription>
                  Enter shipment details for AI optimization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    placeholder="Enter pickup location"
                    value={routeParams.origin}
                    onChange={(e) => setRouteParams({...routeParams, origin: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input
                    id="destination"
                    placeholder="Enter delivery location"
                    value={routeParams.destination}
                    onChange={(e) => setRouteParams({...routeParams, destination: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="0"
                      value={routeParams.weight}
                      onChange={(e) => setRouteParams({...routeParams, weight: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dimensions">Dimensions</Label>
                    <Input
                      id="dimensions"
                      placeholder="L×W×H"
                      value={routeParams.dimensions}
                      onChange={(e) => setRouteParams({...routeParams, dimensions: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Route Optimization Results */}
            <div className="lg:col-span-2 space-y-4">
              {routeLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardHeader>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : routeOptimizations?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routeOptimizations.map((route: RouteOptimization) => (
                    <Card key={route.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span className="text-lg">{route.origin} → {route.destination}</span>
                          <Badge className={getConfidenceColor(route.confidence)}>
                            {route.confidence}% confidence
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-red-50 p-3 rounded-lg">
                            <p className="text-sm text-gray-600">Current Route</p>
                            <p className="text-xl font-bold text-red-600">${route.currentRoute.cost}</p>
                            <p className="text-xs text-gray-500">{route.currentRoute.distance}km • {route.currentRoute.duration}h</p>
                          </div>
                          <div className="bg-green-50 p-3 rounded-lg">
                            <p className="text-sm text-gray-600">Optimized Route</p>
                            <p className="text-xl font-bold text-green-600">${route.optimizedRoute.cost}</p>
                            <p className="text-xs text-gray-500">{route.optimizedRoute.distance}km • {route.optimizedRoute.duration}h</p>
                          </div>
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-800">Potential Savings</span>
                            <span className="text-lg font-bold text-blue-600">
                              ${route.optimizedRoute.savings} ({route.optimizedRoute.savingsPercentage}%)
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-700">Key Recommendations:</p>
                          <ul className="space-y-1">
                            {route.recommendations.slice(0, 3).map((rec, idx) => (
                              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Button className="w-full" variant="outline">
                          <ArrowRight className="w-4 h-4 mr-2" />
                          Apply Optimization
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="text-center py-12">
                  <CardContent>
                    <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Route Optimizations Available</h3>
                    <p className="text-gray-600 mb-4">Generate AI recommendations to see optimized routes</p>
                    <Button onClick={handleGenerateRecommendations} disabled={generateRecommendations.isPending}>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Recommendations
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Cost Analysis Tab */}
        <TabsContent value="cost-analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {costLoading ? (
              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : costAnalysis?.length > 0 ? (
              costAnalysis.map((analysis: CostAnalysis, idx: number) => (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{analysis.category}</span>
                      <div className={`w-3 h-3 rounded-full ${getPriorityColor(analysis.priority)}`}></div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Current Cost</p>
                        <p className="text-xl font-bold text-red-600">${analysis.currentCost.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Optimized Cost</p>
                        <p className="text-xl font-bold text-green-600">${analysis.optimizedCost.toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-green-800">Potential Savings</span>
                        <span className="text-lg font-bold text-green-600">
                          ${analysis.potentialSavings.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">Implementation Steps:</p>
                      <ul className="space-y-1">
                        {analysis.implementation.slice(0, 3).map((step, stepIdx) => (
                          <li key={stepIdx} className="text-sm text-gray-600 flex items-start gap-2">
                            <Target className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button className="w-full" variant="outline">
                      <Lightbulb className="w-4 h-4 mr-2" />
                      Implement Optimization
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="lg:col-span-3">
                <Card className="text-center py-12">
                  <CardContent>
                    <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Cost Analysis Available</h3>
                    <p className="text-gray-600 mb-4">Generate AI recommendations to see cost optimization opportunities</p>
                    <Button onClick={handleGenerateRecommendations} disabled={generateRecommendations.isPending}>
                      <Zap className="w-4 h-4 mr-2" />
                      Analyze Costs
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Predictive Insights Tab */}
        <TabsContent value="predictive" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {insightsLoading ? (
              <>
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : predictiveInsights?.length > 0 ? (
              predictiveInsights.map((insight: PredictiveInsight, idx: number) => (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        insight.impact === 'high' ? 'bg-red-100 text-red-600' :
                        insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-green-100 text-green-600'
                      }`}>
                        {getInsightIcon(insight.type)}
                      </div>
                      <div>
                        <span>{insight.title}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{insight.probability}% probability</Badge>
                          <Badge variant={insight.impact === 'high' ? 'destructive' : insight.impact === 'medium' ? 'secondary' : 'default'}>
                            {insight.impact} impact
                          </Badge>
                        </div>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-600">{insight.description}</p>
                    
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 mb-2">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {insight.recommendedActions.map((action, actionIdx) => (
                          <li key={actionIdx} className="text-sm text-blue-700 flex items-start gap-2">
                            <Star className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        Timeline: {insight.timeline}
                      </div>
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="lg:col-span-2">
                <Card className="text-center py-12">
                  <CardContent>
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Predictive Insights Available</h3>
                    <p className="text-gray-600 mb-4">Generate AI recommendations to see predictive analytics</p>
                    <Button onClick={handleGenerateRecommendations} disabled={generateRecommendations.isPending}>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Insights
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Global Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Fleet Optimization Overview
                </CardTitle>
                <CardDescription>
                  AI-powered recommendations for overall logistics efficiency
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <Fuel className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-600">23%</p>
                    <p className="text-sm text-gray-600">Fuel Savings</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600">18%</p>
                    <p className="text-sm text-gray-600">Time Reduction</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <DollarSign className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-purple-600">31%</p>
                    <p className="text-sm text-gray-600">Cost Reduction</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg text-center">
                    <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-orange-600">95%</p>
                    <p className="text-sm text-gray-600">Efficiency Score</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Priority Optimizations</h4>
                  {[
                    { action: "Consolidate shipments to reduce vehicle usage", impact: "High", savings: "$12,500/month" },
                    { action: "Optimize delivery time windows", impact: "Medium", savings: "$8,200/month" },
                    { action: "Implement predictive maintenance", impact: "High", savings: "$15,800/month" },
                    { action: "Route optimization for fuel efficiency", impact: "Medium", savings: "$6,900/month" }
                  ].map((opt, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{opt.action}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={opt.impact === 'High' ? 'destructive' : 'secondary'} className="text-xs">
                            {opt.impact} Impact
                          </Badge>
                          <span className="text-xs text-gray-600">{opt.savings}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  AI Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Prediction Accuracy</span>
                    <span className="text-sm font-medium">94.2%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{width: '94.2%'}}></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Cost Optimization</span>
                    <span className="text-sm font-medium">87.8%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '87.8%'}}></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Route Efficiency</span>
                    <span className="text-sm font-medium">91.5%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{width: '91.5%'}}></div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-gray-500 mb-2">Last Analysis:</p>
                  <p className="text-sm font-medium">2 minutes ago</p>
                  <p className="text-xs text-gray-600">Processing 1,247 data points</p>
                </div>

                <Button className="w-full" variant="outline">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Detailed Analytics
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}