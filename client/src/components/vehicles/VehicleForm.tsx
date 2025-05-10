import { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { VehicleSelector } from "@/components/vehicle/vehicle-selector";
import { VehicleType, VehicleManufacturer, VehicleModel } from "@shared/vehicle-data";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

// Define interfaces
interface VehicleCategory {
  id: number;
  name: string;
  description: string | null;
  maxCapacity: number | null;
  maxWeight: number | null;
}

interface Carrier {
  id: number;
  name: string;
}

interface AdminUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
}

// Define form validation schema
const vehicleSchema = z.object({
  type: z.string().min(2, "Type must be at least 2 characters"),
  model: z.string().optional(),
  licensePlate: z.string().min(2, "License plate is required"),
  capacity: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
  manufacturingYear: z.coerce.number().optional(),
  features: z.string().optional(),
  status: z.enum(["active", "maintenance", "inactive"]).default("active"),
  carrierId: z.coerce.number(),
  categoryId: z.coerce.number().optional().nullable(),
  adminUserId: z.coerce.number().optional().nullable(),
  trackingEnabled: z.boolean().default(true),
  // Additional fields for the vehicle selector
  vehicleTypeId: z.string().optional(),
  vehicleManufacturerId: z.string().optional(),
  vehicleModelId: z.string().optional(),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

interface VehicleFormProps {
  onSuccess?: () => void;
  initialData?: Partial<VehicleFormValues>;
  isEdit?: boolean;
  vehicleId?: number;
}

export default function VehicleForm({
  onSuccess,
  initialData,
  isEdit = false,
  vehicleId,
}: VehicleFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<{
    vehicleType: VehicleType | null;
    manufacturer: VehicleManufacturer | null;
    model: VehicleModel | null;
  }>({
    vehicleType: null,
    manufacturer: null,
    model: null
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch categories for dropdown
  const { data: categories, isLoading: isLoadingCategories } = useQuery<VehicleCategory[]>({
    queryKey: ["/api/vehicle-categories"],
    staleTime: 60000, // 1 minute
  });

  // Fetch admin users for dropdown
  const { data: adminUsers, isLoading: isLoadingAdmins } = useQuery<AdminUser[]>({
    queryKey: ["/api/vehicle-admin-users"],
    staleTime: 60000, // 1 minute
  });
  
  // Fetch carriers from API
  const { data: carriers = [], isLoading: isLoadingCarriers } = useQuery<Carrier[]>({
    queryKey: ["/api/carriers"],
    staleTime: 60000, // 1 minute
  });

  // Initialize form with default values or provided initialData
  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: initialData || {
      type: "",
      model: "",
      licensePlate: "",
      capacity: undefined,
      maxWeight: undefined,
      manufacturingYear: undefined,
      features: "",
      status: "active",
      carrierId: carriers && carriers.length > 0 ? carriers[0].id : 1, // Use the first carrier or default to ID 1
      categoryId: null,
      adminUserId: null,
      trackingEnabled: true,
    },
  });

  // Create mutation for adding a new vehicle
  const createMutation = useMutation({
    mutationFn: async (data: VehicleFormValues) => {
      const response = await apiRequest("POST", "/api/vehicles", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vehicle created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      form.reset();
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to create vehicle: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update mutation for editing an existing vehicle
  const updateMutation = useMutation({
    mutationFn: async (data: VehicleFormValues) => {
      const response = await apiRequest(
        "PATCH",
        `/api/vehicles/${vehicleId}`,
        data
      );
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vehicle updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update vehicle: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update form values when vehicle selector changes
  useEffect(() => {
    if (selectedVehicle.vehicleType) {
      form.setValue('vehicleTypeId', selectedVehicle.vehicleType.id);
      form.setValue('type', selectedVehicle.vehicleType.name);
    }
    
    if (selectedVehicle.manufacturer) {
      form.setValue('vehicleManufacturerId', selectedVehicle.manufacturer.id);
    }
    
    if (selectedVehicle.model) {
      form.setValue('vehicleModelId', selectedVehicle.model.id);
      form.setValue('model', selectedVehicle.model.name);
      
      // If model has capacityTons, update the capacity field
      if (selectedVehicle.model.capacityTons) {
        // Convert tons to cubic meters (approximate conversion for display)
        const cubicMeters = selectedVehicle.model.capacityTons * 2.83; // Approximate conversion factor
        form.setValue('capacity', cubicMeters);
        
        // Set maxWeight in kg (1 ton = 1000 kg)
        form.setValue('maxWeight', selectedVehicle.model.capacityTons * 1000);
      }
    }
  }, [selectedVehicle, form]);

  const onSubmit = (data: VehicleFormValues) => {
    setIsLoading(true);
    
    // Prepare the data with selected vehicle information
    const submissionData = {
      ...data,
      // Include vehicle selector data
      vehicleTypeId: selectedVehicle.vehicleType?.id || data.vehicleTypeId,
      vehicleManufacturerId: selectedVehicle.manufacturer?.id || data.vehicleManufacturerId,
      vehicleModelId: selectedVehicle.model?.id || data.vehicleModelId,
    };
    
    if (isEdit && vehicleId) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
    
    setIsLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="p-4 border-2 border-primary/10 rounded-lg mb-6 bg-gradient-to-br from-background to-secondary/5 shadow-md">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Select Vehicle Type and Model</span>
            <Badge variant="outline" className="ml-2 text-xs py-0 h-5 bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30">
              Enhanced Selector
            </Badge>
          </h3>
          <VehicleSelector 
            onVehicleSelected={setSelectedVehicle}
            defaultTypeId={selectedVehicle.vehicleType?.id}
            defaultManufacturerId={selectedVehicle.manufacturer?.id}
            defaultModelId={selectedVehicle.model?.id}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle Type</FormLabel>
                <FormControl>
                  <Input placeholder="E.g., Truck, Van, Car" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="E.g., F-150, Transit" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="licensePlate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>License Plate</FormLabel>
              <FormControl>
                <Input placeholder="Enter license plate number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity (m³)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Volume capacity"
                    {...field}
                    value={field.value === undefined ? "" : field.value}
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
            name="maxWeight"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Max Weight (kg)</FormLabel>
                <FormControl>
                  <Input 
                    type="number"
                    placeholder="Weight capacity" 
                    {...field}
                    value={field.value === undefined ? "" : field.value}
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
            name="manufacturingYear"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input 
                    type="number"
                    placeholder="Manufacturing year" 
                    {...field}
                    value={field.value === undefined ? "" : field.value}
                    onChange={(e) => {
                      const value = e.target.value === "" ? undefined : parseInt(e.target.value);
                      field.onChange(value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="features"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Features</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter features, separated by commas (e.g., GPS, Temperature Control)" 
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="carrierId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Carrier</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  defaultValue={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a carrier" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {carriers.map((carrier) => (
                      <SelectItem
                        key={carrier.id}
                        value={carrier.id.toString()}
                      >
                        {carrier.name}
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
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))}
                  defaultValue={field.value?.toString() || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {categories?.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="adminUserId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Admin User</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))}
                  defaultValue={field.value?.toString() || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Assign admin user" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {adminUsers?.map((user) => (
                      <SelectItem
                        key={user.id}
                        value={user.id.toString()}
                      >
                        {user.fullName}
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
          name="trackingEnabled"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Enable Tracking</FormLabel>
                <FormMessage />
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        
        <Button type="submit" disabled={isLoading || createMutation.isPending || updateMutation.isPending}>
          {(isLoading || createMutation.isPending || updateMutation.isPending) && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {isEdit ? "Update Vehicle" : "Create Vehicle"}
        </Button>
      </form>
    </Form>
  );
}