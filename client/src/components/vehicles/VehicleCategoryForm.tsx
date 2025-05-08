import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

const vehicleCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  maxCapacity: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
  features: z.string().optional(),
});

type VehicleCategoryFormValues = z.infer<typeof vehicleCategorySchema>;

interface VehicleCategoryFormProps {
  onSuccess?: () => void;
  initialData?: Partial<VehicleCategoryFormValues>;
  isEdit?: boolean;
  categoryId?: number;
}

export default function VehicleCategoryForm({
  onSuccess,
  initialData,
  isEdit = false,
  categoryId,
}: VehicleCategoryFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<VehicleCategoryFormValues>({
    resolver: zodResolver(vehicleCategorySchema),
    defaultValues: initialData || {
      name: "",
      description: "",
      maxCapacity: undefined,
      maxWeight: undefined,
      features: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: VehicleCategoryFormValues) => {
      const response = await apiRequest("POST", "/api/vehicle-categories", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vehicle category created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-categories"] });
      form.reset();
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to create vehicle category: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: VehicleCategoryFormValues) => {
      const response = await apiRequest(
        "PATCH",
        `/api/vehicle-categories/${categoryId}`,
        data
      );
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Vehicle category updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-categories"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update vehicle category: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VehicleCategoryFormValues) => {
    setIsLoading(true);
    
    if (isEdit && categoryId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
    
    setIsLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category Name</FormLabel>
              <FormControl>
                <Input placeholder="E.g., Large Truck, Small Van, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter a description of this vehicle category" 
                  {...field} 
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="maxCapacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Max Capacity (m³)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Maximum cargo capacity"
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
                    placeholder="Maximum weight capacity" 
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
        
        <Button type="submit" disabled={isLoading || createMutation.isPending || updateMutation.isPending}>
          {(isLoading || createMutation.isPending || updateMutation.isPending) && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {isEdit ? "Update Category" : "Create Category"}
        </Button>
      </form>
    </Form>
  );
}