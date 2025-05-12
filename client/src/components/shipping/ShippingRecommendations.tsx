import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useLanguage } from '@/lib/language-context';
import { useMobile } from '@/hooks/use-mobile';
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
import { AlertCircle, CheckCircle, Download, Printer, CalendarIcon, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { PlaceAutocomplete } from '@/components/ui/place-autocomplete';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// Define validation schema for shipping recommendation form
const recommendationFormSchema = z.object({
  origin: z.string().min(3, 'Origin must be at least 3 characters'),
  destination: z.string().min(3, 'Destination must be at least 3 characters'),
  weight: z.coerce.number().positive('Weight must be a positive number'),
  dimensions: z.string().optional(),
  shipmentType: z.string().min(1, 'Please select a shipment type'),
  shipmentDate: z.date({
    required_error: "Please select a shipment date",
  }),
  routePreference: z.enum(["any", "highway", "normal", "scenic"]).default("any"),
  excludedShipmentTypes: z.array(z.string()).default([]),
  language: z.string().optional(),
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
  { value: 'airfreight', label: 'Airfreight' }
];

export default function ShippingRecommendations() {
  const [result, setResult] = useState<ShippingRecommendation | null>(null);
  const [weatherInfo, setWeatherInfo] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('basic');
  const labelRef = useRef<HTMLDivElement>(null);
  const { currentLanguage } = useLanguage();
  const { isMobile, isTablet, lessThan } = useMobile();
  
  // Function to generate and download PDF shipping label
  const generateShippingLabel = async () => {
    if (!labelRef.current) return;
    
    try {
      // Temporarily make the label visible for html2canvas
      const labelElement = document.getElementById('shipping-label');
      const risksElement = document.getElementById('risks-page');
      const routesElement = document.getElementById('routes-page');
      
      if (labelElement) labelElement.classList.remove('hidden');
      if (risksElement) risksElement.classList.remove('hidden');
      if (routesElement) routesElement.classList.remove('hidden');
      
      // Wait for a moment to ensure everything is rendered
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Create PDF with appropriate dimensions (Letter size: 8.5 x 11 inches)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'in',
        format: [8.5, 11]
      });
      
      // Convert the main label to canvas and add to PDF
      const canvas1 = await html2canvas(labelRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
      });
      
      const imgData1 = canvas1.toDataURL('image/png');
      pdf.addImage(imgData1, 'PNG', 0, 0, 8.5, 11);
      
      // Convert the risks page to canvas and add to PDF as a new page
      if (document.getElementById('risks-content')) {
        pdf.addPage();
        const canvas2 = await html2canvas(document.getElementById('risks-content') as HTMLElement, {
          scale: 2,
          logging: false,
          useCORS: true,
          allowTaint: true,
        });
        
        const imgData2 = canvas2.toDataURL('image/png');
        pdf.addImage(imgData2, 'PNG', 0, 0, 8.5, 11);
      }
      
      // Convert the routes page to canvas and add to PDF as a new page
      if (document.getElementById('routes-content')) {
        pdf.addPage();
        const canvas3 = await html2canvas(document.getElementById('routes-content') as HTMLElement, {
          scale: 2,
          logging: false,
          useCORS: true,
          allowTaint: true,
        });
        
        const imgData3 = canvas3.toDataURL('image/png');
        pdf.addImage(imgData3, 'PNG', 0, 0, 8.5, 11);
      }
      
      // Generate a filename
      const fileName = `freightmind-shipping-label-${Date.now()}.pdf`;
      
      // Save the PDF
      pdf.save(fileName);
      
      // Hide the elements again
      if (labelElement) labelElement.classList.add('hidden');
      if (risksElement) risksElement.classList.add('hidden');
      if (routesElement) routesElement.classList.add('hidden');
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
      shipmentType: 'standard',
      shipmentDate: new Date(),
      routePreference: 'any',
      excludedShipmentTypes: [],
      language: currentLanguage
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
    mutationFn: async (data: any) => {
      console.log('Submitting recommendation request with language:', data.language);
      const response = await apiRequest('POST', '/api/recommendations/shipping', data);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      return await response.json();
    },
    onSuccess: (data: ShippingRecommendation) => {
      console.log('Received recommendation with language:', currentLanguage);
      setResult(data);
    },
    onError: (error) => {
      console.error('Error fetching recommendations:', error);
    }
  });

  // Handle form submission
  const onSubmit = (values: RecommendationFormValues) => {
    // Prepare data for submission with proper date format
    const dataWithLanguage = {
      ...values,
      shipmentDate: values.shipmentDate.toISOString(), // Convert to ISO string for API
      language: currentLanguage
    };
    
    console.log('Submitting with data:', dataWithLanguage);
    recommendationMutation.mutate(dataWithLanguage);
  };

  // Update the language value when the user changes their language preference
  useEffect(() => {
    form.setValue('language', currentLanguage);
  }, [currentLanguage, form]);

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
    <div className="container mx-auto py-3 sm:py-4 md:py-6 space-y-4 sm:space-y-6 md:space-y-8 px-2 sm:px-4 md:px-6">
      <Card className="border shadow-sm sm:shadow">
        <CardHeader className="p-3 sm:p-4 md:p-6 space-y-1 sm:space-y-2">
          <CardTitle className="text-responsive-xl">
            {isMobile ? "AI Shipping Advisor" : "AI-Powered Shipping Recommendations"}
          </CardTitle>
          <CardDescription className="text-responsive-sm">
            Get intelligent shipping recommendations based on your package details, route, and current weather conditions
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 md:p-6">
          <Tabs defaultValue="basic" onValueChange={handleTabChange}>
            <TabsList className="mb-3 sm:mb-4 w-full grid grid-cols-2 md:w-auto md:flex">
              <TabsTrigger value="basic" className="text-xs sm:text-sm py-1.5 sm:py-2">
                {isMobile ? "Package" : "Package Details"}
              </TabsTrigger>
              <TabsTrigger value="weather" className="text-xs sm:text-sm py-1.5 sm:py-2">
                {isMobile ? "Weather" : "Weather Info"}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="basic">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="shipmentDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel className="text-sm">Shipment Date</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={`w-full pl-3 text-left text-xs md:text-sm font-normal h-8 md:h-10 ${!field.value ? "text-muted-foreground" : ""}`}
                                >
                                  {field.value ? (
                                    format(field.value, "PPP")
                                  ) : (
                                    <span>Pick a date</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-3 w-3 md:h-4 md:w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date("1900-01-01")}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="shipmentType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Shipment Type</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8 md:h-10 text-xs md:text-sm">
                                <SelectValue placeholder="Select shipment type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {shipmentTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value} className="text-xs md:text-sm">
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <FormField
                      control={form.control}
                      name="routePreference"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Route Preference</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="h-8 md:h-10 text-xs md:text-sm">
                                <SelectValue placeholder="Select route preference" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="any" className="text-xs md:text-sm">Any Route Type</SelectItem>
                              <SelectItem value="highway" className="text-xs md:text-sm">Highway (Faster)</SelectItem>
                              <SelectItem value="normal" className="text-xs md:text-sm">Normal Roads</SelectItem>
                              <SelectItem value="scenic" className="text-xs md:text-sm">Scenic Route</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="excludedShipmentTypes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Excluded Shipment Types</FormLabel>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {shipmentTypes.map((type) => (
                              <Badge 
                                key={type.value}
                                variant={field.value.includes(type.value) ? "destructive" : "outline"}
                                className="cursor-pointer text-xs md:text-sm px-1.5 md:px-2.5 py-0.5 md:py-1"
                                onClick={() => {
                                  const newValue = field.value.includes(type.value)
                                    ? field.value.filter(t => t !== type.value)
                                    : [...field.value, type.value];
                                  field.onChange(newValue);
                                }}
                              >
                                {type.label}
                                {field.value.includes(type.value) && " ✕"}
                              </Badge>
                            ))}
                          </div>
                          <p className="text-[10px] md:text-xs text-gray-500 mt-1">Click to toggle exclusion of shipment types</p>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end mt-4 md:mt-6">
                    <Button 
                      type="submit" 
                      disabled={recommendationMutation.isPending}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4 w-full sm:w-auto"
                    >
                      {recommendationMutation.isPending ? (
                        <>
                          <Loader2 className="mr-1.5 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                          {isMobile ? "Processing..." : "Analyzing..."}
                        </>
                      ) : isMobile ? "Get Recommendations" : "Get Shipping Recommendations"}
                    </Button>
                  </div>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="weather">
              <div className="space-y-4">
                {!form.watch('origin') || !form.watch('destination') ? (
                  <Alert className="bg-amber-50 border-amber-200">
                    <AlertCircle className="h-3 w-3 md:h-4 md:w-4" />
                    <AlertTitle className="text-sm md:text-base">Origin and destination required</AlertTitle>
                    <AlertDescription className="text-xs md:text-sm">
                      Please enter both origin and destination locations to view weather information.
                    </AlertDescription>
                  </Alert>
                ) : checkWeatherMutation.isPending ? (
                  <div className="text-center py-6 md:py-8">
                    <Loader2 className="animate-spin h-8 w-8 md:h-10 md:w-10 text-primary mx-auto mb-2" />
                    <p className="text-xs md:text-sm">Loading weather data...</p>
                  </div>
                ) : checkWeatherMutation.isError ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-3 w-3 md:h-4 md:w-4" />
                    <AlertTitle className="text-sm md:text-base">Error</AlertTitle>
                    <AlertDescription className="text-xs md:text-sm">
                      Failed to load weather data. Please try again.
                    </AlertDescription>
                  </Alert>
                ) : weatherInfo ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                      <Card className="bg-sky-50 border-sky-200">
                        <CardHeader className="pb-2 p-3 md:p-4">
                          <CardTitle className="text-base md:text-lg truncate">Origin: {form.watch('origin')}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 md:p-4">
                          {weatherInfo.originWeather && (
                            <>
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-xl md:text-2xl font-semibold">
                                  {Math.round(weatherInfo.originWeather.main?.temp)}°C
                                </span>
                                <span className="capitalize text-sm md:text-base">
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
                        <CardHeader className="pb-2 p-3 md:p-4">
                          <CardTitle className="text-base md:text-lg truncate">Destination: {form.watch('destination')}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 md:p-4">
                          {weatherInfo.destinationWeather && (
                            <>
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-xl md:text-2xl font-semibold">
                                  {Math.round(weatherInfo.destinationWeather.main?.temp)}°C
                                </span>
                                <span className="capitalize text-sm md:text-base">
                                  {weatherInfo.destinationWeather.weather?.[0]?.description || 'Unknown'}
                                </span>
                              </div>
                              <div className="text-xs md:text-sm text-gray-600 space-y-1">
                                <div>Humidity: {weatherInfo.destinationWeather.main?.humidity}%</div>
                                <div>Wind: {weatherInfo.destinationWeather.wind?.speed} m/s</div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader className="pb-2 p-3 md:p-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <CardTitle className="text-base md:text-lg">Route Assessment</CardTitle>
                          <Badge 
                            className={`text-xs md:text-sm py-1 ${
                              weatherInfo.routeRiskLevel === 'high' 
                                ? 'bg-red-500' 
                                : weatherInfo.routeRiskLevel === 'medium' 
                                  ? 'bg-amber-500' 
                                  : 'bg-green-500'
                            }`}
                          >
                            {weatherInfo.routeRiskLevel?.toUpperCase() || 'UNKNOWN'} RISK
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-3 md:p-4">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm md:text-base">Weather Recommendations:</h4>
                          <ul className="list-disc list-inside space-y-1 text-xs md:text-sm">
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
            <CardHeader className="bg-green-50 p-3 md:p-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
                <CardTitle className="text-base md:text-lg">Your Personalized Shipping Recommendation</CardTitle>
              </div>
              <CardDescription className="text-xs md:text-sm">
                Based on your package details, route, and current conditions
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 md:pt-6 p-3 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                <div>
                  <h3 className="text-lg md:text-xl font-semibold mb-2 md:mb-4">Recommended Shipping Plan</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm md:text-base font-medium text-gray-700">Recommended Service</h4>
                      <p className="text-xl md:text-2xl font-bold capitalize">{result.recommendedShipmentType}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm md:text-base font-medium text-gray-700">Estimated Cost</h4>
                        <p className="text-base md:text-lg font-semibold">
                          ${result.estimatedCost.min.toFixed(2)} - ${result.estimatedCost.max.toFixed(2)}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm md:text-base font-medium text-gray-700">Delivery Time</h4>
                        <p className="text-base md:text-lg font-semibold">
                          {result.estimatedDeliveryDays.min} - {result.estimatedDeliveryDays.max} days
                        </p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm md:text-base font-medium text-gray-700">Confidence Score</h4>
                      <div className="flex items-center mt-1">
                        <div className="h-1.5 md:h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full" 
                            style={{ width: `${result.confidenceScore * 100}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-xs md:text-sm font-medium">
                          {Math.round(result.confidenceScore * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm md:text-base font-medium text-gray-700 mb-1 md:mb-2">Cost-Saving Tips</h4>
                    <ul className="list-disc list-inside space-y-0.5 md:space-y-1 text-xs md:text-sm">
                      {result.costSavingTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-sm md:text-base font-medium text-gray-700 mb-1 md:mb-2">Risks to Mitigate</h4>
                    <ul className="list-disc list-inside space-y-0.5 md:space-y-1 text-xs md:text-sm">
                      {result.risksToMitigate.map((risk, i) => (
                        <li key={i}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm md:text-base font-medium text-gray-700 mb-1 md:mb-2">Packaging Tips</h4>
                  <ul className="list-disc list-inside space-y-0.5 md:space-y-1 text-xs md:text-sm">
                    {result.packagingTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-sm md:text-base font-medium text-gray-700 mb-1 md:mb-2">Route Optimizations</h4>
                  <ul className="list-disc list-inside space-y-0.5 md:space-y-1 text-xs md:text-sm">
                    {result.routeOptimizations.map((opt, i) => (
                      <li key={i}>{opt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row justify-between gap-2 p-3 md:p-6">
              <Button 
                variant="outline" 
                onClick={() => setResult(null)} 
                className="text-xs md:text-sm h-8 md:h-10"
              >
                Start Over
              </Button>
              <Button 
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-xs md:text-sm h-8 md:h-10"
                onClick={generateShippingLabel}
              >
                <Printer className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                Generate Shipping Label
              </Button>
            </CardFooter>
          </Card>

          {/* Hidden elements that will be converted to PDF */}
          <div id="shipping-label" className="hidden">
            <div ref={labelRef} className="p-8 bg-white" style={{ width: "8.5in", height: "11in", position: "relative" }}>
              <div className="border-4 border-gray-800 h-full p-6 relative overflow-hidden">
                {/* FreightMind header */}
                <div className="flex justify-between items-center border-b-2 border-gray-800 pb-4 mb-6">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 text-transparent bg-clip-text">
                    FreightMind
                  </h1>
                  <div className="text-right">
                    <p className="font-bold">Official Shipping Label</p>
                    <p className="text-sm text-gray-600">AI-Optimized Logistics</p>
                  </div>
                </div>

                {/* Shipment Info */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="border-2 border-gray-300 p-5 rounded-md bg-blue-50">
                    <h2 className="text-xl font-bold mb-2 uppercase text-gray-800">From</h2>
                    <p className="font-medium text-xl">{form.getValues().origin}</p>
                  </div>
                  <div className="border-2 border-gray-300 p-5 rounded-md bg-green-50">
                    <h2 className="text-xl font-bold mb-2 uppercase text-gray-800">To</h2>
                    <p className="font-medium text-xl">{form.getValues().destination}</p>
                  </div>
                </div>

                {/* Service Type */}
                <div className="border-2 border-gray-800 bg-gradient-to-r from-indigo-50 via-gray-100 to-indigo-50 p-5 mb-6 rounded-md">
                  <h2 className="text-2xl font-bold text-center uppercase bg-gradient-to-r from-blue-700 to-indigo-700 text-transparent bg-clip-text mb-2">
                    {result.recommendedShipmentType}
                  </h2>
                  <div className="flex flex-col md:flex-row justify-center space-y-4 md:space-y-0 md:space-x-12 mt-3">
                    <div className="text-center px-4 py-2 bg-white rounded-md shadow-sm">
                      <p className="text-base text-gray-600 mb-1">Ship Date</p>
                      <p className="font-bold text-xl">{format(form.getValues().shipmentDate, 'MMM dd, yyyy')}</p>
                    </div>
                    <div className="text-center px-4 py-2 bg-white rounded-md shadow-sm">
                      <p className="text-base text-gray-600 mb-1">Est. Delivery</p>
                      <p className="font-bold text-xl">{result.estimatedDeliveryDays.min}-{result.estimatedDeliveryDays.max} Days</p>
                    </div>
                    <div className="text-center px-4 py-2 bg-white rounded-md shadow-sm">
                      <p className="text-base text-gray-600 mb-1">Weight</p>
                      <p className="font-bold text-xl">{form.getValues().weight} kg</p>
                    </div>
                    {form.getValues().dimensions && (
                      <div className="text-center px-4 py-2 bg-white rounded-md shadow-sm">
                        <p className="text-base text-gray-600 mb-1">Dimensions</p>
                        <p className="font-bold text-xl">{form.getValues().dimensions}</p>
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
                <div className="border-2 border-gray-300 p-5 rounded-md mb-4">
                  <h2 className="font-bold text-xl mb-3 uppercase text-gray-800">Handling Instructions</h2>
                  <ul className="list-disc list-inside">
                    {result.packagingTips.slice(0, 2).map((tip, i) => (
                      <li key={i} className="text-base mb-2">{tip}</li>
                    ))}
                    {result.risksToMitigate.slice(0, 1).map((risk, i) => (
                      <li key={i} className="text-base font-semibold">{risk}</li>
                    ))}
                  </ul>
                </div>

                {/* Footer */}
                <div className="absolute bottom-8 left-6 right-6 text-center text-sm text-gray-600 border-t border-gray-200 pt-3">
                  <p>This shipping label was generated by FreightMind AI on {new Date().toLocaleDateString()}</p>
                  <p>For customer service, contact support@freightmind.com</p>
                  <p className="mt-2 font-bold text-blue-600">See additional pages for detailed risks and route optimizations</p>
                </div>
              </div>
            </div>
          </div>

          {/* Risks to Mitigate Page */}
          <div id="risks-page" className="hidden">
            <div id="risks-content" className="p-8 bg-white" style={{ width: "8.5in", height: "11in", position: "relative" }}>
              <div className="border-4 border-gray-800 h-full p-6 relative overflow-hidden">
                {/* FreightMind header */}
                <div className="flex justify-between items-center border-b-2 border-gray-800 pb-4 mb-6">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 text-transparent bg-clip-text">
                    FreightMind
                  </h1>
                  <div className="text-right">
                    <p className="font-bold">Shipping Risk Analysis</p>
                    <p className="text-sm text-gray-600">Page 2 of 3</p>
                  </div>
                </div>

                {/* Shipment Info Summary */}
                <div className="bg-gray-100 p-5 rounded-md mb-6">
                  <div className="flex flex-col md:flex-row justify-between">
                    <div className="mb-3 md:mb-0">
                      <p className="text-base text-gray-600 mb-1">From: <span className="font-medium text-lg text-gray-800">{form.getValues().origin}</span></p>
                      <p className="text-base text-gray-600">To: <span className="font-medium text-lg text-gray-800">{form.getValues().destination}</span></p>
                      <p className="text-base text-gray-600 mt-1">Ship Date: <span className="font-medium text-lg text-gray-800">{format(form.getValues().shipmentDate, 'MMM dd, yyyy')}</span></p>
                      <p className="text-base text-gray-600 mt-1">Route Preference: <span className="font-medium text-lg text-gray-800 capitalize">{form.getValues().routePreference}</span></p>
                    </div>
                    <div>
                      <p className="text-base text-gray-600 mb-1">Service: <span className="font-medium text-lg text-gray-800">{result.recommendedShipmentType}</span></p>
                      <p className="text-base text-gray-600">Weight: <span className="font-medium text-lg text-gray-800">{form.getValues().weight} kg</span></p>
                      {form.getValues().excludedShipmentTypes.length > 0 && (
                        <p className="text-base text-gray-600 mt-1">Excluded Types: <span className="font-medium text-lg text-gray-800">{form.getValues().excludedShipmentTypes.join(', ')}</span></p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Content - Risks to Mitigate */}
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b border-gray-300">
                    <span className="text-red-600 mr-2">⚠</span>
                    Risks to Mitigate
                  </h2>
                  
                  <div className="space-y-6 max-h-[240px] overflow-y-auto pr-2">
                    {result.risksToMitigate.map((risk, i) => (
                      <div key={i} className="border-l-4 border-red-500 pl-6 py-3">
                        <h3 className="font-bold text-xl mb-3">Risk #{i+1}</h3>
                        <p className="text-gray-800 text-lg">{risk}</p>
                      </div>
                    ))}

                    {/* If we need to add more information but there aren't enough risks */}
                    {result.risksToMitigate.length < 3 && (
                      <div className="border-l-4 border-orange-400 pl-6 py-3">
                        <h3 className="font-bold text-xl mb-3">General Risk Considerations</h3>
                        <p className="text-gray-800 text-lg">
                          When shipping between {form.getValues().origin} and {form.getValues().destination}, 
                          be aware of potential seasonal weather changes that may affect delivery times.
                          Consider adding 1-2 days buffer to expected delivery time during peak seasons.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Risk Level Summary */}
                <div className="border-2 border-gray-300 p-4 rounded-md mb-6 bg-gradient-to-r from-red-50 to-orange-50">
                  <h3 className="font-bold text-xl mb-4 text-gray-800">Overall Risk Assessment</h3>
                  
                  <div className="flex flex-col md:flex-row items-center mb-3">
                    <div className="w-full md:w-3/4 mb-4 md:mb-0 md:mr-5">
                      <div className="w-full bg-gray-200 rounded-full h-5 mb-2">
                        <div className={`h-5 rounded-full ${
                          result.risksToMitigate.length > 3 
                            ? "bg-red-600" 
                            : result.risksToMitigate.length > 1 
                              ? "bg-orange-500" 
                              : "bg-yellow-500"
                        }`} style={{ width: `${(result.risksToMitigate.length / 5) * 100}%` }}></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Lower Risk</span>
                        <span>Higher Risk</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center">
                      <div className={`text-white font-bold text-xl px-5 py-2 rounded-full ${
                        result.risksToMitigate.length > 3 
                          ? "bg-red-600" 
                          : result.risksToMitigate.length > 1 
                            ? "bg-orange-500" 
                            : "bg-yellow-500"
                      }`}>
                        {result.risksToMitigate.length > 3 ? "High" : result.risksToMitigate.length > 1 ? "Medium" : "Low"} Risk
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-base mt-4 text-center">
                    This shipment has been assessed as <span className="font-medium">{result.risksToMitigate.length > 3 ? "high" : result.risksToMitigate.length > 1 ? "medium" : "low"} risk</span>. 
                    Please review all identified risks on this page and take appropriate precautions.
                  </p>
                </div>

                {/* Footer */}
                <div className="absolute bottom-8 left-6 right-6 text-center text-sm text-gray-600 border-t border-gray-200 pt-3">
                  <p>Risk analysis provided by FreightMind AI on {new Date().toLocaleDateString()}</p>
                  <p className="font-medium">For questions about these risks, contact risk@freightmind.com</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Route Optimizations Page */}
          <div id="routes-page" className="hidden">
            <div id="routes-content" className="p-8 bg-white" style={{ width: "8.5in", height: "11in", position: "relative" }}>
              <div className="border-4 border-gray-800 h-full p-6 relative overflow-hidden">
                {/* FreightMind header */}
                <div className="flex justify-between items-center border-b-2 border-gray-800 pb-4 mb-6">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 text-transparent bg-clip-text">
                    FreightMind
                  </h1>
                  <div className="text-right">
                    <p className="font-bold">Route Optimization Plan</p>
                    <p className="text-sm text-gray-600">Page 3 of 3</p>
                  </div>
                </div>

                {/* Shipment Info Summary */}
                <div className="bg-gray-100 p-5 rounded-md mb-6">
                  <div className="flex flex-col md:flex-row justify-between">
                    <div className="mb-3 md:mb-0">
                      <p className="text-base text-gray-600 mb-1">Origin: <span className="font-medium text-lg text-gray-800">{form.getValues().origin}</span></p>
                      <p className="text-base text-gray-600">Destination: <span className="font-medium text-lg text-gray-800">{form.getValues().destination}</span></p>
                      <p className="text-base text-gray-600 mt-1">Ship Date: <span className="font-medium text-lg text-gray-800">{format(form.getValues().shipmentDate, 'MMM dd, yyyy')}</span></p>
                      <p className="text-base text-gray-600 mt-1">Route Preference: <span className="font-medium text-lg text-gray-800 capitalize">{form.getValues().routePreference}</span></p>
                    </div>
                    <div>
                      <p className="text-base text-gray-600 mb-1">Est. Delivery: <span className="font-medium text-lg text-gray-800">{result.estimatedDeliveryDays.min}-{result.estimatedDeliveryDays.max} days</span></p>
                      <p className="text-base text-gray-600">Service: <span className="font-medium text-lg text-gray-800">{result.recommendedShipmentType}</span></p>
                      {form.getValues().excludedShipmentTypes.length > 0 && (
                        <p className="text-base text-gray-600 mt-1">Excluded Types: <span className="font-medium text-lg text-gray-800">{form.getValues().excludedShipmentTypes.join(', ')}</span></p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Content - Route Optimizations */}
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-800 mb-6 pb-2 border-b border-gray-300">
                    <span className="text-green-600 mr-2">🗺️</span>
                    Route Optimizations
                  </h2>
                  
                  <div className="space-y-6 max-h-[240px] overflow-y-auto pr-2">
                    {result.routeOptimizations.map((opt, i) => (
                      <div key={i} className="border-l-4 border-green-500 pl-4 py-3">
                        <h3 className="font-bold text-xl mb-3">Route Strategy #{i+1}</h3>
                        <p className="text-gray-800 text-lg">{opt}</p>
                      </div>
                    ))}

                    {/* Additional route information if needed */}
                    {result.routeOptimizations.length < 3 && (
                      <div className="border-l-4 border-blue-400 pl-4 py-3">
                        <h3 className="font-bold text-xl mb-3">Transportation Recommendations</h3>
                        <p className="text-gray-800 text-lg">
                          Based on historical data between {form.getValues().origin} and {form.getValues().destination}, 
                          the {result.recommendedShipmentType} service is recommended for optimal performance.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cost Savings */}
                <div className="border-2 border-gray-300 p-4 rounded-md mb-6">
                  <h3 className="font-bold text-xl mb-4 text-green-700">Cost Saving Opportunities</h3>
                  <div className="grid grid-cols-1 gap-y-3 mb-5">
                    {result.costSavingTips.map((tip, i) => (
                      <div key={i} className="flex items-start">
                        <div className="text-green-600 mr-3 mt-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <p className="text-base">{tip}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-100">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                      <div className="mb-4 md:mb-0 text-center md:text-left">
                        <p className="text-lg text-gray-600 mb-1">Standard Cost:</p>
                        <p className="text-xl font-medium text-gray-700">${result.estimatedCost.max.toFixed(2)}</p>
                        <p className="text-lg text-gray-600 mt-2 mb-1">Optimized Cost:</p>
                        <p className="text-xl font-medium text-green-600">${result.estimatedCost.min.toFixed(2)}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center bg-white p-4 rounded-lg shadow-sm border border-green-200">
                        <p className="text-sm uppercase font-medium text-gray-600">Potential Savings</p>
                        <p className="text-3xl font-bold text-green-600 my-2">
                          ${(result.estimatedCost.max - result.estimatedCost.min).toFixed(2)}
                        </p>
                        <div className="bg-green-100 px-4 py-1 rounded-full">
                          <p className="text-sm font-medium text-green-700">
                            {Math.round(((result.estimatedCost.max - result.estimatedCost.min) / result.estimatedCost.max) * 100)}% reduced cost
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="absolute bottom-8 left-6 right-6 text-center text-sm text-gray-600 border-t border-gray-200 pt-3">
                  <p>Route optimization recommendations by FreightMind AI on {new Date().toLocaleDateString()}</p>
                  <p className="font-medium">For carrier coordination questions, contact routing@freightmind.com</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}