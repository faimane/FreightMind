import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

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
import { Loader2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Vehicle {
  id: number;
  type: string;
  model: string;
  licensePlate: string;
  carrier: {
    id: number;
    name: string;
  };
  category?: {
    id: number;
    name: string;
  } | null;
}

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  shipmentType: string;
  status: string;
}

const vehicleAssignmentSchema = z.object({
  shipmentId: z.coerce.number(),
  vehicleId: z.coerce.number(),
  priority: z.coerce.number().min(0).max(10).optional(),
  status: z.enum(["active", "completed", "cancelled"]).default("active"),
  notes: z.string().optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
});

type VehicleAssignmentFormValues = z.infer<typeof vehicleAssignmentSchema>;

interface VehicleAssignmentFormProps {
  onSuccess?: () => void;
  shipmentId?: number;
}

export default function VehicleAssignmentForm({
  onSuccess,
  shipmentId,
}: VehicleAssignmentFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
    staleTime: 60000, // 1 minute
  });

  const { data: shipments, isLoading: isLoadingShipments } = useQuery<Shipment[]>({
    queryKey: ["/api/unassigned-shipments"],
    staleTime: 30000, // 30 seconds
    enabled: !shipmentId, // Only fetch unassigned shipments if no shipment ID is provided
  });

  const form = useForm<VehicleAssignmentFormValues>({
    resolver: zodResolver(vehicleAssignmentSchema),
    defaultValues: {
      shipmentId: shipmentId || 0,
      vehicleId: 0,
      priority: 0,
      status: "active",
      notes: "",
      startTime: undefined,
      endTime: undefined,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: VehicleAssignmentFormValues) => {
      const response = await apiRequest(
        "POST",
        "/api/shipment-vehicle-assignments",
        data
      );
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Shipment assigned to vehicle successfully",
      });
      // Invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/unassigned-shipments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/shipment-vehicle-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      
      if (shipmentId) {
        queryClient.invalidateQueries({ queryKey: ["/api/shipments", shipmentId, "vehicle-assignments"] });
      }
      form.reset();
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to assign shipment to vehicle: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VehicleAssignmentFormValues) => {
    setIsLoading(true);
    createMutation.mutate(data);
    setIsLoading(false);
  };

  if (isLoadingVehicles || (isLoadingShipments && !shipmentId)) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {!shipmentId && (
          <FormField
            control={form.control}
            name="shipmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Shipment</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  defaultValue={field.value.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a shipment" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {shipments && shipments.length > 0 ? (
                      shipments.map((shipment) => (
                        <SelectItem
                          key={shipment.id}
                          value={shipment.id.toString()}
                        >
                          {shipment.trackingNumber} - {shipment.origin} to{" "}
                          {shipment.destination}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="none" disabled>
                        No unassigned shipments available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vehicle</FormLabel>
              <Select
                onValueChange={(value) => field.onChange(parseInt(value))}
                defaultValue={field.value.toString()}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a vehicle" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {vehicles && vehicles.length > 0 ? (
                    vehicles.map((vehicle) => (
                      <SelectItem
                        key={vehicle.id}
                        value={vehicle.id.toString()}
                      >
                        {vehicle.type} {vehicle.model} - {vehicle.licensePlate}
                        {vehicle.category ? ` (${vehicle.category.name})` : ""}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No vehicles available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority (0-10)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  max="10"
                  placeholder="Enter priority level"
                  {...field}
                  value={field.value === undefined ? "0" : field.value}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Start Time</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>End Time</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                      disabled={(date) => {
                        const startTime = form.getValues().startTime;
                        return startTime ? date < startTime : false;
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any notes about this assignment"
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={
            isLoading || createMutation.isPending ||
            (!shipmentId && (!shipments || shipments.length === 0)) ||
            !vehicles || vehicles.length === 0
          }
        >
          {(isLoading || createMutation.isPending) && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Assign Vehicle
        </Button>
      </form>
    </Form>
  );
}