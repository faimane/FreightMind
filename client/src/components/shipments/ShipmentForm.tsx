import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { PlaceAutocomplete } from "@/components/ui/place-autocomplete";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";

const shipmentFormSchema = z.object({
  origin: z.string().min(2, "Origin must be at least 2 characters"),
  destination: z.string().min(2, "Destination must be at least 2 characters"),
  shipmentType: z.string().min(1, "Please select a shipment type"),
  estimatedDelivery: z.date({ required_error: "Please select a date" }),
  weight: z.coerce.number().positive("Weight must be a positive number").optional(),
  length: z.coerce.number().positive("Length must be a positive number").optional(),
  width: z.coerce.number().positive("Width must be a positive number").optional(),
  height: z.coerce.number().positive("Height must be a positive number").optional(),
  notes: z.string().optional(),
  originWarehouseId: z.coerce.number().optional(),
  destinationWarehouseId: z.coerce.number().optional(),
  customerId: z.coerce.number().optional(),
});

type ShipmentFormValues = z.infer<typeof shipmentFormSchema>;

interface ShipmentFormProps {
  onSuccess?: () => void;
  initialData?: Partial<ShipmentFormValues>;
  isEdit?: boolean;
  shipmentId?: number;
}

export default function ShipmentForm({ 
  onSuccess, 
  initialData = {}, 
  isEdit = false,
  shipmentId
}: ShipmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  
  // Get warehouses for the form select
  const { data: warehousesData } = useQuery<{ warehouses: any[] }>({ 
    queryKey: ['/api/warehouses']
  });
  
  // Get customers for the form select
  const { data: customersData, isError: isCustomersError } = useQuery<{ data: any[] }>({ 
    queryKey: ['/api/standalone-customers'],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Make sure we properly access the warehouses array from the response
  const warehouses = warehousesData?.warehouses || [];
  
  // Make sure we properly access the customers array from the response
  const customers = customersData?.data || [];
  
  // Debug customers data
  console.log("Customers data:", customersData);
  if (isCustomersError) {
    console.error("Error fetching customers");
  }
  
  // Default values for the form
  const defaultValues: Partial<ShipmentFormValues> = {
    origin: "",
    destination: "",
    shipmentType: "standard",
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    weight: undefined,
    length: undefined,
    width: undefined,
    height: undefined,
    notes: "",
    originWarehouseId: undefined,
    destinationWarehouseId: undefined,
    customerId: undefined,
    ...initialData
  };
  
  const form = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentFormSchema),
    defaultValues,
  });
  
  // Mutations for creating or updating shipments
  const createShipment = useMutation({
    mutationFn: async (data: ShipmentFormValues) => {
      const dimensions = data.length && data.width && data.height
        ? `${data.length},${data.width},${data.height}`
        : undefined;
        
      const shipmentData = {
        customerId: data.customerId,
        origin: data.origin,
        destination: data.destination,
        shipmentType: data.shipmentType,
        estimatedDelivery: format(data.estimatedDelivery, "yyyy-MM-dd"),
        weight: data.weight,
        dimensions,
        notes: data.notes,
        originWarehouseId: data.originWarehouseId,
        destinationWarehouseId: data.destinationWarehouseId,
      };
      
      return await apiRequest("POST", "/api/shipments", shipmentData);
    },
    onSuccess: () => {
      toast({
        title: "Shipment created",
        description: "Your shipment has been created successfully.",
      });
      
      // Make sure we invalidate all possible shipment query patterns
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      // This will invalidate any query that starts with /api/shipments?
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const queryKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
          return typeof queryKey === 'string' && queryKey.startsWith('/api/shipments?');
        }
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      
      if (onSuccess) {
        onSuccess();
      }
      
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Failed to create shipment",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });
  
  const updateShipment = useMutation({
    mutationFn: async (data: ShipmentFormValues) => {
      const dimensions = data.length && data.width && data.height
        ? `${data.length},${data.width},${data.height}`
        : undefined;
        
      const shipmentData = {
        customerId: data.customerId,
        origin: data.origin,
        destination: data.destination,
        shipmentType: data.shipmentType,
        estimatedDelivery: format(data.estimatedDelivery, "yyyy-MM-dd"),
        weight: data.weight,
        dimensions,
        notes: data.notes,
        originWarehouseId: data.originWarehouseId,
        destinationWarehouseId: data.destinationWarehouseId,
      };
      
      return await apiRequest("PUT", `/api/shipments/${shipmentId}`, shipmentData);
    },
    onSuccess: () => {
      toast({
        title: "Shipment updated",
        description: "Your shipment has been updated successfully.",
      });
      
      // Make sure we invalidate all possible shipment query patterns
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      // This will invalidate any query that starts with /api/shipments?
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const queryKey = Array.isArray(query.queryKey) ? query.queryKey[0] : query.queryKey;
          return typeof queryKey === 'string' && queryKey.startsWith('/api/shipments?');
        }
      });
      queryClient.invalidateQueries({ queryKey: [`/api/shipments/${shipmentId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error) => {
      toast({
        title: "Failed to update shipment",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });
  
  const onSubmit = (data: ShipmentFormValues) => {
    setIsSubmitting(true);
    if (isEdit && shipmentId) {
      updateShipment.mutate(data);
    } else {
      createShipment.mutate(data);
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="origin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origin</FormLabel>
                <FormControl>
                  <PlaceAutocomplete 
                    placeholder="Enter origin address" 
                    value={field.value} 
                    onChange={(value, placeData) => {
                      field.onChange(value);
                      // Store the place data or coordinates if needed
                      if (placeData?.geometry?.location) {
                        const location = placeData.geometry.location;
                        console.log("Origin coordinates:", location.lat(), location.lng());
                      }
                    }}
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
                <FormLabel>Destination</FormLabel>
                <FormControl>
                  <PlaceAutocomplete 
                    placeholder="Enter destination address" 
                    value={field.value} 
                    onChange={(value, placeData) => {
                      field.onChange(value);
                      // Store the place data or coordinates if needed
                      if (placeData?.geometry?.location) {
                        const location = placeData.geometry.location;
                        console.log("Destination coordinates:", location.lat(), location.lng());
                      }
                    }}
                  />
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
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="maritime">Maritime</SelectItem>
                    <SelectItem value="airfreight">Air Freight</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="estimatedDelivery"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Estimated Delivery Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={`w-full pl-3 text-left font-normal ${!field.value ? "text-muted-foreground" : ""}`}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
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
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="weight"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight (kg)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="0.00"
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value === "" ? undefined : parseFloat(e.target.value);
                      field.onChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="col-span-1 md:col-span-2">
            <div className="grid grid-cols-3 gap-2">
              <FormField
                control={form.control}
                name="length"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Length (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="L"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value === "" ? undefined : parseFloat(e.target.value);
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Width (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="W"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value === "" ? undefined : parseFloat(e.target.value);
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="H"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value === "" ? undefined : parseFloat(e.target.value);
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          
          <FormField
            control={form.control}
            name="originWarehouseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origin Warehouse</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(value === "none" ? undefined : parseInt(value))} 
                  defaultValue={field.value ? String(field.value) : "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse (optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {warehouses.map((warehouse: any) => (
                      <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="destinationWarehouseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Destination Warehouse</FormLabel>
                <Select 
                  onValueChange={(value) => field.onChange(value === "none" ? undefined : parseInt(value))} 
                  defaultValue={field.value ? String(field.value) : "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse (optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {warehouses.map((warehouse: any) => (
                      <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer</FormLabel>
              <Select 
                onValueChange={(value) => field.onChange(value === "none" ? undefined : parseInt(value))} 
                defaultValue={field.value ? String(field.value) : "none"}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer (optional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {customers.map((customer: any) => (
                    <SelectItem key={customer.id} value={String(customer.id)}>
                      {customer.name || customer.company || customer.email || 'Unknown Customer'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Special Instructions</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Any special handling instructions..." 
                  className="resize-none"
                  rows={3} 
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onSuccess && onSuccess()}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processing..." : isEdit ? "Update Shipment" : "Create Shipment"}
          </Button>
        </div>
      </form>
    </Form>
  );
}