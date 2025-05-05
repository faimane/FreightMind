import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, TrendingUp, ShieldAlert, PackageCheck, BarChart4, BadgeDollarSign, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

interface ShippingRecommendation {
  recommendedShipmentType: string;
  estimatedCost: {
    min: number;
    max: number;
  };
  estimatedDeliveryDays: {
    min: number;
    max: number;
  };
  packagingTips: string[];
  routeOptimizations: string[];
  costSavingTips: string[];
  risksToMitigate: string[];
  confidenceScore: number;
}

export default function ShippingRecommendations() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [weight, setWeight] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [shipmentType, setShipmentType] = useState('standard');
  const [error, setError] = useState<string | null>(null);
  
  const { mutate, data, isPending } = useMutation<ShippingRecommendation>({
    mutationFn: async () => {
      if (!origin || !destination || !weight || !shipmentType) {
        setError('Please fill out all required fields');
        throw new Error('Missing required fields');
      }
      
      setError(null);
      const response = await apiRequest('POST', '/api/shipping-recommendations', {
        origin,
        destination,
        weight,
        dimensions,
        shipmentType,
      });
      
      return response.json();
    },
  });
  
  const handleGetRecommendations = () => {
    mutate();
  };
  
  const formatShipmentType = (type: string) => {
    switch (type.toLowerCase()) {
      case 'standard':
        return 'Standard';
      case 'express':
        return 'Express';
      case 'priority':
        return 'Priority';
      case 'economy':
        return 'Economy';
      case 'next_day':
      case 'nextday':
      case 'next-day':
        return 'Next Day';
      case 'two_day':
      case 'twoday':
      case 'two-day':
        return 'Two-Day';
      default:
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };
  
  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5 text-primary" />
            Personalized Shipping Recommendations
          </CardTitle>
          <CardDescription>
            Get AI-powered recommendations based on your shipping details and history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 mb-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="origin">Origin Location <span className="text-red-500">*</span></Label>
              <Input
                id="origin"
                placeholder="City, State or Country"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="destination">Destination <span className="text-red-500">*</span></Label>
              <Input
                id="destination"
                placeholder="City, State or Country"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="weight">Package Weight (kg) <span className="text-red-500">*</span></Label>
              <Input
                id="weight"
                type="number"
                min="0.1"
                step="0.1"
                placeholder="Enter weight in kg"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dimensions">Package Dimensions (L×W×H cm)</Label>
              <Input
                id="dimensions"
                placeholder="e.g. 30×20×15"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Optional, but helps with accurate recommendations</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="shipmentType">Shipment Type <span className="text-red-500">*</span></Label>
              <Select value={shipmentType} onValueChange={setShipmentType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select shipment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="express">Express</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="economy">Economy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button
                onClick={handleGetRecommendations}
                disabled={isPending || !origin || !destination || !weight || !shipmentType}
                className="w-full"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Get Recommendations'
                )}
              </Button>
            </div>
          </div>
          
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
      
      {data && (
        <Card>
          <CardHeader>
            <CardTitle>Your Personalized Shipping Recommendations</CardTitle>
            <CardDescription>
              Based on your shipping details and AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold flex items-center">
                    <PackageCheck className="mr-2 h-5 w-5 text-green-500" />
                    Recommended Service
                  </h3>
                  <p className="text-2xl font-bold text-primary">
                    {formatShipmentType(data.recommendedShipmentType)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Optimized for your shipment needs
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center">
                    <BadgeDollarSign className="mr-2 h-4 w-4 text-blue-500" />
                    Estimated Cost
                  </h4>
                  <p className="text-lg font-semibold">
                    ${data.estimatedCost.min.toFixed(2)} - ${data.estimatedCost.max.toFixed(2)}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center">
                    <Clock className="mr-2 h-4 w-4 text-amber-500" />
                    Estimated Delivery Time
                  </h4>
                  <p className="text-lg font-semibold">
                    {data.estimatedDeliveryDays.min === data.estimatedDeliveryDays.max 
                      ? `${data.estimatedDeliveryDays.min} days` 
                      : `${data.estimatedDeliveryDays.min}-${data.estimatedDeliveryDays.max} days`}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center">
                    <BarChart4 className="mr-2 h-4 w-4 text-purple-500" />
                    Confidence Score
                  </h4>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{(data.confidenceScore * 100).toFixed(0)}%</span>
                      <span>
                        {data.confidenceScore >= 0.8 ? 'High' : 
                         data.confidenceScore >= 0.6 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <Progress 
                      value={data.confidenceScore * 100} 
                      className={`h-2 ${getConfidenceColor(data.confidenceScore)}`} 
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    Optimization Insights
                  </h3>
                  
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium">Packaging Tips</h4>
                      <ul className="mt-1 list-disc list-inside text-sm">
                        {data.packagingTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium">Route Optimizations</h4>
                      <ul className="mt-1 list-disc list-inside text-sm">
                        {data.routeOptimizations.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium">Cost Saving Tips</h4>
                      <ul className="mt-1 list-disc list-inside text-sm">
                        {data.costSavingTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium flex items-center">
                        <ShieldAlert className="mr-2 h-4 w-4 text-red-500" />
                        Potential Risks
                      </h4>
                      <ul className="mt-1 list-disc list-inside text-sm">
                        {data.risksToMitigate.map((risk, i) => (
                          <li key={i}>{risk}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 p-4 text-xs text-muted-foreground">
            These recommendations are generated using AI analysis based on the provided shipping details and historical patterns.
            Actual costs and delivery times may vary based on carrier-specific factors.
          </CardFooter>
        </Card>
      )}
    </div>
  );
}