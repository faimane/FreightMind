import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// Import types from schema but use different names to avoid naming conflicts with component
import { Warehouse as WarehouseType, InventoryItem } from "@shared/schema";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  WarehouseIcon, 
  Loader2, 
  Trash,
  BarChart,
  ChevronRight,
  BrainCircuit,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ScrollArea } from "@/components/ui/scroll-area";

// Form schema for creating/editing warehouses
const warehouseFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  location: z.string().min(2, "Location must be at least 2 characters"),
  capacity: z.coerce.number().positive("Capacity must be a positive number"),
});

type WarehouseFormValues = z.infer<typeof warehouseFormSchema>;

export default function Warehouse() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(null);
  const [optimizationDialogOpen, setOptimizationDialogOpen] = useState(false);
  const [optimizationLoading, setOptimizationLoading] = useState(false);
  const [optimizationResults, setOptimizationResults] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  
  // We've already imported WarehouseType at the top of the file
  // Use the imported type instead of redefining it
  /*
  type WarehouseType = {
    id: number;
    name: string;
    location: string;
    capacity: number;
    usedSpace: number;
    createdAt: string;
    updatedAt: string;
  };
  */

  // Fetch warehouses
  const { data: warehousesData, isLoading, isError } = useQuery<{
    warehouses: WarehouseType[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>({
    queryKey: ['/api/warehouses'],
  });
  
  // Cast to array for TypeScript compatibility and handle expected response format
  const warehouses = warehousesData?.warehouses || [];
  
  // Debug warehouse data 
  console.log("Warehouses data from API:", warehousesData);
  console.log("Parsed warehouses:", warehouses);
  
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
  
  // Delete warehouse mutation
  const deleteWarehouse = useMutation({
    mutationFn: async (warehouseId: number) => {
      return await apiRequest("DELETE", `/api/warehouses/${warehouseId}`);
    },
    onSuccess: () => {
      toast({
        title: "Warehouse deleted",
        description: "The warehouse has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete warehouse",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });
  
  // Get warehouse optimization
  const getWarehouseOptimization = async (warehouse: any) => {
    setOptimizationLoading(true);
    setOptimizationResults(null);
    
    try {
      // Prepare warehouse data with inventory items
      const warehouseData = {
        id: warehouse.id,
        name: warehouse.name,
        location: warehouse.location,
        capacity: warehouse.capacity,
        usedSpace: warehouse.usedSpace,
        description: warehouse.description || undefined,
        inventory: [] // In a real implementation, we would fetch inventory items for this warehouse
      };
      
      // Fetch inventory items for this warehouse
      const inventoryResponse = await apiRequest("GET", `/api/inventory?warehouseId=${warehouse.id}`);
      const inventoryItems = await inventoryResponse.json();
      
      // Update warehouse data with inventory items
      warehouseData.inventory = inventoryItems.map((item: any) => ({
        name: item.name,
        quantity: item.quantity,
        category: item.category || undefined,
        dimensions: item.dimensions || undefined
      }));
      
      // Call the warehouse optimization API
      const response = await apiRequest("POST", "/api/warehouses/optimize", warehouseData);
      const results = await response.json();
      
      setOptimizationResults(results);
      setOptimizationDialogOpen(true);
    } catch (error) {
      toast({
        title: "Optimization failed",
        description: error instanceof Error ? error.message : "Failed to generate optimization recommendations",
        variant: "destructive",
      });
    } finally {
      setOptimizationLoading(false);
    }
  };
  
  // Edit warehouse mutation
  const editWarehouse = useMutation({
    mutationFn: async (data: WarehouseFormValues & { id: number }) => {
      return await apiRequest("PUT", `/api/warehouses/${data.id}`, {
        name: data.name,
        location: data.location,
        capacity: data.capacity
      });
    },
    onSuccess: () => {
      toast({
        title: "Warehouse updated",
        description: "The warehouse has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      form.reset();
      setEditDialogOpen(false);
      setSelectedWarehouse(null);
    },
    onError: (error) => {
      toast({
        title: "Failed to update warehouse",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  // Start edit process for a warehouse
  const handleEditWarehouse = (warehouse: any) => {
    setSelectedWarehouse(warehouse);
    setIsEditing(true);
    // Set form values
    form.reset({
      name: warehouse.name,
      location: warehouse.location,
      capacity: warehouse.capacity
    });
    setEditDialogOpen(true);
  };

  // Handle form submission
  const onSubmit = (data: WarehouseFormValues) => {
    if (isEditing && selectedWarehouse) {
      editWarehouse.mutate({ ...data, id: selectedWarehouse.id });
    } else {
      createWarehouse.mutate(data);
    }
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
                        {/* Add delete button */}
                        {isAdmin && (
                          <div className="flex justify-end">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive/10">
                                  <Trash className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete the warehouse "{warehouse.name}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => deleteWarehouse.mutate(warehouse.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                        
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
                          {isAdmin && (
                            <Button 
                              variant="outline" 
                              className="w-full text-blue-600"
                              onClick={() => {
                                setSelectedWarehouse(warehouse);
                                getWarehouseOptimization(warehouse);
                              }}
                              disabled={optimizationLoading}
                            >
                              {optimizationLoading && selectedWarehouse?.id === warehouse.id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                              ) : (
                                <BrainCircuit className="h-4 w-4 mr-1" />
                              )}
                              Optimize
                            </Button>
                          )}
                          {!isAdmin && (
                            <Button variant="outline" className="w-full">
                              Manage Space
                            </Button>
                          )}
                        </div>
                        
                        {isAdmin && (
                          <div className="grid grid-cols-2 gap-4 mt-4">
                            <Button 
                              variant="outline" 
                              className="w-full text-blue-600"
                              onClick={() => handleEditWarehouse(warehouse)}
                            >
                              Edit Details
                            </Button>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>

                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the
                                    warehouse "{warehouse.name}" and remove all associated data.
                                    <br /><br />
                                    Note: Warehouses containing inventory items or used in
                                    shipments cannot be deleted.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteWarehouse.mutate(warehouse.id)}
                                    className="bg-warning hover:bg-warning-600"
                                  >
                                    {deleteWarehouse.isPending && deleteWarehouse.variables === warehouse.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    ) : null}
                                    Delete Warehouse
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </div>
                      
                      {isAdmin && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                className="w-full text-warning border-warning hover:bg-warning hover:text-white"
                              >
                                <Trash className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the
                                  warehouse "{warehouse.name}" and remove all associated data.
                                  <br /><br />
                                  Note: Warehouses containing inventory items or used in
                                  shipments cannot be deleted.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteWarehouse.mutate(warehouse.id)}
                                  className="bg-warning hover:bg-warning-600"
                                >
                                  {deleteWarehouse.isPending && deleteWarehouse.variables === warehouse.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  ) : null}
                                  Delete Warehouse
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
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
                                  <>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => handleEditWarehouse(warehouse)}
                                    >
                                      Edit
                                    </Button>
                                    
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-blue-600"
                                      onClick={() => {
                                        setSelectedWarehouse(warehouse);
                                        getWarehouseOptimization(warehouse);
                                      }}
                                      disabled={optimizationLoading}
                                    >
                                      {optimizationLoading && selectedWarehouse?.id === warehouse.id ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                      ) : (
                                        <BrainCircuit className="h-4 w-4 mr-1" />
                                      )}
                                      Optimize
                                    </Button>
                                    
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="sm" className="text-warning">
                                          <Trash className="h-4 w-4 mr-1" />
                                          Delete
                                        </Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the
                                            warehouse "{warehouse.name}" and remove all associated data.
                                            <br /><br />
                                            Note: Warehouses containing inventory items or used in
                                            shipments cannot be deleted.
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                                          <AlertDialogAction
                                            onClick={() => deleteWarehouse.mutate(warehouse.id)}
                                            className="bg-warning hover:bg-warning-600"
                                          >
                                            {deleteWarehouse.isPending && deleteWarehouse.variables === warehouse.id ? (
                                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            ) : null}
                                            Delete Warehouse
                                          </AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  </>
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

      {/* Edit Warehouse Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={(open) => {
        setEditDialogOpen(open);
        if (!open) {
          setIsEditing(false);
          form.reset({
            name: "",
            location: "",
            capacity: 0
          });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Warehouse</DialogTitle>
            <DialogDescription>
              Update warehouse details and capacity information.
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
                  onClick={() => setEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={editWarehouse.isPending}
                >
                  {editWarehouse.isPending ? "Updating..." : "Update Warehouse"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Warehouse Optimization Dialog */}
      <Dialog open={optimizationDialogOpen} onOpenChange={setOptimizationDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>
              AI Warehouse Optimization
              {selectedWarehouse && (
                <span className="text-gray-500 ml-2 font-normal">
                  - {selectedWarehouse.name}
                </span>
              )}
            </DialogTitle>
            <DialogDescription>
              AI-powered recommendations to optimize your warehouse operations and layout
            </DialogDescription>
          </DialogHeader>

          {optimizationLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <p>Analyzing warehouse data and generating recommendations...</p>
              </div>
            </div>
          ) : optimizationResults ? (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6 py-4">
                {/* Space Utilization */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <BarChart className="h-5 w-5 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">Space Utilization</h3>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md">
                    <div className="flex justify-between mb-2">
                      <span>Current utilization</span>
                      <span className="font-medium">{optimizationResults.spaceUtilization.currentUtilization.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between mb-4">
                      <span>Potential utilization</span>
                      <span className="font-medium text-green-600">{optimizationResults.spaceUtilization.potentialUtilization.toFixed(1)}%</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {optimizationResults.spaceUtilization.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Layout Optimization */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <WarehouseIcon className="h-5 w-5 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">Layout Optimization</h3>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md">
                    <div className="space-y-1 mb-4">
                      <h4 className="text-sm font-medium mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {optimizationResults.layoutOptimization.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium mb-2">Expected Benefits:</h4>
                      <ul className="space-y-1">
                        {optimizationResults.layoutOptimization.benefits.map((benefit: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-green-600" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Inventory Management */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <BarChart className="h-5 w-5 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">Inventory Management</h3>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md">
                    {optimizationResults.inventoryManagement.excessItems.length > 0 && (
                      <div className="space-y-1 mb-4">
                        <h4 className="text-sm font-medium mb-2">Excess Inventory:</h4>
                        <ul className="space-y-1">
                          {optimizationResults.inventoryManagement.excessItems.map((item: string, index: number) => (
                            <li key={index} className="flex">
                              <ChevronRight className="h-5 w-5 min-w-5 text-warning" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {optimizationResults.inventoryManagement.lowStockItems.length > 0 && (
                      <div className="space-y-1 mb-4">
                        <h4 className="text-sm font-medium mb-2">Low Stock Items:</h4>
                        <ul className="space-y-1">
                          {optimizationResults.inventoryManagement.lowStockItems.map((item: string, index: number) => (
                            <li key={index} className="flex">
                              <ChevronRight className="h-5 w-5 min-w-5 text-warning" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {optimizationResults.inventoryManagement.recommendations.map((rec: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Implementation Plan */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">Implementation Plan</h3>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md">
                    <div className="space-y-1 mb-4">
                      <h4 className="text-sm font-medium mb-2">Short-term Actions (1-3 months):</h4>
                      <ul className="space-y-1">
                        {optimizationResults.implementationPlan.shortTerm.map((action: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="space-y-1 mb-4">
                      <h4 className="text-sm font-medium mb-2">Mid-term Actions (3-6 months):</h4>
                      <ul className="space-y-1">
                        {optimizationResults.implementationPlan.midTerm.map((action: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium mb-2">Long-term Strategic Changes (6+ months):</h4>
                      <ul className="space-y-1">
                        {optimizationResults.implementationPlan.longTerm.map((action: string, index: number) => (
                          <li key={index} className="flex">
                            <ChevronRight className="h-5 w-5 min-w-5 text-primary" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="text-sm text-gray-500 mt-4">
                  AI Confidence Score: {(optimizationResults.confidenceScore * 100).toFixed(1)}%
                </div>
              </div>
            </ScrollArea>
          ) : (
            <div className="py-12 text-center">
              <p>Failed to generate optimization recommendations.</p>
            </div>
          )}

          <DialogFooter className="mt-2">
            <Button 
              type="button" 
              onClick={() => setOptimizationDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
