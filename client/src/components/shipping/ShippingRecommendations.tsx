import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { PlaceAutocomplete } from '@/components/ui/place-autocomplete';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

// Define validation schema for shipping recommendation form
const recommendationFormSchema = z.object({
  origin: z.string().min(3, 'Origin must be at least 3 characters'),
  destination: z.string().min(3, 'Destination must be at least 3 characters'),
  weight: z.coerce.number().positive('Weight must be a positive number'),
  dimensions: z.string().optional(),
  shipmentType: z.string().min(1, 'Please select a shipment type')
});

type RecommendationFormValues = z.infer<typeof recommendationFormSchema>;

// Define the structure of a shipping recommendation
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

const shipmentTypes = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  { value: 'priority', label: 'Priority' },
  { value: 'maritime', label: 'Maritime' },
  { value: 'airfreight', label: 'Air Freight' }
];

export default function ShippingRecommendations() {
  const [result, setResult] = useState<ShippingRecommendation | null>(null);
  const [weatherInfo, setWeatherInfo] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('basic');

  // Set up form with default values
  const form = useForm<RecommendationFormValues>({
    resolver: zodResolver(recommendationFormSchema),
    defaultValues: {
      origin: '',
      destination: '',
      weight: 10,
      dimensions: '',
      shipmentType: 'standard'
    }
  });

  // For simple weather check when tab changed to "weather"
  const checkWeatherMutation = useMutation({
    mutationFn: async (data: { origin: string; destination: string }) => {
      const response = await fetch(`/api/recommendations/weather/${encodeURIComponent(data.origin)}/${encodeURIComponent(data.destination)}`);
      if (!response.ok) {
        throw new Error('Failed to fetch weather data');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      setWeatherInfo(data);
    }
  });

  // Setup mutation for recommendation submission
  const recommendationMutation = useMutation({
    mutationFn: async (data: RecommendationFormValues) => {
      const response = await apiRequest('POST', '/api/recommendations/shipping', data);
      return await response.json();
    },
    onSuccess: (data: ShippingRecommendation) => {
      setResult(data);
    }
  });

  // Handle form submission
  const onSubmit = (values: RecommendationFormValues) => {
    recommendationMutation.mutate(values);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    // If switching to weather tab, fetch weather data
    if (value === 'weather' && form.watch('origin') && form.watch('destination')) {
      checkWeatherMutation.mutate({
        origin: form.watch('origin'),
        destination: form.watch('destination')
      });
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">AI-Powered Shipping Recommendations</CardTitle>
          <CardDescription>
            Get intelligent shipping recommendations based on your package details, route, and current weather conditions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="basic" onValueChange={handleTabChange}>
            <TabsList className="mb-4">
              <TabsTrigger value="basic">Package Details</TabsTrigger>
              <TabsTrigger value="weather">Weather Info</TabsTrigger>
            </TabsList>
            <TabsContent value="basic">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="origin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Origin Location</FormLabel>
                          <FormControl>
                            <PlaceAutocomplete 
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Enter origin location"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="destination"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Destination Location</FormLabel>
                          <FormControl>
                            <PlaceAutocomplete 
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Enter destination location"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="weight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weight (kg)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dimensions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dimensions (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Length x Width x Height" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="shipmentType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Shipment Type</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select shipment type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {shipmentTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={recommendationMutation.isPending}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {recommendationMutation.isPending ? 'Analyzing...' : 'Get Recommendations'}
                    </Button>
                  </div>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="weather">
              <div className="space-y-4">
                {!form.watch('origin') || !form.watch('destination') ? (
                  <Alert variant="warning" className="bg-amber-50 border-amber-200">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Origin and destination required</AlertTitle>
                    <AlertDescription>
                      Please enter both origin and destination locations to view weather information.
                    </AlertDescription>
                  </Alert>
                ) : checkWeatherMutation.isPending ? (
                  <div className="text-center py-8">
                    <p>Loading weather data...</p>
                  </div>
                ) : checkWeatherMutation.isError ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      Failed to load weather data. Please try again.
                    </AlertDescription>
                  </Alert>
                ) : weatherInfo ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="bg-sky-50 border-sky-200">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">Origin: {form.watch('origin')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {weatherInfo.originWeather && (
                            <>
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-2xl font-semibold">
                                  {Math.round(weatherInfo.originWeather.main?.temp)}°C
                                </span>
                                <span className="capitalize">
                                  {weatherInfo.originWeather.weather?.[0]?.description || 'Unknown'}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 space-y-1">
                                <div>Humidity: {weatherInfo.originWeather.main?.humidity}%</div>
                                <div>Wind: {weatherInfo.originWeather.wind?.speed} m/s</div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>

                      <Card className="bg-sky-50 border-sky-200">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">Destination: {form.watch('destination')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {weatherInfo.destinationWeather && (
                            <>
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-2xl font-semibold">
                                  {Math.round(weatherInfo.destinationWeather.main?.temp)}°C
                                </span>
                                <span className="capitalize">
                                  {weatherInfo.destinationWeather.weather?.[0]?.description || 'Unknown'}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 space-y-1">
                                <div>Humidity: {weatherInfo.destinationWeather.main?.humidity}%</div>
                                <div>Wind: {weatherInfo.destinationWeather.wind?.speed} m/s</div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle>Route Assessment</CardTitle>
                          <Badge 
                            className={
                              weatherInfo.routeRiskLevel === 'high' 
                                ? 'bg-red-500' 
                                : weatherInfo.routeRiskLevel === 'medium' 
                                  ? 'bg-amber-500' 
                                  : 'bg-green-500'
                            }
                          >
                            {weatherInfo.routeRiskLevel?.toUpperCase() || 'UNKNOWN'} RISK
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <h4 className="font-medium">Weather Recommendations:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {weatherInfo.recommendations?.map((rec: string, index: number) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : null}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {recommendationMutation.isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to generate recommendations. Please try again later.
          </AlertDescription>
        </Alert>
      )}

      {result && (
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-green-50">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <CardTitle>Your Personalized Shipping Recommendation</CardTitle>
            </div>
            <CardDescription>
              Based on your package details, route, and current conditions
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Recommended Shipping Plan</h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700">Recommended Service</h4>
                    <p className="text-2xl font-bold capitalize">{result.recommendedShipmentType}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-700">Estimated Cost</h4>
                      <p className="text-lg font-semibold">
                        ${result.estimatedCost.min.toFixed(2)} - ${result.estimatedCost.max.toFixed(2)}
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-700">Delivery Time</h4>
                      <p className="text-lg font-semibold">
                        {result.estimatedDeliveryDays.min} - {result.estimatedDeliveryDays.max} days
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-700">Confidence Score</h4>
                    <div className="flex items-center mt-1">
                      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full" 
                          style={{ width: `${result.confidenceScore * 100}%` }}
                        ></div>
                      </div>
                      <span className="ml-2 text-sm font-medium">
                        {Math.round(result.confidenceScore * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Cost-Saving Tips</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {result.costSavingTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Risks to Mitigate</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {result.risksToMitigate.map((risk, i) => (
                      <li key={i}>{risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Packaging Tips</h4>
                <ul className="list-disc list-inside space-y-1">
                  {result.packagingTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Route Optimizations</h4>
                <ul className="list-disc list-inside space-y-1">
                  {result.routeOptimizations.map((opt, i) => (
                    <li key={i}>{opt}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-gray-50 border-t border-gray-100 flex justify-between">
            <Button variant="outline" onClick={() => setResult(null)}>
              Start Over
            </Button>
            <Button 
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Use This Recommendation
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}