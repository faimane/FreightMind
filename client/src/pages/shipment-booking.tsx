import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MapPin, Calendar, Package, Info, Truck, ArrowRight, DollarSign } from 'lucide-react';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useTranslation } from '@/lib/language-context';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PlaceAutocomplete from '@/components/ui/place-autocomplete';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';

// Define the form schema
const bookingFormSchema = z.object({
  origin: z.string().min(2, "Origin must be at least 2 characters"),
  destination: z.string().min(2, "Destination must be at least 2 characters"),
  requestedShipmentType: z.string().min(1, "Please select a shipment type"),
  weight: z.coerce.number().positive().optional(),
  dimensions: z.string().optional(),
  items: z.string().min(2, "Please describe the items to be shipped"),
  specialRequirements: z.string().optional(),
  requestedPickupDate: z.date().optional(),
  requestedDeliveryDate: z.date().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
  // Budget range as string for now - will parse on server
  budgetMin: z.coerce.number().nonnegative().optional(),
  budgetMax: z.coerce.number().nonnegative().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function ShipmentBookingPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  
  // Default form values
  const defaultValues: Partial<BookingFormValues> = {
    requestedShipmentType: "standard",
    contactName: user?.fullName || "",
    contactEmail: user?.email || "",
  };

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues,
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      // Format budget range as JSON string
      const formattedData = {
        ...data,
        budgetRange: JSON.stringify({
          min: data.budgetMin || 0,
          max: data.budgetMax || 0,
        }),
      };
      
      // Remove separate budget fields before sending
      delete formattedData.budgetMin;
      delete formattedData.budgetMax;

      const response = await apiRequest("POST", "/api/shipment-bookings", formattedData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-bookings'] });
      toast({
        title: t('booking.success_title'),
        description: t('booking.success_description'),
      });
      navigate("/my-bookings");
    },
    onError: (error: Error) => {
      toast({
        title: t('booking.error_title'),
        description: error.message || t('booking.error_description'),
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: BookingFormValues) {
    bookingMutation.mutate(data);
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    navigate("/auth");
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{t('booking.title')}</h1>
        <p className="text-muted-foreground mt-2">
          {t('booking.description')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {step === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t('booking.route_details')}</CardTitle>
                    <CardDescription>
                      {t('booking.route_details_description')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="origin"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('common.origin')}</FormLabel>
                            <FormControl>
                              <PlaceAutocomplete 
                                value={field.value}
                                onChange={field.onChange}
                                placeholder={t('booking.origin_placeholder')}
                                icon={<MapPin className="w-4 h-4 text-muted-foreground" />}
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
                            <FormLabel>{t('common.destination')}</FormLabel>
                            <FormControl>
                              <PlaceAutocomplete 
                                value={field.value}
                                onChange={field.onChange}
                                placeholder={t('booking.destination_placeholder')}
                                icon={<MapPin className="w-4 h-4 text-muted-foreground" />}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="requestedPickupDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>{t('booking.pickup_date')}</FormLabel>
                            <DatePicker 
                              date={field.value} 
                              setDate={field.onChange}
                              disablePastDates 
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="requestedDeliveryDate"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>{t('booking.delivery_date')}</FormLabel>
                            <DatePicker 
                              date={field.value} 
                              setDate={field.onChange}
                              disablePastDates 
                            />
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" type="button" disabled>
                      {t('common.back')}
                    </Button>
                    <Button 
                      type="button" 
                      onClick={() => setStep(2)}
                      disabled={
                        !form.getValues().origin || 
                        !form.getValues().destination
                      }
                    >
                      {t('common.next')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              )}

              {step === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t('booking.shipment_details')}</CardTitle>
                    <CardDescription>
                      {t('booking.shipment_details_description')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="items"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('booking.items_description')}</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder={t('booking.items_placeholder')}
                              className="min-h-[100px]" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            {t('booking.items_description_help')}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="requestedShipmentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('common.shipment_type')}</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('booking.select_shipment_type')} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="standard">{t('shipment.types.standard')}</SelectItem>
                                <SelectItem value="express">{t('shipment.types.express')}</SelectItem>
                                <SelectItem value="priority">{t('shipment.types.priority')}</SelectItem>
                                <SelectItem value="maritime">{t('shipment.types.maritime')}</SelectItem>
                                <SelectItem value="airfreight">{t('shipment.types.airfreight')}</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="weight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('common.weight')} (kg)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="0.0" 
                                {...field} 
                                min="0.1"
                                step="0.1"
                              />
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
                            <FormLabel>{t('common.dimensions')} (cm)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="L x W x H" 
                                {...field} 
                              />
                            </FormControl>
                            <FormDescription>
                              {t('booking.dimensions_format')}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="specialRequirements"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('booking.special_requirements')}</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder={t('booking.special_requirements_placeholder')}
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            {t('booking.special_requirements_help')}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={() => setStep(1)}
                    >
                      {t('common.back')}
                    </Button>
                    <Button 
                      type="button" 
                      onClick={() => setStep(3)}
                      disabled={!form.getValues().items}
                    >
                      {t('common.next')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              )}

              {step === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t('booking.contact_budget')}</CardTitle>
                    <CardDescription>
                      {t('booking.contact_budget_description')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="contactName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('common.contact_name')}</FormLabel>
                            <FormControl>
                              <Input placeholder={t('booking.contact_name_placeholder')} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="contactPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('common.phone')}</FormLabel>
                            <FormControl>
                              <Input placeholder="+1 (555) 000-0000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('common.email')}</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="email@example.com" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Separator className="my-4" />
                    
                    <div>
                      <h3 className="text-md font-medium mb-2">{t('booking.budget_range')}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {t('booking.budget_range_description')}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="budgetMin"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('booking.min_budget')}</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input 
                                    type="number" 
                                    className="pl-8" 
                                    placeholder="0" 
                                    {...field} 
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="budgetMax"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('booking.max_budget')}</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input 
                                    type="number" 
                                    className="pl-8" 
                                    placeholder="1000" 
                                    {...field} 
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={() => setStep(2)}
                    >
                      {t('common.back')}
                    </Button>
                    <Button 
                      type="submit"
                      disabled={bookingMutation.isPending}
                    >
                      {bookingMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t('common.submitting')}
                        </>
                      ) : (
                        t('booking.submit_booking')
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </form>
          </Form>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle>{t('booking.information')}</CardTitle>
              <CardDescription>
                {t('booking.information_description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">{t('booking.step_1_title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('booking.step_1_description')}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-start space-x-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">{t('booking.step_2_title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('booking.step_2_description')}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-start space-x-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">{t('booking.step_3_title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('booking.step_3_description')}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-start space-x-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Info className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">{t('booking.note_title')}</h3>
                  <p className="text-sm text-muted-foreground">{t('booking.note_description')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}