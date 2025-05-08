import { useState, useEffect } from "react";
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
import { InventoryTable } from "@/components/inventory/InventoryTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, PencilIcon, Trash2Icon, PackageSearchIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ColumnDef } from "@tanstack/react-table";

// Form schema for creating/editing inventory items
const inventoryItemFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().optional(),
  quantity: z.coerce.number().nonnegative("Quantity must not be negative"),
  unitWeight: z.coerce.number().positive("Weight must be a positive number").optional(),
  dimensions: z.string().optional(),
  warehouseId: z.coerce.number(),
});

type InventoryItemFormValues = z.infer<typeof inventoryItemFormSchema>;

interface WarehouseType {
  id: number;
  name: string;
  location: string;
  capacity: number;
  usedSpace: number;
  createdAt: string;
  updatedAt: string;
}

interface WarehousesResponse {
  warehouses: WarehouseType[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface InventoryItem {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  quantity: number;
  unitWeight: number | null;
  dimensions: string | null;
  warehouseId: number;
  createdAt: string;
  updatedAt: string;
  warehouse: {
    id: number;
    name: string;
  };
}

interface InventoryResponse {
  items: InventoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function Inventory() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all");
  const { toast } = useToast();
  const { user } = useAuth();
  const canEditInventory = user?.role === "admin" || user?.role === "warehouse_staff";
  
  // Fetch warehouses for the form
  const { data: warehousesData } = useQuery<WarehousesResponse>({
    queryKey: ['/api/warehouses'],
  });
  
  const warehouses = warehousesData?.warehouses || [];
  
  // Fetch inventory
  const { data: inventoryData, isLoading, isError } = useQuery<InventoryResponse>({
    queryKey: [`/api/inventory${selectedWarehouse !== "all" ? `?warehouseId=${selectedWarehouse}` : ''}`],
  });
  
  const inventory = inventoryData?.items || [];
  
  // Form setup
  const form = useForm<InventoryItemFormValues>({
    resolver: zodResolver(inventoryItemFormSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      quantity: 0,
      unitWeight: undefined,
      dimensions: "",
      warehouseId: 0, // Will be updated when warehouses are loaded
    },
  });
  
  // Update default warehouse ID when warehouses are loaded
  useEffect(() => {
    if (warehouses.length > 0) {
      form.setValue('warehouseId', warehouses[0].id);
    }
  }, [warehouses, form]);
  
  // Create inventory item mutation
  const createInventoryItem = useMutation({
    mutationFn: async (data: InventoryItemFormValues) => {
      return await apiRequest("POST", "/api/inventory", data);
    },
    onSuccess: () => {
      toast({
        title: "Inventory item created",
        description: "The inventory item has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      form.reset();
      setCreateDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Failed to create inventory item",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });
  
  // Handle form submission
  const onSubmit = (data: InventoryItemFormValues) => {
    createInventoryItem.mutate(data);
  };
  
  // Table columns definition
  const columns: ColumnDef<InventoryItem>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => <div>{row.getValue("category") || "—"}</div>,
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      cell: ({ row }) => <div className="text-right">{row.getValue("quantity")}</div>,
    },
    {
      accessorKey: "unitWeight",
      header: "Unit Weight",
      cell: ({ row }) => {
        const weight = row.getValue("unitWeight");
        return <div className="text-right">{weight ? `${weight} kg` : "—"}</div>;
      },
    },
    {
      accessorKey: "dimensions",
      header: "Dimensions",
      cell: ({ row }) => {
        const dimensions = row.getValue("dimensions");
        return <div>{dimensions ? dimensions.toString().replace(/,/g, ' × ') + ' cm' : "—"}</div>;
      },
    },
    {
      accessorKey: "warehouse.name",
      header: "Warehouse",
      cell: ({ row }) => <div>{row.original.warehouse?.name || "—"}</div>,
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="icon" disabled={!canEditInventory}>
              <PencilIcon className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" disabled={!canEditInventory}>
              <Trash2Icon className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];
  
  if (isError) {
    toast({
      title: "Error loading inventory",
      description: "Failed to load inventory data. Please try again later.",
      variant: "destructive",
    });
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage and track your inventory across warehouses
          </p>
        </div>
        
        {canEditInventory && (
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Inventory
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Inventory Item</DialogTitle>
                <DialogDescription>
                  Add a new item to your inventory. Fill out the details below.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Smartphone" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input placeholder="Electronics" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0"
                              {...field}
                              onChange={(e) => {
                                const value = e.target.value === "" ? 0 : parseInt(e.target.value);
                                field.onChange(value);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="unitWeight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit Weight (kg)</FormLabel>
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
                    
                    <FormField
                      control={form.control}
                      name="dimensions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dimensions (L,W,H in cm)</FormLabel>
                          <FormControl>
                            <Input placeholder="15,7.5,1" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="warehouseId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse</FormLabel>
                        <Select 
                          onValueChange={(value) => field.onChange(parseInt(value))} 
                          defaultValue={field.value.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select warehouse" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {warehouses.map((warehouse: WarehouseType) => (
                              <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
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
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Item description..." 
                            className="resize-none h-20"
                            {...field}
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
                      disabled={createInventoryItem.isPending}
                    >
                      {createInventoryItem.isPending ? "Adding..." : "Add Item"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Inventory Items</CardTitle>
              <CardDescription>
                View and manage your inventory across all warehouses
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select 
                value={selectedWarehouse} 
                onValueChange={setSelectedWarehouse}
              >
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Filter by warehouse" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Warehouses</SelectItem>
                  {warehouses.map((warehouse: WarehouseType) => (
                    <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                      {warehouse.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                <p className="mt-4 text-sm text-gray-500">Loading inventory...</p>
              </div>
            </div>
          ) : inventory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <PackageSearchIcon className="h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium">No inventory items found</h3>
              <p className="text-sm text-gray-500 mt-1">
                {canEditInventory
                  ? "Add inventory items to get started"
                  : "There are no inventory items in this warehouse"}
              </p>
              {canEditInventory && (
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  className="mt-4"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Item
                </Button>
              )}
            </div>
          ) : (
            <InventoryTable columns={columns} data={inventory} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
