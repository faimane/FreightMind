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
  urgency: string;
  preferences: {
    priority: string;
    allowMultiModal: boolean;
  };
  cargo: {
    hazardous: boolean;
    fragile: boolean;
    temperature_controlled: boolean;
  };
}

export default function MultiModalOptimizer() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('optimize');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [showRouteDetails, setShowRouteDetails] = useState(false);
  const [routeRecommendations, setRouteRecommendations] = useState<any>(null);

  const [optimizationForm, setOptimizationForm] = useState<OptimizationRequest>({
    origin: '',
    destination: '',
    weight: 1000,
    dimensions: { length: 100, width: 100, height: 100 },
    shipmentType: 'general',
    urgency: 'medium',
    preferences: { priority: 'balanced', allowMultiModal: true },
    cargo: { hazardous: false, fragile: false, temperature_controlled: false }
  });

  const transportIcons = {
    truck: Truck,
    plane: Plane,
    ship: Ship,
    train: Train
  };

  // Fetch transportation modes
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
        title: "Optimization Complete!",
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

  const updateNestedForm = (section: string, field: string, value: any) => {
    setOptimizationForm(prev => ({
      ...prev,
      [section]: {
        ...(prev[section as keyof OptimizationRequest] as any),
        [field]: value
      }
    }));
  };

  // Function to fetch route recommendations for a specific transportation mode
  const fetchRouteRecommendations = async (modeId: string) => {
    console.log('fetchRouteRecommendations called with modeId:', modeId);
    console.log('Current form data:', { origin: optimizationForm.origin, destination: optimizationForm.destination });
    
    if (!optimizationForm.origin || !optimizationForm.destination) {
      toast({
        title: "Missing Information",
        description: "Please enter origin and destination to see route recommendations",
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('Making API request to /api/optimization/routes');
      const response = await apiRequest('POST', '/api/optimization/routes', {
        mode: modeId,
        origin: optimizationForm.origin,
        destination: optimizationForm.destination,
        weight: optimizationForm.weight,
        shipmentType: optimizationForm.shipmentType
      });

      const routeData = await response.json();
      console.log('Received route data:', routeData);
      
      if (routeData.success) {
        console.log('Setting route recommendations...');
        setRouteRecommendations(routeData);
        setSelectedMode(modeId);
        setShowRouteDetails(true);
        console.log('State updated - selectedMode:', modeId, 'showRouteDetails:', true);
        toast({
          title: "Route Options Available",
          description: `Found ${routeData.routes.length} route options for ${routeData.mode} transportation`,
        });
      } else {
        console.log('Route data unsuccessful:', routeData);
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

                  {/* Shipment Type & Urgency */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Shipment Type</Label>
                      <Select value={optimizationForm.shipmentType} onValueChange={(value) => updateForm('shipmentType', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select shipment type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Cargo</SelectItem>
                          <SelectItem value="fragile">Fragile Items</SelectItem>
                          <SelectItem value="hazardous">Hazardous Materials</SelectItem>
                          <SelectItem value="perishable">Perishable Goods</SelectItem>
                          <SelectItem value="oversized">Oversized Cargo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Urgency Level</Label>
                      <Select value={optimizationForm.urgency} onValueChange={(value) => updateForm('urgency', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select urgency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Standard (5-7 days)</SelectItem>
                          <SelectItem value="medium">Express (2-3 days)</SelectItem>
                          <SelectItem value="high">Urgent (Next day)</SelectItem>
                          <SelectItem value="critical">Critical (Same day)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Optimization Button */}
                  <Button 
                    onClick={handleOptimize}
                    disabled={optimizeMutation.isPending || !optimizationForm.origin || !optimizationForm.destination}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                    size="lg"
                  >
                    {optimizeMutation.isPending ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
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
                          className={`p-4 rounded-lg border transition-all ${
                            isSelected 
                              ? 'border-primary bg-primary/5 shadow-sm' 
                              : 'border-border/50 hover:border-border hover:shadow-sm'
                          }`}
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
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="ml-2"
                              onClick={() => fetchRouteRecommendations(mode.id)}
                            >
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
                        {(() => {
                          console.log('Rendering route panel conditions:', {
                            isSelected,
                            showRouteDetails,
                            hasRouteRecommendations: !!routeRecommendations,
                            selectedMode,
                            modeId: mode.id
                          });
                          return null;
                        })()}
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
          <Card>
            <CardHeader>
              <CardTitle>Optimization Results</CardTitle>
              <CardDescription>
                AI-powered route optimization results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {optimizeMutation.data ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                    <h3 className="font-semibold text-green-800 dark:text-green-200">Optimization Complete!</h3>
                    <p className="text-green-600 dark:text-green-300">
                      Your route has been optimized successfully.
                    </p>
                  </div>
                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto">
                    {JSON.stringify(optimizeMutation.data, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  Run an optimization to see results here
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compare Tab */}
        <TabsContent value="compare" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Route Comparison</CardTitle>
              <CardDescription>
                Compare multiple optimization scenarios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground">
                Route comparison feature coming soon
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Optimization History</CardTitle>
              <CardDescription>
                Your previous optimization results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyData?.history?.length > 0 ? (
                <div className="space-y-4">
                  {historyData.history.map((item: any) => (
                    <div key={item.id} className="p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium">{item.origin} → {item.destination}</h4>
                          <p className="text-sm text-muted-foreground">
                            Optimized {new Date(item.optimizedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={item.status === 'completed' ? 'default' : 'secondary'}>
                          {item.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Mode:</span><br />
                          {item.recommendedMode}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Cost:</span><br />
                          ${item.estimatedCost}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Time:</span><br />
                          {item.estimatedTime}h
                        </div>
                        <div>
                          <span className="text-muted-foreground">CO₂ Saved:</span><br />
                          {item.carbonSaved}kg
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  No optimization history found
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}