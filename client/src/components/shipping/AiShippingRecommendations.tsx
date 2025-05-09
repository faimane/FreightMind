import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/lib/language-context';
import { apiRequest } from '@/lib/queryClient';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceAutocomplete } from '@/components/ui/place-autocomplete';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TruckIcon,
  BrainCircuit,
  PackageOpen,
  Truck,
  BarChart4,
  MapPin,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Cloud,
  Thermometer,
  Wind,
  CloudRain,
  Sun,
  ArrowRight,
} from 'lucide-react';

// Form schema for recommendation requests
const recommendationFormSchema = z.object({
  origin: z.string().min(2, { message: 'Origin location is required' }),
  destination: z.string().min(2, { message: 'Destination location is required' }),
  weight: z.coerce.number().min(0.1, { message: 'Weight must be greater than 0' }),
  dimensions: z.string().optional(),
  shipmentType: z.string().min(1, { message: 'Please select a shipment type' }),
  language: z.string().optional(),
});

type RecommendationFormValues = z.infer<typeof recommendationFormSchema>;

// Interface for shipping recommendations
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

// Interface for weather information
interface WeatherInfo {
  origin: {
    condition: string;
    temperature: number;
    precipitation: number;
  };
  destination: {
    condition: string; 
    temperature: number;
    precipitation: number;
  };
  route: {
    alerts: string[];
    conditions: string;
  };
}

// Previous shipment data for improved recommendations
interface ShipmentHistory {
  id: string;
  date: string;
  origin: string;
  destination: string;
  cost: number;
  deliveryTime: number;
  issues?: string[];
}

export default function AiShippingRecommendations() {
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();
  const [recommendation, setRecommendation] = useState<ShippingRecommendation | null>(null);
  const [weatherInfo, setWeatherInfo] = useState<WeatherInfo | null>(null);
  const [shipmentHistory, setShipmentHistory] = useState<ShipmentHistory[]>([]);
  const [showWeatherInfo, setShowWeatherInfo] = useState(false);
  const [showHistoryInfo, setShowHistoryInfo] = useState(false);
  
  // Used to track if component is mounted
  const isMounted = useRef(true);
  
  // Component mount and unmount handling
  useEffect(() => {
    isMounted.current = true;
    
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  // Query user's shipment history for improved recommendations
  const { data: userShipments } = useQuery({
    queryKey: ['/api/shipments'],
  });
  
  // Create sample shipment history data for demonstration
  useEffect(() => {
    // This is for demonstration - normally we would use real data from the API
    const demoHistory: ShipmentHistory[] = [
      {
        id: "1",
        date: "4/28/2025",
        origin: "New York, NY",
        destination: "Boston, MA",
        cost: 78.50,
        deliveryTime: 2,
        issues: []
      },
      {
        id: "2",
        date: "4/15/2025",
        origin: "Chicago, IL",
        destination: "Detroit, MI",
        cost: 65.25,
        deliveryTime: 1,
        issues: []
      },
      {
        id: "3",
        date: "4/5/2025",
        origin: "Los Angeles, CA",
        destination: "San Francisco, CA",
        cost: 89.99,
        deliveryTime: 3,
        issues: ['Delivery delay']
      }
    ];
    
    if (isMounted.current) {
      setShipmentHistory(demoHistory);
    }
  }, []);
  
  const form = useForm<RecommendationFormValues>({
    resolver: zodResolver(recommendationFormSchema),
    defaultValues: {
      origin: '',
      destination: '',
      weight: 1,
      dimensions: '',
      shipmentType: 'standard',
    },
  });

  const recommendationMutation = useMutation({
    mutationFn: async (data: RecommendationFormValues) => {
      console.log("Sending recommendation request with data:", JSON.stringify(data));
      try {
        const response = await apiRequest('POST', '/api/shipping/recommendations', data);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          console.error("API error response:", errorData);
          throw new Error(errorData?.message || `Request failed with status ${response.status}`);
        }
        
        const responseData = await response.json();
        console.log("Received recommendation response:", responseData);
        return responseData;
      } catch (err) {
        console.error("Error in recommendation request:", err);
        throw err;
      }
    },
    onSuccess: (data) => {
      console.log("Recommendation mutation success with data:", data);
      
      // Validate the data structure matches what we expect
      if (!data || typeof data !== 'object') {
        console.error("Invalid recommendation data format:", data);
        toast({
          title: 'Error displaying recommendations',
          description: 'The recommendation data is not in the expected format',
          variant: 'destructive',
        });
        return;
      }
      
      // Create a properly formatted recommendation object to ensure all fields are present
      const formattedRecommendation: ShippingRecommendation = {
        recommendedShipmentType: data.recommendedShipmentType || 'standard',
        estimatedCost: {
          min: data.estimatedCost?.min || 0,
          max: data.estimatedCost?.max || 0
        },
        estimatedDeliveryDays: {
          min: data.estimatedDeliveryDays?.min || 0,
          max: data.estimatedDeliveryDays?.max || 0
        },
        packagingTips: Array.isArray(data.packagingTips) ? data.packagingTips : [],
        routeOptimizations: Array.isArray(data.routeOptimizations) ? data.routeOptimizations : [],
        costSavingTips: Array.isArray(data.costSavingTips) ? data.costSavingTips : [],
        risksToMitigate: Array.isArray(data.risksToMitigate) ? data.risksToMitigate : [],
        confidenceScore: typeof data.confidenceScore === 'number' ? data.confidenceScore : 0.7
      };
      
      console.log("Setting formatted recommendation:", formattedRecommendation);
      
      // Only update state if component is still mounted
      if (isMounted.current) {
        // Use a direct state update approach to ensure the state is properly updated
        setRecommendation(formattedRecommendation);
        
        toast({
          title: 'Recommendations generated',
          description: 'AI-powered shipping recommendations are ready.',
        });
      }
    },
    onError: (error) => {
      console.error("Recommendation mutation error:", error);
      if (isMounted.current) {
        toast({
          title: 'Failed to generate recommendations',
          description: error instanceof Error ? error.message : 'Please try again',
          variant: 'destructive',
        });
      }
    },
  });

  // Generate simulated weather information for a given location
  const generateWeatherInfo = (origin: string, destination: string): WeatherInfo => {
    // Simulating weather data for demonstration
    const weatherConditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Rain', 'Thunderstorm', 'Snow'];
    const randomConditionOrigin = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    const randomConditionDest = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    
    const weather: WeatherInfo = {
      origin: {
        condition: randomConditionOrigin,
        temperature: Math.floor(Math.random() * 30) + 5, // 5 to 35 degrees
        precipitation: randomConditionOrigin.includes('Rain') || randomConditionOrigin.includes('Snow') ? 
                       Math.random() * 0.8 : 0,
      },
      destination: {
        condition: randomConditionDest,
        temperature: Math.floor(Math.random() * 30) + 5,
        precipitation: randomConditionDest.includes('Rain') || randomConditionDest.includes('Snow') ? 
                       Math.random() * 0.8 : 0,
      },
      route: {
        conditions: `Mostly ${randomConditionOrigin === randomConditionDest ? 
                     randomConditionOrigin : 
                     `${randomConditionOrigin} changing to ${randomConditionDest}`}`,
        alerts: [],
      }
    };
    
    // Add random weather alerts if applicable
    if (weather.origin.condition.includes('Storm') || weather.destination.condition.includes('Storm')) {
      weather.route.alerts.push('Severe Weather Warning: Thunderstorms may cause delays');
    }
    
    if (weather.origin.condition.includes('Snow') || weather.destination.condition.includes('Snow')) {
      weather.route.alerts.push('Winter Weather Advisory: Snow may affect road conditions');
    }
    
    if (Math.random() > 0.7) {
      weather.route.alerts.push('High Traffic Alert: Congestion expected on major highways');
    }
    
    return weather;
  };
  
  const onSubmit = (data: RecommendationFormValues) => {
    // Set weather information for enhanced recommendations
    const generatedWeather = generateWeatherInfo(data.origin, data.destination);
    setWeatherInfo(generatedWeather);
    setShowWeatherInfo(true);
    
    // If the user has previous shipments, show the history info
    if (shipmentHistory.length > 0) {
      setShowHistoryInfo(true);
    }
    
    // Get current language from context for AI localization
    const { currentLanguage } = useLanguage();
    
    // Request AI recommendations with language parameter
    recommendationMutation.mutate({
      ...data,
      language: currentLanguage
    });
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-50 text-green-700 border-green-200';
    if (score >= 0.6) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (score >= 0.4) return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2">
        <BrainCircuit className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">{t('ai_shipping_recommendations.title')}</h1>
      </div>
      <p className="text-muted-foreground">
        {t('ai_shipping_recommendations.description')}
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('ai_shipping_recommendations.shipment_details')}</CardTitle>
            <CardDescription>
              {t('ai_shipping_recommendations.details_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="origin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('ai_shipping_recommendations.origin_label')}</FormLabel>
                        <FormControl>
                          <PlaceAutocomplete 
                            placeholder={t('ai_shipping_recommendations.origin_placeholder')} 
                            value={field.value} 
                            onChange={(value) => field.onChange(value)}
                          />
                        </FormControl>
                        <FormDescription>
                          {t('ai_shipping_recommendations.origin_description')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="destination"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('ai_shipping_recommendations.destination_label')}</FormLabel>
                        <FormControl>
                          <PlaceAutocomplete 
                            placeholder={t('ai_shipping_recommendations.destination_placeholder')} 
                            value={field.value} 
                            onChange={(value) => field.onChange(value)}
                          />
                        </FormControl>
                        <FormDescription>
                          {t('ai_shipping_recommendations.destination_description')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('ai_shipping_recommendations.weight_label')}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.1"
                            min="0.1"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value === "" ? "0.1" : e.target.value;
                              field.onChange(parseFloat(value));
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          {t('ai_shipping_recommendations.weight_description')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dimensions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('ai_shipping_recommendations.dimensions_label')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('ai_shipping_recommendations.dimensions_placeholder')} {...field} />
                        </FormControl>
                        <FormDescription>
                          {t('ai_shipping_recommendations.dimensions_description')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="shipmentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ai_shipping_recommendations.shipment_type_label')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('ai_shipping_recommendations.shipment_type_placeholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="standard">{t('shipment_types.standard')}</SelectItem>
                          <SelectItem value="express">{t('shipment_types.express')}</SelectItem>
                          <SelectItem value="priority">{t('shipment_types.priority')}</SelectItem>
                          <SelectItem value="economy">{t('shipment_types.economy')}</SelectItem>
                          <SelectItem value="maritime">{t('shipment_types.maritime')}</SelectItem>
                          <SelectItem value="airfreight">{t('shipment_types.airfreight')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {t('ai_shipping_recommendations.shipment_type_description')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-3">
                  <Button 
                    type="submit" 
                    className="w-full md:w-auto"
                    disabled={recommendationMutation.isPending}
                    size="lg"
                  >
                    {recommendationMutation.isPending ? (
                      <>
                        <span className="animate-pulse">{t('ai_shipping_recommendations.analyzing_data')}</span>
                      </>
                    ) : (
                      <>
                        <BrainCircuit className="mr-2 h-4 w-4" />
                        {t('ai_shipping_recommendations.get_recommendations_button')}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Results Card */}
        {recommendationMutation.isPending ? (
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4 mb-2" />
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-2/3" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-16 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-16 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-16 w-full" />
              </div>
            </CardContent>
          </Card>
        ) : recommendation ? (
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
                  {t('ai_shipping_recommendations.insights_title')}
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`${getConfidenceColor(recommendation.confidenceScore)}`}
                >
                  {t('ai_shipping_recommendations.ai_confidence')}: {Math.round(recommendation.confidenceScore * 100)}%
                </Badge>
              </div>
              <CardDescription>
                {t('ai_shipping_recommendations.insights_description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <Tabs defaultValue="summary">
                <TabsList className="grid w-full grid-cols-6">
                  <TabsTrigger value="summary">{t('ai_shipping_recommendations.tab_summary')}</TabsTrigger>
                  <TabsTrigger value="packaging">{t('ai_shipping_recommendations.tab_packaging')}</TabsTrigger>
                  <TabsTrigger value="route">{t('ai_shipping_recommendations.tab_route')}</TabsTrigger>
                  <TabsTrigger value="risks">{t('ai_shipping_recommendations.tab_risks')}</TabsTrigger>
                  <TabsTrigger value="weather">{t('ai_shipping_recommendations.tab_weather')}</TabsTrigger>
                  <TabsTrigger value="history">{t('ai_shipping_recommendations.tab_history')}</TabsTrigger>
                </TabsList>

                <TabsContent value="summary" className="pt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <Truck className="h-4 w-4 mr-1 text-primary" />
                        {t('ai_shipping_recommendations.recommended_type')}
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.recommendedShipmentType.charAt(0).toUpperCase() + 
                         recommendation.recommendedShipmentType.slice(1)}
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                        {t('ai_shipping_recommendations.estimated_cost')}
                      </div>
                      <span className="text-lg font-semibold">
                        ${recommendation.estimatedCost.min.toFixed(2)} - ${recommendation.estimatedCost.max.toFixed(2)}
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <Clock className="h-4 w-4 mr-1 text-blue-600" />
                        {t('ai_shipping_recommendations.delivery_time')}
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.estimatedDeliveryDays.min} - {recommendation.estimatedDeliveryDays.max} {t('ai_shipping_recommendations.days')}
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <BarChart4 className="h-4 w-4 mr-1 text-purple-600" />
                        {t('ai_shipping_recommendations.cost_savings')}
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.costSavingTips.length} {recommendation.costSavingTips.length !== 1 
                          ? t('ai_shipping_recommendations.tips') 
                          : t('ai_shipping_recommendations.tip')}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-md font-medium mb-2">{t('ai_shipping_recommendations.cost_saving_tips')}</h3>
                    <ul className="space-y-1">
                      {recommendation.costSavingTips.map((tip, i) => (
                        <li key={i} className="text-sm flex items-start">
                          <CheckCircle2 className="h-4 w-4 mr-2 text-green-600 mt-0.5 flex-shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </TabsContent>

                <TabsContent value="packaging" className="pt-4 space-y-4">
                  <h3 className="text-md font-medium flex items-center">
                    <PackageOpen className="h-4 w-4 mr-2 text-primary" />
                    {t('ai_shipping_recommendations.packaging_recommendations')}
                  </h3>
                  <Separator />
                  <ul className="space-y-3 pt-1">
                    {recommendation.packagingTips.map((tip, i) => (
                      <li key={i} className="text-sm flex items-start">
                        <div className="flex items-center justify-center bg-primary/10 text-primary h-6 w-6 rounded-full mr-3 mt-0.5 flex-shrink-0">
                          {i+1}
                        </div>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>

                <TabsContent value="route" className="pt-4 space-y-4">
                  <h3 className="text-md font-medium flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-blue-600" />
                    {t('ai_shipping_recommendations.route_optimizations')}
                  </h3>
                  <Separator />
                  <ul className="space-y-3 pt-1">
                    {recommendation.routeOptimizations.map((optimization, i) => (
                      <li key={i} className="text-sm flex items-start">
                        <div className="flex items-center justify-center bg-blue-100 text-blue-700 h-6 w-6 rounded-full mr-3 mt-0.5 flex-shrink-0">
                          {i+1}
                        </div>
                        <span>{optimization}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>

                <TabsContent value="risks" className="pt-4 space-y-4">
                  <h3 className="text-md font-medium flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-amber-600" />
                    {t('ai_shipping_recommendations.potential_risks')}
                  </h3>
                  <Separator />
                  <ul className="space-y-3 pt-1">
                    {recommendation.risksToMitigate.map((risk, i) => (
                      <li key={i} className="text-sm flex items-start">
                        <div className="flex items-center justify-center bg-amber-100 text-amber-700 h-6 w-6 rounded-full mr-3 mt-0.5 flex-shrink-0">
                          <AlertCircle className="h-4 w-4" />
                        </div>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>
                
                {/* Weather Information Tab */}
                <TabsContent value="weather" className="pt-4 space-y-4">
                  {weatherInfo ? (
                    <>
                      <h3 className="text-md font-medium flex items-center">
                        <Cloud className="h-4 w-4 mr-2 text-blue-600" />
                        {t('ai_shipping_recommendations.weather_conditions_impact')}
                      </h3>
                      <Separator />
                      
                      <div className="grid md:grid-cols-2 gap-6 mt-4">
                        {/* Origin Weather */}
                        <Card className="overflow-hidden">
                          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-4">
                            <CardTitle className="text-sm font-medium flex items-center">
                              <MapPin className="h-4 w-4 mr-1 text-blue-600" />
                              {t('ai_shipping_recommendations.origin_weather')}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-lg font-semibold">{form.getValues('origin')}</p>
                                <p className="text-sm text-muted-foreground">
                                  {weatherInfo.origin.condition}
                                </p>
                              </div>
                              <div className="flex items-center">
                                {weatherInfo.origin.condition.includes('Clear') && <Sun className="h-8 w-8 text-amber-500" />}
                                {weatherInfo.origin.condition.includes('Cloud') && <Cloud className="h-8 w-8 text-gray-500" />}
                                {weatherInfo.origin.condition.includes('Rain') && <CloudRain className="h-8 w-8 text-blue-500" />}
                                {weatherInfo.origin.condition.includes('Snow') && <Wind className="h-8 w-8 text-blue-300" />}
                                {weatherInfo.origin.condition.includes('Storm') && <Wind className="h-8 w-8 text-purple-500" />}
                              </div>
                            </div>
                            
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <div className="bg-gray-50 p-2 rounded-md">
                                <p className="text-xs text-gray-500">{t('ai_shipping_recommendations.temperature')}</p>
                                <div className="flex items-center">
                                  <Thermometer className="h-4 w-4 mr-1 text-red-500" />
                                  <p className="font-medium">{weatherInfo.origin.temperature}°C</p>
                                </div>
                              </div>
                              <div className="bg-gray-50 p-2 rounded-md">
                                <p className="text-xs text-gray-500">{t('ai_shipping_recommendations.precipitation')}</p>
                                <div className="flex items-center">
                                  <CloudRain className="h-4 w-4 mr-1 text-blue-500" />
                                  <p className="font-medium">{Math.round(weatherInfo.origin.precipitation * 100)}%</p>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        
                        {/* Destination Weather */}
                        <Card className="overflow-hidden">
                          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 p-4">
                            <CardTitle className="text-sm font-medium flex items-center">
                              <MapPin className="h-4 w-4 mr-1 text-blue-600" />
                              {t('ai_shipping_recommendations.destination_weather')}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-lg font-semibold">{form.getValues('destination')}</p>
                                <p className="text-sm text-muted-foreground">
                                  {weatherInfo.destination.condition}
                                </p>
                              </div>
                              <div className="flex items-center">
                                {weatherInfo.destination.condition.includes('Clear') && <Sun className="h-8 w-8 text-amber-500" />}
                                {weatherInfo.destination.condition.includes('Cloud') && <Cloud className="h-8 w-8 text-gray-500" />}
                                {weatherInfo.destination.condition.includes('Rain') && <CloudRain className="h-8 w-8 text-blue-500" />}
                                {weatherInfo.destination.condition.includes('Snow') && <Wind className="h-8 w-8 text-blue-300" />}
                                {weatherInfo.destination.condition.includes('Storm') && <Wind className="h-8 w-8 text-purple-500" />}
                              </div>
                            </div>
                            
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <div className="bg-gray-50 p-2 rounded-md">
                                <p className="text-xs text-gray-500">{t('ai_shipping_recommendations.temperature')}</p>
                                <div className="flex items-center">
                                  <Thermometer className="h-4 w-4 mr-1 text-red-500" />
                                  <p className="font-medium">{weatherInfo.destination.temperature}°C</p>
                                </div>
                              </div>
                              <div className="bg-gray-50 p-2 rounded-md">
                                <p className="text-xs text-gray-500">{t('ai_shipping_recommendations.precipitation')}</p>
                                <div className="flex items-center">
                                  <CloudRain className="h-4 w-4 mr-1 text-blue-500" />
                                  <p className="font-medium">{Math.round(weatherInfo.destination.precipitation * 100)}%</p>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                      
                      <div className="mt-4">
                        <h3 className="text-md font-medium mb-2">{t('ai_shipping_recommendations.route_weather_conditions')}</h3>
                        <p className="text-sm mb-2">{weatherInfo.route.conditions}</p>
                        
                        {weatherInfo.route.alerts.length > 0 ? (
                          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mt-4">
                            <h4 className="text-sm font-medium text-amber-800 flex items-center mb-2">
                              <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
                              {t('ai_shipping_recommendations.weather_alerts')}
                            </h4>
                            <ul className="space-y-2">
                              {weatherInfo.route.alerts.map((alert, i) => (
                                <li key={i} className="text-sm text-amber-700 flex items-start">
                                  <div className="flex-shrink-0 w-4 h-4 mr-2 mt-0.5 text-amber-500">⚠️</div>
                                  {alert}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className="bg-green-50 border border-green-200 rounded-md p-3 mt-4">
                            <p className="text-sm text-green-700 flex items-center">
                              <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
                              {t('ai_shipping_recommendations.no_weather_alerts')}
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      <Cloud className="h-16 w-16 text-muted-foreground/30 mb-4" />
                      <p className="text-xl font-medium">{t('ai_shipping_recommendations.weather_unavailable')}</p>
                    </div>
                  )}
                </TabsContent>
                
                {/* Shipment History Tab */}
                <TabsContent value="history" className="pt-4 space-y-4">
                  {showHistoryInfo && shipmentHistory.length > 0 ? (
                    <>
                      <h3 className="text-md font-medium flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-purple-600" />
                        {t('ai_shipping_recommendations.previous_shipment_history')}
                      </h3>
                      <Separator />
                      
                      <p className="text-sm text-muted-foreground mb-4">
                        {t('ai_shipping_recommendations.shipments_analyzed_description')}
                      </p>
                      
                      <div className="space-y-4">
                        {shipmentHistory.map((shipment) => (
                          <Card key={shipment.id} className="overflow-hidden">
                            <CardHeader className="bg-muted/30 p-4">
                              <CardTitle className="text-sm font-medium flex items-center">
                                <Truck className="h-4 w-4 mr-2 text-primary" />
                                {t('ai_shipping_recommendations.shipment_on')} {shipment.date}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                              <div className="grid grid-cols-2 gap-y-2 text-sm">
                                <div className="text-muted-foreground">{t('ai_shipping_recommendations.origin')}:</div>
                                <div className="font-medium">{shipment.origin}</div>
                                
                                <div className="text-muted-foreground">{t('ai_shipping_recommendations.destination')}:</div>
                                <div className="font-medium">{shipment.destination}</div>
                                
                                <div className="text-muted-foreground">{t('ai_shipping_recommendations.cost')}:</div>
                                <div className="font-medium">${shipment.cost.toFixed(2)}</div>
                                
                                <div className="text-muted-foreground">{t('ai_shipping_recommendations.delivery_time')}:</div>
                                <div className="font-medium">
                                  {shipment.deliveryTime} {shipment.deliveryTime !== 1 
                                    ? t('ai_shipping_recommendations.days') 
                                    : t('ai_shipping_recommendations.day')}
                                </div>
                                
                                {shipment.issues && shipment.issues.length > 0 && (
                                  <>
                                    <div className="text-muted-foreground">{t('ai_shipping_recommendations.issues')}:</div>
                                    <div className="font-medium text-amber-600">{shipment.issues.join(', ')}</div>
                                  </>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8">
                      <Clock className="h-16 w-16 text-muted-foreground/30 mb-4" />
                      <p className="text-xl font-medium">
                        {t('ai_shipping_recommendations.no_shipment_history')}
                      </p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-full flex items-center justify-center p-8">
            <div className="text-center">
              <BrainCircuit className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">{t('ai_shipping_recommendations.no_recommendations_yet')}</h3>
              <p className="text-muted-foreground mb-6">
                {t('ai_shipping_recommendations.fill_form_instructions')}
              </p>
              <div className="flex justify-center">
                <ArrowRight className="h-5 w-5 text-primary animate-pulse" />
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}