import { useState, useRef } from 'react';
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
import { AlertCircle, CheckCircle, Download, Printer } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { PlaceAutocomplete } from '@/components/ui/place-autocomplete';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  const labelRef = useRef<HTMLDivElement>(null);
  
  // Function to generate and download PDF shipping label
  const generateShippingLabel = async () => {
    if (!labelRef.current) return;
    
    try {
      // Temporarily make the label visible for html2canvas
      const labelElement = document.getElementById('shipping-label');
      if (labelElement) {
        labelElement.classList.remove('hidden');
      }
      
      // Wait for a moment to ensure everything is rendered
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Convert the label to canvas
      const canvas = await html2canvas(labelRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
      });
      
      // Create PDF with appropriate dimensions (Letter size: 8.5 x 11 inches)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'in',
        format: [8.5, 11]
      });
      
      // Add the label as an image to the PDF
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, 8.5, 11);
      
      // Generate a filename
      const fileName = `logitrack-shipping-label-${Date.now()}.pdf`;
      
      // Save the PDF
      pdf.save(fileName);
      
      // Hide the label again
      if (labelElement) {
        labelElement.classList.add('hidden');
      }
    } catch (error) {
      console.error('Error generating shipping label:', error);
      alert('Failed to generate shipping label. Please try again.');
    }
  };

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
                  <Alert className="bg-amber-50 border-amber-200">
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
        <>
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
                onClick={generateShippingLabel}
              >
                <Printer className="mr-2 h-4 w-4" />
                Generate Shipping Label
              </Button>
            </CardFooter>
          </Card>

          {/* Hidden element that will be converted to PDF */}
          <div id="shipping-label" className="hidden">
            <div ref={labelRef} className="p-8 bg-white" style={{ width: "8.5in", height: "11in", position: "relative" }}>
              <div className="border-4 border-gray-800 h-full p-6 relative">
                {/* LogiTrack header */}
                <div className="flex justify-between items-center border-b-2 border-gray-800 pb-4 mb-6">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 text-transparent bg-clip-text">
                    LogiTrack
                  </h1>
                  <div className="text-right">
                    <p className="font-bold">Official Shipping Label</p>
                    <p className="text-sm text-gray-600">AI-Optimized Logistics</p>
                  </div>
                </div>

                {/* Shipment Info */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="border-2 border-gray-300 p-4 rounded-md">
                    <h2 className="text-lg font-bold mb-1 uppercase text-gray-800">From</h2>
                    <p className="font-medium text-lg">{form.getValues().origin}</p>
                  </div>
                  <div className="border-2 border-gray-300 p-4 rounded-md">
                    <h2 className="text-lg font-bold mb-1 uppercase text-gray-800">To</h2>
                    <p className="font-medium text-lg">{form.getValues().destination}</p>
                  </div>
                </div>

                {/* Service Type */}
                <div className="border-2 border-gray-800 bg-gray-100 p-4 mb-6 rounded-md">
                  <h2 className="text-xl font-bold text-center uppercase">
                    {result.recommendedShipmentType}
                  </h2>
                  <div className="flex justify-center space-x-10 mt-2">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Est. Delivery</p>
                      <p className="font-bold">{result.estimatedDeliveryDays.min}-{result.estimatedDeliveryDays.max} Days</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Weight</p>
                      <p className="font-bold">{form.getValues().weight} kg</p>
                    </div>
                    {form.getValues().dimensions && (
                      <div className="text-center">
                        <p className="text-sm text-gray-600">Dimensions</p>
                        <p className="font-bold">{form.getValues().dimensions}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Barcode and Tracking */}
                <div className="flex flex-col items-center mb-6">
                  {/* This is a simulated barcode with just styling */}
                  <div className="w-3/4 h-20 mx-auto mb-2 flex items-center justify-between">
                    <div className="flex h-full">
                      {[...Array(40)].map((_, i) => (
                        <div 
                          key={i} 
                          className="h-full w-1 mx-0.5 bg-black" 
                          style={{ 
                            height: '100%', 
                            width: `${Math.random() * 3 + 1}px`,
                            marginLeft: `${Math.random() * 2 + 1}px` 
                          }}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <p className="text-lg font-mono font-bold tracking-widest">
                    LT{Math.floor(Math.random() * 10000000).toString().padStart(8, '0')}
                  </p>
                </div>

                {/* Key Notes */}
                <div className="border-2 border-gray-300 p-4 rounded-md mb-4">
                  <h2 className="font-bold mb-2 uppercase text-gray-800">Handling Instructions</h2>
                  <ul className="list-disc list-inside">
                    {result.packagingTips.slice(0, 2).map((tip, i) => (
                      <li key={i} className="text-sm mb-1">{tip}</li>
                    ))}
                    {result.risksToMitigate.slice(0, 1).map((risk, i) => (
                      <li key={i} className="text-sm font-semibold">{risk}</li>
                    ))}
                  </ul>
                </div>

                {/* Footer */}
                <div className="absolute bottom-6 left-6 right-6 text-center text-xs text-gray-500">
                  <p>This shipping label was generated by LogiTrack AI on {new Date().toLocaleDateString()}</p>
                  <p>For customer service, contact support@logitrack.com</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}