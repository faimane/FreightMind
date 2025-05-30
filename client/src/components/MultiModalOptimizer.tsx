import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Truck, 
  Plane, 
  Ship, 
  Train,
  MapPin,
  Calculator,
  Leaf,
  Clock,
  DollarSign,
  Zap,
  TrendingUp,
  Award,
  Globe,
  BarChart3,
  Route,
  History
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { PlaceAutocomplete } from '@/components/ui/place-autocomplete';

interface TransportMode {
  id: string;
  name: string;
  icon: string;
  description: string;
  avgCost: string;
  avgTime: string;
  ecoFriendly: boolean;
  carbonFootprint: number;
  reliabilityScore: number;
}

interface OptimizationRequest {
  origin: string;
  destination: string;
  weight: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  shipmentType: string;
  urgency: 'low' | 'medium' | 'high';
  preferences: {
    priority: 'cheapest' | 'fastest' | 'eco-friendly' | 'balanced';
    allowMultiModal: boolean;
  };
  cargo: {
    hazardous: boolean;
    fragile: boolean;
    temperature_controlled: boolean;
  };
}

const transportIcons = {
  truck: Truck,
  plane: Plane,
  ship: Ship,
  train: Train
};

export default function MultiModalOptimizer() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('optimize');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [showRouteDetails, setShowRouteDetails] = useState(false);
  const [optimizationForm, setOptimizationForm] = useState<OptimizationRequest>({
    origin: '',
    destination: '',
    weight: 0,
    dimensions: { length: 0, width: 0, height: 0 },
    shipmentType: 'general',
    urgency: 'medium',
    preferences: {
      priority: 'balanced',
      allowMultiModal: true
    },
    cargo: {
      hazardous: false,
      fragile: false,
      temperature_controlled: false
    }
  });

  // Fetch available transportation modes
  const { data: modesData } = useQuery({
    queryKey: ['/api/optimization/modes'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/optimization/modes');
      return res.json();
    }
  });

  // Fetch optimization history
  const { data: historyData } = useQuery({
    queryKey: ['/api/optimization/history'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/optimization/history');
      return res.json();
    }
  });

  // Optimization mutation
  const optimizeMutation = useMutation({
    mutationFn: async (request: OptimizationRequest) => {
      const res = await apiRequest('POST', '/api/optimization/optimize', request);
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "🎉 Optimization Complete!",
        description: "Your multi-modal route has been optimized successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/optimization/history'] });
      setActiveTab('results');
    },
    onError: (error: any) => {
      toast({
        title: "Optimization Failed",
        description: error.message || "Please upgrade your plan to access AI optimization features.",
        variant: "destructive",
      });
    }
  });

  const handleOptimize = () => {
    optimizeMutation.mutate(optimizationForm);
  };

  const updateForm = (field: string, value: any) => {
    setOptimizationForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // State for route recommendations
  const [routeRecommendations, setRouteRecommendations] = useState<any>(null);

  // Function to fetch route recommendations for a specific transportation mode
  const fetchRouteRecommendations = async (modeId: string) => {
    if (!optimizationForm.origin || !optimizationForm.destination) {
      toast({
        title: "Missing Information",
        description: "Please enter origin and destination to see route recommendations",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await apiRequest('POST', '/api/optimization/routes', {
        mode: modeId,
        origin: optimizationForm.origin,
        destination: optimizationForm.destination,
        weight: optimizationForm.weight,
        shipmentType: optimizationForm.shipmentType
      });

      const routeData = await response.json();
      
      if (routeData.success) {
        setRouteRecommendations(routeData);
        setSelectedMode(modeId);
        setShowRouteDetails(true);
        toast({
          title: "Route Options Available",
          description: `Found ${routeData.routes.length} route options for ${routeData.mode} transportation`,
        });
      }
    } catch (error) {
      console.error('Error fetching route recommendations:', error);
      toast({
        title: "Error Loading Routes",
        description: "Unable to load route recommendations. Please try again.",
        variant: "destructive"
      });
    }
  };

  const updateNestedForm = (section: string, field: string, value: any) => {
    setOptimizationForm(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof OptimizationRequest],
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 backdrop-blur-sm">
          <Globe className="h-8 w-8 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI Multi-Modal Optimizer
          </h1>
          <p className="text-muted-foreground">
            Optimize across Rail, Air, Maritime & Road transportation with real-time APIs
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="optimize" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Optimize
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            Results
          </TabsTrigger>
          <TabsTrigger value="compare" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Compare
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* Optimization Tab */}
        <TabsContent value="optimize" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Optimization Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Shipment Details
                  </CardTitle>
                  <CardDescription>
                    Enter your shipment requirements for AI-powered optimization
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Origin & Destination */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="origin">Origin Location</Label>
                      <PlaceAutocomplete
                        value={optimizationForm.origin}
                        onChange={(value, placeData) => {
                          if (placeData) {
                            updateForm('origin', placeData.formatted_address || value);
                          } else {
                            updateForm('origin', value);
                          }
                        }}
                        placeholder="Enter pickup location..."
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="destination">Destination</Label>
                      <PlaceAutocomplete
                        value={optimizationForm.destination}
                        onChange={(value, placeData) => {
                          if (placeData) {
                            updateForm('destination', placeData.formatted_address || value);
                          } else {
                            updateForm('destination', value);
                          }
                        }}
                        placeholder="Enter delivery destination..."
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Weight & Dimensions */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        value={optimizationForm.weight}
                        onChange={(e) => updateForm('weight', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="length">Length (cm)</Label>
                      <Input
                        id="length"
                        type="number"
                        value={optimizationForm.dimensions.length}
                        onChange={(e) => updateNestedForm('dimensions', 'length', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="width">Width (cm)</Label>
                      <Input
                        id="width"
                        type="number"
                        value={optimizationForm.dimensions.width}
                        onChange={(e) => updateNestedForm('dimensions', 'width', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="height">Height (cm)</Label>
                      <Input
                        id="height"
                        type="number"
                        value={optimizationForm.dimensions.height}
                        onChange={(e) => updateNestedForm('dimensions', 'height', Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {/* Preferences */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="priority">Optimization Priority</Label>
                      <Select 
                        value={optimizationForm.preferences.priority} 
                        onValueChange={(value) => updateNestedForm('preferences', 'priority', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cheapest">💰 Cheapest Cost</SelectItem>
                          <SelectItem value="fastest">⚡ Fastest Delivery</SelectItem>
                          <SelectItem value="eco-friendly">🌱 Eco-Friendly</SelectItem>
                          <SelectItem value="balanced">⚖️ Balanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="urgency">Urgency Level</Label>
                      <Select 
                        value={optimizationForm.urgency} 
                        onValueChange={(value) => updateForm('urgency', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">🟢 Low - Standard</SelectItem>
                          <SelectItem value="medium">🟡 Medium - Priority</SelectItem>
                          <SelectItem value="high">🔴 High - Express</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Cargo Requirements */}
                  <div className="space-y-3">
                    <Label>Cargo Requirements</Label>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant={optimizationForm.cargo.hazardous ? "default" : "outline"}
                        size="sm"
                        onClick={() => updateNestedForm('cargo', 'hazardous', !optimizationForm.cargo.hazardous)}
                      >
                        ⚠️ Hazardous
                      </Button>
                      <Button
                        variant={optimizationForm.cargo.fragile ? "default" : "outline"}
                        size="sm"
                        onClick={() => updateNestedForm('cargo', 'fragile', !optimizationForm.cargo.fragile)}
                      >
                        📦 Fragile
                      </Button>
                      <Button
                        variant={optimizationForm.cargo.temperature_controlled ? "default" : "outline"}
                        size="sm"
                        onClick={() => updateNestedForm('cargo', 'temperature_controlled', !optimizationForm.cargo.temperature_controlled)}
                      >
                        🌡️ Temperature Controlled
                      </Button>
                    </div>
                  </div>

                  {/* Optimize Button */}
                  <Button 
                    onClick={handleOptimize}
                    disabled={optimizeMutation.isPending || !optimizationForm.origin || !optimizationForm.destination}
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {optimizeMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Optimizing Route...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        Optimize with AI
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Transportation Modes */}
            <div className="space-y-6">
              <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
                <CardHeader>
                  <CardTitle>Transportation Modes</CardTitle>
                  <CardDescription>
                    Available transport options with real-time data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {modesData?.modes?.map((mode: TransportMode) => {
                    const IconComponent = transportIcons[mode.icon as keyof typeof transportIcons];
                    const isSelected = selectedMode === mode.id;
                    return (
                      <div key={mode.id}>
                        <div 
                          className={`p-4 rounded-lg border cursor-pointer transition-all ${
                            isSelected 
                              ? 'border-primary bg-primary/5 shadow-sm' 
                              : 'border-border/50 hover:border-border hover:shadow-sm'
                          }`}
                          onClick={() => fetchRouteRecommendations(mode.id)}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <IconComponent className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium">{mode.name}</h4>
                              <p className="text-xs text-muted-foreground">{mode.description}</p>
                            </div>
                            {mode.ecoFriendly && (
                              <Leaf className="h-4 w-4 text-green-600" />
                            )}
                            <Button variant="ghost" size="sm" className="ml-2">
                              View Routes
                            </Button>
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Cost: {mode.avgCost}</span>
                            <span>Speed: {mode.avgTime}</span>
                          </div>
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span>Reliability</span>
                              <span>{mode.reliabilityScore}%</span>
                            </div>
                            <Progress value={mode.reliabilityScore} className="h-1" />
                          </div>
                        </div>

                        {/* Route Recommendations Panel */}
                        {isSelected && showRouteDetails && routeRecommendations && (
                          <div className="mt-4 p-4 rounded-lg bg-muted/50 border border-border/30">
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="font-semibold flex items-center gap-2">
                                <Route className="h-4 w-4" />
                                Available Routes for {mode.name}
                              </h5>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedMode(null);
                                  setShowRouteDetails(false);
                                  setRouteRecommendations(null);
                                }}
                              >
                                ✕
                              </Button>
                            </div>
                            
                            {/* Dynamic Route recommendations based on API response */}
                            <div className="space-y-3">
                              {routeRecommendations.routes?.map((route: any, index: number) => (
                                <div key={route.id || index} className="p-3 rounded border bg-background">
                                  <div className="flex items-center justify-between mb-2">
                                    <h6 className="font-medium">{route.name}</h6>
                                    {route.recommended && (
                                      <Badge variant="secondary">Recommended</Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {route.description}
                                  </p>
                                  <div className="grid grid-cols-3 gap-4 text-xs">
                                    <span>Distance: {route.distance}</span>
                                    <span>Time: {route.estimatedTime}</span>
                                    <span>Cost: {route.estimatedCost}</span>
                                  </div>
                                  {/* Additional route-specific information */}
                                  {route.capacity && (
                                    <div className="mt-2 text-xs text-muted-foreground">
                                      Capacity: {route.capacity}
                                    </div>
                                  )}
                                  {route.schedule && (
                                    <div className="mt-1 text-xs text-muted-foreground">
                                      Schedule: {route.schedule}
                                    </div>
                                  )}
                                  {route.fuelEfficiency && (
                                    <div className="mt-1 text-xs text-muted-foreground">
                                      Fuel Efficiency: {route.fuelEfficiency}
                                    </div>
                                  )}
                                  {route.tollCosts && (
                                    <div className="mt-1 text-xs text-muted-foreground">
                                      Toll Costs: {route.tollCosts}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                                      <Badge variant="secondary">Recommended</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      Dallas Intermodal → Alliance TX → Calgary Intermodal
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Transit: 3-4 days</span>
                                      <span>Terminals: 2</span>
                                      <span>Cost: $800-1,100</span>
                                    </div>
                                  </div>
                                  <div className="p-3 rounded border bg-background">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-medium">Canadian National Route</h6>
                                      <Badge variant="outline">Alternative</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      Fort Worth → Winnipeg → Calgary
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Transit: 4-5 days</span>
                                      <span>Terminals: 3</span>
                                      <span>Cost: $750-950</span>
                                    </div>
                                  </div>
                                </>
                              )}

                              {mode.id === 'air' && (
                                <>
                                  <div className="p-3 rounded border bg-background">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-medium">Direct Air Freight</h6>
                                      <Badge variant="secondary">Fastest</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      DFW → YYC Calgary International
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Flight: 3-4 hours</span>
                                      <span>Total: 1-2 days</span>
                                      <span>Cost: $2,800-3,200</span>
                                    </div>
                                  </div>
                                  <div className="p-3 rounded border bg-background">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-medium">Hub Connection</h6>
                                      <Badge variant="outline">Economy</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      DFW → Denver Hub → YYC Calgary
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Flight: 6-8 hours</span>
                                      <span>Total: 2-3 days</span>
                                      <span>Cost: $2,200-2,600</span>
                                    </div>
                                  </div>
                                </>
                              )}

                              {mode.id === 'multimodal' && (
                                <>
                                  <div className="p-3 rounded border bg-background">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-medium">Road + Rail Combination</h6>
                                      <Badge variant="secondary">Best Value</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      Road to Dallas → Rail to Calgary → Local Delivery
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Total: 4-6 days</span>
                                      <span>Modes: 3</span>
                                      <span>Cost: $950-1,200</span>
                                    </div>
                                  </div>
                                  <div className="p-3 rounded border bg-background">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-medium">Express Multimodal</h6>
                                      <Badge variant="outline">Premium</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                      Express Pickup → Air to Calgary → Express Delivery
                                    </p>
                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                      <span>Total: 1-2 days</span>
                                      <span>Modes: 2</span>
                                      <span>Cost: $3,200-3,800</span>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Results Tab */}
        <TabsContent value="results" className="space-y-6">
          {optimizeMutation.data && optimizeMutation.data.optimization ? (
            <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-600" />
                  Optimization Results
                </CardTitle>
                <CardDescription>
                  AI-powered recommendations with real-time data integration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Recommended Route */}
                  <div className="p-4 rounded-lg bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-green-800 dark:text-green-300">
                        🏆 Recommended Route
                      </h3>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {optimizeMutation.data.optimization?.confidenceScore || 85}% Confidence
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-medium">
                          ${optimizeMutation.data.optimization?.costAnalysis?.total || 'Calculating...'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">
                          {optimizeMutation.data.optimization?.timeAnalysis?.total || 'Calculating...'}h
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Leaf className="h-4 w-4 text-green-600" />
                        <span className="font-medium">
                          {optimizeMutation.data.optimization?.environmentalImpact?.totalCO2 || 'Calculating...'}kg CO₂
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AI Insights */}
                  <div>
                    <h4 className="font-semibold mb-2">AI Insights</h4>
                    <div className="space-y-2">
                      {optimizeMutation.data.optimization?.aiInsights?.length > 0 ? (
                        optimizeMutation.data.optimization.aiInsights.map((insight: string, index: number) => (
                          <div key={index} className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                            <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                            <span className="text-sm">{insight}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                          <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                          <span className="text-sm">AI analysis completed successfully. Recommendations optimized for your freight requirements.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
              <CardContent className="p-8 text-center">
                <Route className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Optimization Results</h3>
                <p className="text-muted-foreground">
                  Run an optimization to see AI-powered route recommendations here.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Compare Tab */}
        <TabsContent value="compare" className="space-y-6">
          <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Route Comparison</h3>
              <p className="text-muted-foreground mb-4">
                Compare multiple optimization scenarios side by side.
              </p>
              <Button variant="outline">
                Start Comparison
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card className="backdrop-blur-xl bg-white/80 dark:bg-black/40 border-white/20">
            <CardHeader>
              <CardTitle>Optimization History</CardTitle>
              <CardDescription>
                Your previous optimization results and saved routes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyData?.history?.length > 0 ? (
                <div className="space-y-4">
                  {historyData.history.map((item: any) => (
                    <div key={item.id} className="p-4 rounded-lg border border-border/50 hover:border-border transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">
                          {item.origin} → {item.destination}
                        </h4>
                        <Badge variant="outline">
                          {item.status === 'completed' ? '✅' : '🟡'} {item.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                        <span>Cost: ${item.estimatedCost}</span>
                        <span>Time: {item.estimatedTime}h</span>
                        <span>Mode: {item.recommendedMode}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No History Yet</h3>
                  <p className="text-muted-foreground">
                    Your optimization history will appear here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}