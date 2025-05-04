import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, WarehouseIcon, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

// Form schema for creating/editing warehouses
const warehouseFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  location: z.string().min(2, "Location must be at least 2 characters"),
  capacity: z.coerce.number().positive("Capacity must be a positive number"),
});

type WarehouseFormValues = z.infer<typeof warehouseFormSchema>;

export default function Warehouse() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  
  // Fetch warehouses
  const { data: warehouses, isLoading, isError } = useQuery({
    queryKey: ['/api/warehouses'],
  });
  
  // Form setup
  const form = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: {
      name: "",
      location: "",
      capacity: 0,
    },
  });
  
  // Create warehouse mutation
  const createWarehouse = useMutation({
    mutationFn: async (data: WarehouseFormValues) => {
      return await apiRequest("POST", "/api/warehouses", data);
    },
    onSuccess: () => {
      toast({
        title: "Warehouse created",
        description: "The warehouse has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      form.reset();
      setCreateDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to create warehouse",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });
  
  // Handle form submission
  const onSubmit = (data: WarehouseFormValues) => {
    createWarehouse.mutate(data);
  };
  
  // Calculate usage percentage
  const getUsagePercentage = (used: number, capacity: number) => {
    return Math.round((used / capacity) * 100);
  };
  
  // Determine color based on usage percentage
  const getUsageColorClass = (percentage: number) => {
    if (percentage >= 90) return "bg-warning";
    if (percentage >= 75) return "bg-orange-500";
    if (percentage >= 50) return "bg-secondary";
    return "bg-secondary";
  };
  
  if (isError) {
    toast({
      title: "Error loading warehouses",
      description: "Failed to load warehouse data. Please try again later.",
      variant: "destructive",
    });
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Warehouse Management</h1>
          <p className="text-muted-foreground">
            Manage warehouse locations and monitor capacity
          </p>
        </div>
        
        {isAdmin && (
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Warehouse
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Warehouse</DialogTitle>
                <DialogDescription>
                  Add a new warehouse location to your logistics network.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Name</FormLabel>
                        <FormControl>
                          <Input placeholder="East Coast Warehouse" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="New York, NY" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Capacity (cubic meters)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="10000"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value === "" ? 0 : parseFloat(e.target.value);
                              field.onChange(value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end space-x-2 pt-2">
                    <Button 
                      variant="outline" 
                      type="button" 
                      onClick={() => setCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createWarehouse.isPending}
                    >
                      {createWarehouse.isPending ? "Creating..." : "Create Warehouse"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <Tabs defaultValue="grid">
        <TabsList>
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>
        
        <TabsContent value="grid" className="mt-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : warehouses && warehouses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {warehouses.map((warehouse: any) => {
                const usagePercentage = getUsagePercentage(warehouse.usedSpace, warehouse.capacity);
                
                return (
                  <Card key={warehouse.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{warehouse.name}</CardTitle>
                          <CardDescription>{warehouse.location}</CardDescription>
                        </div>
                        <div className="bg-primary bg-opacity-10 p-2 rounded-md">
                          <WarehouseIcon className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium">Storage Usage</span>
                            <span className="text-sm font-medium">
                              {usagePercentage}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className={`${getUsageColorClass(usagePercentage)} h-2.5 rounded-full`}
                              style={{ width: `${usagePercentage}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-xs text-gray-500">
                              {warehouse.usedSpace.toLocaleString()} m³ used
                            </span>
                            <span className="text-xs text-gray-500">
                              {warehouse.capacity.toLocaleString()} m³ total
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <Button variant="outline" className="w-full">
                            View Inventory
                          </Button>
                          <Button variant="outline" className="w-full">
                            Manage Space
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium">No warehouses found</h3>
              <p className="text-sm text-gray-500 mt-1">
                Add a warehouse to get started
              </p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="list" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Warehouse Locations</CardTitle>
              <CardDescription>
                View and manage all your warehouse locations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : warehouses && warehouses.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Used Space</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {warehouses.map((warehouse: any) => {
                        const usagePercentage = getUsagePercentage(warehouse.usedSpace, warehouse.capacity);
                        
                        return (
                          <tr key={warehouse.id} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="px-4 py-4 text-sm font-medium text-gray-900">{warehouse.name}</td>
                            <td className="px-4 py-4 text-sm text-gray-500">{warehouse.location}</td>
                            <td className="px-4 py-4 text-sm text-gray-500">{warehouse.capacity.toLocaleString()} m³</td>
                            <td className="px-4 py-4 text-sm text-gray-500">{warehouse.usedSpace.toLocaleString()} m³</td>
                            <td className="px-4 py-4">
                              <div className="flex items-center">
                                <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 max-w-[100px]">
                                  <div
                                    className={`${getUsageColorClass(usagePercentage)} h-2.5 rounded-full`}
                                    style={{ width: `${usagePercentage}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium">{usagePercentage}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm">
                              <div className="flex space-x-2">
                                <Button variant="ghost" size="sm">View</Button>
                                {isAdmin && (
                                  <Button variant="ghost" size="sm">Edit</Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium">No warehouses found</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Add a warehouse to get started
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
