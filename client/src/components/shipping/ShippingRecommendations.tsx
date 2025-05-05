import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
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
  CardFooter,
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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
  Sparkles,
  Truck,
  BarChart4,
  MapPin,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Scale
} from 'lucide-react';

const recommendationFormSchema = z.object({
  origin: z.string().min(2, { message: 'Origin location is required' }),
  destination: z.string().min(2, { message: 'Destination location is required' }),
  weight: z.coerce.number().min(0.1, { message: 'Weight must be greater than 0' }),
  dimensions: z.string().optional(),
  shipmentType: z.string().min(1, { message: 'Please select a shipment type' }),
});

type RecommendationFormValues = z.infer<typeof recommendationFormSchema>;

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
  const { toast } = useToast();
  const [recommendation, setRecommendation] = useState<ShippingRecommendation | null>(null);
  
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
      const response = await apiRequest('POST', '/api/shipping/recommendations', data);
      return response.json();
    },
    onSuccess: (data) => {
      setRecommendation(data);
      toast({
        title: 'Recommendations generated',
        description: 'AI-powered shipping recommendations are ready.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to generate recommendations',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: RecommendationFormValues) => {
    recommendationMutation.mutate(data);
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
        <h1 className="text-2xl font-bold tracking-tight">AI Shipping Recommendations</h1>
      </div>
      <p className="text-muted-foreground">
        Get personalized shipping recommendations powered by AI. Enter your shipment details to receive
        optimized routes, packaging suggestions, cost estimates, and risk assessments.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Shipment Details</CardTitle>
            <CardDescription>
              Enter information about your shipment to get personalized recommendations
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
                        <FormLabel>Origin Location</FormLabel>
                        <FormControl>
                          <Input placeholder="City, State" {...field} />
                        </FormControl>
                        <FormDescription>
                          Enter the pickup location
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
                        <FormLabel>Destination</FormLabel>
                        <FormControl>
                          <Input placeholder="City, State" {...field} />
                        </FormControl>
                        <FormDescription>
                          Enter the delivery location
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
                        <FormLabel>Weight (kg)</FormLabel>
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
                          Total weight in kilograms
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
                        <FormLabel>Dimensions (cm, optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Length,Width,Height" {...field} />
                        </FormControl>
                        <FormDescription>
                          Format: length,width,height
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
                      <FormLabel>Shipment Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a shipment type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="express">Express</SelectItem>
                          <SelectItem value="priority">Priority</SelectItem>
                          <SelectItem value="economy">Economy</SelectItem>
                          <SelectItem value="overnight">Overnight</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Choose your preferred shipping method
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={recommendationMutation.isPending}
                  >
                    {recommendationMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating Recommendations...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Get AI Recommendations
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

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
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <TruckIcon className="h-5 w-5 mr-2 text-primary" />
                  Shipping Recommendations
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`${getConfidenceColor(recommendation.confidenceScore)}`}
                >
                  Confidence: {Math.round(recommendation.confidenceScore * 100)}%
                </Badge>
              </div>
              <CardDescription>
                Personalized recommendations for your shipment based on AI analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <Tabs defaultValue="summary">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="packaging">Packaging</TabsTrigger>
                  <TabsTrigger value="route">Route</TabsTrigger>
                  <TabsTrigger value="risks">Risks</TabsTrigger>
                </TabsList>

                <TabsContent value="summary" className="pt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <Truck className="h-4 w-4 mr-1 text-primary" />
                        Recommended Type
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.recommendedShipmentType.charAt(0).toUpperCase() + 
                         recommendation.recommendedShipmentType.slice(1)}
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                        Estimated Cost
                      </div>
                      <span className="text-lg font-semibold">
                        ${recommendation.estimatedCost.min.toFixed(2)} - ${recommendation.estimatedCost.max.toFixed(2)}
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <Clock className="h-4 w-4 mr-1 text-blue-600" />
                        Delivery Time
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.estimatedDeliveryDays.min} - {recommendation.estimatedDeliveryDays.max} days
                      </span>
                    </div>
                    <div className="bg-muted/40 p-3 rounded-md flex flex-col">
                      <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                        <BarChart4 className="h-4 w-4 mr-1 text-purple-600" />
                        Cost Savings
                      </div>
                      <span className="text-lg font-semibold">
                        {recommendation.costSavingTips.length} tip{recommendation.costSavingTips.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-md font-medium mb-2">Cost Saving Tips</h3>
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
                    Packaging Recommendations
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
                    Route Optimizations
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
                    Potential Risks & Mitigations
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
              </Tabs>
            </CardContent>
            <CardFooter className="border-t pt-4 text-xs text-muted-foreground">
              <div>
                These recommendations are AI-generated based on your input and historical shipping data. 
                Actual costs and delivery times may vary based on carrier availability and other factors.
              </div>
            </CardFooter>
          </Card>
        ) : (
          <Card className="flex items-center justify-center h-full">
            <CardContent className="py-16 text-center">
              <div className="mx-auto w-16 h-16 mb-6 flex items-center justify-center bg-primary/10 rounded-full text-primary">
                <TruckIcon className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium mb-2">No Recommendations Yet</h3>
              <p className="text-muted-foreground">
                Fill out the form to receive AI-powered shipping recommendations
                tailored to your specific needs.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}