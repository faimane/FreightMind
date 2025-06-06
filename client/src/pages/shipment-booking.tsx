import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";

// Components and UI
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import PlaceAutocomplete from "@/components/ui/place-autocomplete";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useLanguage } from "@/lib/language-context";
import { LocalizedValues } from "@/components/i18n/LocalizedValues";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";

// Define the shipment booking schema
const bookingFormSchema = z.object({
  origin: z.string().min(1, "Origin location is required"),
  destination: z.string().min(1, "Destination is required"),
  originLatitude: z.number().optional(),
  originLongitude: z.number().optional(),
  destinationLatitude: z.number().optional(),
  destinationLongitude: z.number().optional(),
  scheduledDate: z.date().min(new Date(), "Date must be in the future"),
  requestedShipmentType: z.string().min(1, "Shipment type is required"),
  weight: z.coerce.number().min(0.1, "Weight must be greater than 0kg"),
  dimensions: z.string().optional(),
  specialRequirements: z.string().optional(),
  estimatedValue: z.coerce.number().min(0, "Value cannot be negative"),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export default function ShipmentBookingPage() {
  const [originPlace, setOriginPlace] = useState<PlaceData | null>(null);
  const [destinationPlace, setDestinationPlace] = useState<PlaceData | null>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  // Check if user is authenticated
  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ["/api/user"],
    retry: false,
  });
  
  // Type definitions for Place objects
  type PlaceData = google.maps.places.PlaceResult;

  // Define the form
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      origin: "",
      destination: "",
      requestedShipmentType: "standard",
      weight: 1,
      dimensions: "",
      specialRequirements: "",
      estimatedValue: 0,
    },
  });

  // Handle form submission
  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      const response = await apiRequest("POST", "/api/shipment-bookings", data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create booking");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: t("booking.success_title", "Booking Request Submitted"),
        description: t(
          "booking.success_description",
          "Your booking request has been submitted successfully. You'll receive pricing proposals soon."
        ),
      });
      // Reset form
      form.reset();
      setOriginPlace(null);
      setDestinationPlace(null);
      // Redirect to my bookings page
      navigate("/my-bookings");
    },
    onError: (error: Error) => {
      toast({
        title: t("booking.error_title", "Booking Failed"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: BookingFormValues) {
    // Add place details if selected via Google Maps autocomplete
    if (originPlace && originPlace.geometry && originPlace.geometry.location) {
      data.originLatitude = originPlace.geometry.location.lat();
      data.originLongitude = originPlace.geometry.location.lng();
    }

    if (destinationPlace && destinationPlace.geometry && destinationPlace.geometry.location) {
      data.destinationLatitude = destinationPlace.geometry.location.lat();
      data.destinationLongitude = destinationPlace.geometry.location.lng();
    }

    bookingMutation.mutate(data);
  }

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        <p>{t("common.loading", "Loading...")}</p>
      </div>
    );
  }

  // If user is not authenticated, show login message
  if (!user) {
    return (
      <div className="container max-w-4xl mx-auto py-10">
        <Alert>
          <AlertTitle>{t("auth.login_required", "Login Required")}</AlertTitle>
          <AlertDescription>
            {t(
              "auth.login_to_book",
              "You need to be logged in to book a shipment. Please log in and try again."
            )}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button onClick={() => navigate("/auth")}>
            {t("auth.login", "Log In")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-10">
      <Card>
        <CardHeader className="p-6 sm:p-8 md:p-10">
          <CardTitle className="text-2xl sm:text-3xl font-bold">{t("booking.title", "Book a Shipment")}</CardTitle>
          <CardDescription className="mt-3 text-base">
            {t(
              "booking.description",
              "Fill out the form below to request shipping services. You'll receive pricing proposals from our carriers."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 sm:p-8 md:p-10 pt-0 sm:pt-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                {/* Origin Location */}
                <FormField
                  control={form.control}
                  name="origin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">{t("booking.origin", "Origin Location")} *</FormLabel>
                      <FormControl>
                        <PlaceAutocomplete
                          placeholder={t("booking.origin_placeholder", "Enter pickup address")}
                          onChange={(value, placeData) => {
                            if (placeData) {
                              setOriginPlace(placeData);
                              field.onChange(placeData.formatted_address || value);
                            } else {
                              field.onChange(value);
                            }
                          }}
                          value={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Destination Location */}
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">{t("booking.destination", "Destination")} *</FormLabel>
                      <FormControl>
                        <PlaceAutocomplete
                          placeholder={t("booking.destination_placeholder", "Enter delivery address")}
                          onChange={(value, placeData) => {
                            if (placeData) {
                              setDestinationPlace(placeData);
                              field.onChange(placeData.formatted_address || value);
                            } else {
                              field.onChange(value);
                            }
                          }}
                          value={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Scheduled Date */}
                <FormField
                  control={form.control}
                  name="scheduledDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-base font-medium">{t("booking.scheduled_date", "Pickup Date")} *</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                <span>{format(field.value, "PPP")}</span>
                              ) : (
                                <span>{t("booking.select_date", "Select date")}</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Shipment Type */}
                <FormField
                  control={form.control}
                  name="requestedShipmentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">{t("booking.shipment_type", "Shipment Type")} *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("booking.select_type", "Select type")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="standard">
                            {t("booking.type_standard", "Standard")}
                          </SelectItem>
                          <SelectItem value="express">
                            {t("booking.type_express", "Express")}
                          </SelectItem>
                          <SelectItem value="overnight">
                            {t("booking.type_overnight", "Overnight")}
                          </SelectItem>
                          <SelectItem value="international">
                            {t("booking.type_international", "International")}
                          </SelectItem>
                          <SelectItem value="heavy_freight">
                            {t("booking.type_heavy", "Heavy Freight")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Weight */}
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("booking.weight", "Weight (kg)")}</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.1"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value === "" ? "0" : e.target.value;
                            field.onChange(parseFloat(value));
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Dimensions */}
                <FormField
                  control={form.control}
                  name="dimensions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("booking.dimensions", "Dimensions (L×W×H cm)")}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t("booking.dimensions_placeholder", "e.g., 30×20×15")}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {t("booking.dimensions_description", "Optional. Format: Length×Width×Height")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Estimated Value */}
                <FormField
                  control={form.control}
                  name="estimatedValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("booking.value", "Estimated Value")}</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value === "" ? "0" : e.target.value;
                            field.onChange(parseFloat(value));
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        {t("booking.value_description", "For insurance purposes")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Special Requirements */}
              <FormField
                control={form.control}
                name="specialRequirements"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("booking.special_requirements", "Special Requirements")}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t(
                          "booking.special_requirements_placeholder",
                          "Enter any special handling instructions or requirements..."
                        )}
                        className="resize-none h-20"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {t(
                        "booking.special_requirements_description",
                        "Optional. Include any fragile items, temperature requirements, etc."
                      )}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end mt-8">
                <Button
                  type="submit"
                  disabled={bookingMutation.isPending}
                  className="w-full md:w-auto py-6 px-8 text-lg"
                >
                  {bookingMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {t("booking.submit", "Submit Booking Request")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4 border-t pt-6">
          <p className="text-sm text-muted-foreground">
            {t(
              "booking.footer_note",
              "After submission, our carriers will review your request and send pricing proposals. You can view and accept proposals in the 'My Bookings' section."
            )}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}