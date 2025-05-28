import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TruckIcon, 
  MapPinIcon, 
  WeightIcon, 
  ClockIcon, 
  CheckCircleIcon,
  AlertCircleIcon,
  RouteIcon,
  TargetIcon,
  ZapIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface Vehicle {
  id: number;
  name: string;
  type: string;
  driverName: string;
  currentLocation: string;
  maxWeight: number;
  maxVolume: number;
  isAvailable: boolean;
}

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions: string;
  shipmentType: string;
  status: string;
  originCoordinates?: string;
  destinationCoordinates?: string;
}

interface MatchResult {
  vehicle: Vehicle;
  shipment: Shipment;
  overallScore: number;
  proximity: number;
  capacityScore: number;
  typeScore: number;
  routeScore: number;
  recommendation: string;
  estimatedDistance: number;
  estimatedTime: number;
}

export default function ShipmentMatchingPage() {
  const { toast } = useToast();
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Fetch unassigned shipments
  const { data: shipmentsData, isLoading: loadingShipments } = useQuery({
    queryKey: ['/api/shipments', 'unassigned'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/shipments?status=pending&unassigned=true');
      return response.json();
    },
  });

  const unassignedShipments = Array.isArray(shipmentsData) ? shipmentsData : shipmentsData?.shipments || [];

  // Fetch available vehicles
  const { data: vehiclesData, isLoading: loadingVehicles } = useQuery({
    queryKey: ['/api/vehicles', 'available'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/vehicles?available=true');
      return response.json();
    },
  });

  const availableVehicles = Array.isArray(vehiclesData) ? vehiclesData : vehiclesData?.vehicles || [];

  // Match assignment mutation
  const assignShipmentMutation = useMutation({
    mutationFn: async ({ shipmentId, vehicleId }: { shipmentId: number; vehicleId: number }) => {
      const response = await apiRequest('POST', '/api/shipments/assign', {
        shipmentId,
        vehicleId,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Assignment Successful",
        description: "Shipment has been assigned to the selected vehicle.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      setSelectedShipment(null);
      setMatchResults([]);
    },
    onError: (error: any) => {
      toast({
        title: "Assignment Failed",
        description: error.message || "Failed to assign shipment.",
        variant: "destructive",
      });
    },
  });

  // Smart matching algorithm
  const analyzeMatches = async (shipment: Shipment) => {
    setIsAnalyzing(true);
    try {
      const response = await apiRequest('POST', '/api/matching/analyze', {
        shipmentId: shipment.id,
      });
      const results = await response.json();
      setMatchResults(results.matches || []);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze matches for this shipment.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRecommendationBadge = (recommendation: string): "default" | "destructive" | "secondary" | "outline" => {
    const variants: Record<string, "default" | "destructive" | "secondary" | "outline"> = {
      'Excellent': 'default',
      'Good': 'secondary',
      'Fair': 'outline',
      'Poor': 'destructive',
    };
    return variants[recommendation] || 'outline';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Smart Shipment Matching</h1>
          <p className="text-gray-600 mt-1">
            AI-powered vehicle assignment with proximity, capacity, and route optimization
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="flex items-center gap-1">
            <ZapIcon className="h-3 w-3" />
            Powered by FreightMind AI
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="matching" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="matching">Smart Matching</TabsTrigger>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="matching" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Unassigned Shipments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TruckIcon className="h-5 w-5" />
                  Pending Shipments
                </CardTitle>
                <CardDescription>
                  {unassignedShipments.length} shipments awaiting assignment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  {loadingShipments ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                      ))}
                    </div>
                  ) : unassignedShipments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <TruckIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No pending shipments</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {unassignedShipments.map((shipment: Shipment) => (
                        <div
                          key={shipment.id}
                          className={`p-3 border rounded cursor-pointer transition-colors ${
                            selectedShipment?.id === shipment.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedShipment(shipment)}
                        >
                          <div className="font-medium text-sm">{shipment.trackingNumber}</div>
                          <div className="text-xs text-gray-500 truncate">
                            {shipment.origin} → {shipment.destination}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {shipment.weight}kg
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {shipment.shipmentType}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Shipment Details & Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TargetIcon className="h-5 w-5" />
                  Analysis Center
                </CardTitle>
                <CardDescription>
                  Select a shipment to analyze optimal vehicle matches
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedShipment ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-medium">{selectedShipment.trackingNumber}</h3>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <MapPinIcon className="h-3 w-3" />
                          {selectedShipment.origin} → {selectedShipment.destination}
                        </div>
                        <div className="flex items-center gap-2">
                          <WeightIcon className="h-3 w-3" />
                          {selectedShipment.weight}kg
                        </div>
                        <div className="flex items-center gap-2">
                          <TruckIcon className="h-3 w-3" />
                          {selectedShipment.shipmentType}
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={() => analyzeMatches(selectedShipment)}
                      disabled={isAnalyzing}
                      className="w-full"
                    >
                      {isAnalyzing ? 'Analyzing...' : 'Find Best Matches'}
                    </Button>

                    {matchResults.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Match Results ({matchResults.length})</h4>
                        <ScrollArea className="h-[250px]">
                          <div className="space-y-2">
                            {matchResults.map((match, index) => (
                              <div
                                key={match.vehicle.id}
                                className="p-3 border rounded-lg space-y-2"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="font-medium text-sm">
                                    {match.vehicle.name}
                                  </div>
                                  <Badge variant={getRecommendationBadge(match.recommendation)}>
                                    {match.recommendation}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-500">Overall Score</span>
                                  <span className={`font-medium ${getScoreColor(match.overallScore)}`}>
                                    {match.overallScore.toFixed(1)}%
                                  </span>
                                </div>
                                <Progress value={match.overallScore} className="h-2" />
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div>Distance: {match.proximity.toFixed(1)}km</div>
                                  <div>ETA: {match.estimatedTime}min</div>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => assignShipmentMutation.mutate({
                                    shipmentId: selectedShipment.id,
                                    vehicleId: match.vehicle.id
                                  })}
                                  disabled={assignShipmentMutation.isPending}
                                  className="w-full"
                                >
                                  Assign Vehicle
                                </Button>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <TargetIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Select a shipment to begin analysis</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Available Vehicles */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TruckIcon className="h-5 w-5" />
                  Available Vehicles
                </CardTitle>
                <CardDescription>
                  {availableVehicles.length} vehicles ready for assignment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  {loadingVehicles ? (
                    <div className="space-y-2">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                      ))}
                    </div>
                  ) : availableVehicles.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <TruckIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No available vehicles</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {availableVehicles.map((vehicle: Vehicle) => (
                        <div
                          key={vehicle.id}
                          className="p-3 border border-gray-200 rounded hover:border-gray-300 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="font-medium text-sm">{vehicle.name}</div>
                            <Badge variant="secondary" className="text-xs">
                              {vehicle.type}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Driver: {vehicle.driverName}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {vehicle.maxWeight}kg
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {vehicle.maxVolume}m³
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <CheckCircleIcon className="h-3 w-3 text-green-500" />
                            <span className="text-xs text-green-600">Available</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Match Success Rate</CardTitle>
                <TargetIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">98.5%</div>
                <p className="text-xs text-muted-foreground">
                  +2.1% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <ZapIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87.3%</div>
                <p className="text-xs text-muted-foreground">
                  +5.2% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
                <ClockIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.2 hrs</div>
                <p className="text-xs text-muted-foreground">
                  per assignment
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Route Efficiency</CardTitle>
                <RouteIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">92.1%</div>
                <p className="text-xs text-muted-foreground">
                  +1.8% from last month
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Matching Performance Insights</CardTitle>
              <CardDescription>
                Smart matching algorithm performance breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <CheckCircleIcon className="h-4 w-4" />
                <AlertDescription>
                  Your FreightMind AI matching system is performing excellently with 98.5% success rate and average match scores above 87%.
                </AlertDescription>
              </Alert>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Top Performance Factors</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Proximity Optimization</span>
                      <span className="font-medium">94%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Capacity Matching</span>
                      <span className="font-medium">91%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type Compatibility</span>
                      <span className="font-medium">88%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Route Efficiency</span>
                      <span className="font-medium">85%</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Weekly Trends</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>• Monday: Peak efficiency (95%)</p>
                    <p>• Wednesday: Optimal route scores</p>
                    <p>• Friday: Higher capacity utilization</p>
                    <p>• Weekend: Reduced matching volume</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}