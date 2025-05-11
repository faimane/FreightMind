import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { queryClient } from "@/lib/queryClient";
import { useLanguage } from "@/lib/language-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Search,
  Plus,
  UserPlus,
  Filter,
  Mail,
  Phone,
  MapPin,
  Building,
  Package,
  Trash2,
  MoreHorizontal,
  Edit,
  AlertTriangle,
  X,
  Loader2,
  RefreshCw
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

// Customer type definition
interface Customer {
  id: number;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  status: 'active' | 'inactive' | 'new';
  shipmentCount: number;
}

// API response types
interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface CustomerResponse {
  data: Customer[];
  pagination: PaginationInfo;
}

// Form schema for adding a new customer
const customerFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  status: z.enum(["active", "inactive", "new"]).default("new"),
});

type CustomerFormValues = z.infer<typeof customerFormSchema>;

export default function CustomersPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sort, setSort] = useState<string>("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [showAddCustomerDialog, setShowAddCustomerDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showViewCustomerDialog, setShowViewCustomerDialog] = useState(false);
  const limit = 20;
  
  // Form
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      city: "",
      country: "",
      status: "new",
    },
  });
  
  // Create customer mutation
  const createCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormValues) => {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create customer');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setShowAddCustomerDialog(false);
      form.reset();
      toast({
        title: 'Customer created',
        description: 'New customer has been successfully added',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error creating customer',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
  
  // Delete customer mutation
  const deleteCustomerMutation = useMutation({
    mutationFn: async (customerId: number) => {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete customer');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      toast({
        title: 'Customer deleted',
        description: 'Customer has been permanently deleted from the database',
      });
      setCustomerToDelete(null);
    },
    onError: (error) => {
      toast({
        title: 'Error deleting customer',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Fetch customers data with filtering
  const {
    data: customersResponse,
    isLoading,
    isError
  } = useQuery<CustomerResponse>({
    queryKey: [
      "/api/customers",
      { search: searchQuery, status: statusFilter, sort, order, page, limit }
    ],
    retry: 1,
    refetchOnWindowFocus: false
  });
  
  // Extract data and pagination info from the response
  const customers = customersResponse?.data || [];
  const pagination = customersResponse?.pagination;

  // Function to handle form submission
  const onSubmit = (data: CustomerFormValues) => {
    createCustomerMutation.mutate(data);
  };
  
  // Function to handle viewing customer details
  const handleViewClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowViewCustomerDialog(true);
  };

  // Function to handle delete customer button click
  const handleDeleteClick = (customer: Customer) => {
    setCustomerToDelete(customer);
  };
  
  // Function to confirm and perform customer deletion
  const confirmDelete = () => {
    if (customerToDelete) {
      deleteCustomerMutation.mutate(customerToDelete.id);
    }
  };
  
  return (
    <div className="container mx-auto p-4 sm:p-6">
      {/* Customer details dialog */}
      <Dialog open={showViewCustomerDialog} onOpenChange={setShowViewCustomerDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl">{t('customers.customer_details')}</DialogTitle>
            <DialogDescription>
              {t('customers.customer_info')}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCustomer && (
            <div className="mt-4 space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg bg-primary/10 text-primary">
                    {selectedCustomer.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedCustomer.name}</h3>
                  <p className="text-muted-foreground">
                    {t('customers.customer_id')}: {selectedCustomer.customerId}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-muted/30 p-3 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">{t('customers.contact_info')}</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="bg-primary/10 p-1.5 rounded-md">
                          <Mail className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm">{selectedCustomer.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="bg-primary/10 p-1.5 rounded-md">
                          <Phone className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm">{selectedCustomer.phone || t('customers.no_phone')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 p-3 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">{t('customers.location_info')}</h4>
                    <div className="flex items-center gap-2">
                      <div className="bg-primary/10 p-1.5 rounded-md">
                        <MapPin className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm">
                        {selectedCustomer.city && selectedCustomer.country
                          ? `${selectedCustomer.city}, ${selectedCustomer.country}`
                          : selectedCustomer.city || selectedCustomer.country || t('customers.no_location')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-muted/30 p-3 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">{t('customers.status')}</h4>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          selectedCustomer.status === "active"
                            ? "bg-green-500 hover:bg-green-600"
                            : selectedCustomer.status === "inactive"
                            ? "bg-destructive hover:bg-destructive/90"
                            : "bg-secondary hover:bg-secondary/80"
                        }
                      >
                        {t(`common.${selectedCustomer.status}`)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 p-3 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">{t('customers.shipping_info')}</h4>
                    <div className="flex items-center gap-2">
                      <div className="bg-primary/10 p-1.5 rounded-md">
                        <Package className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm">{selectedCustomer.shipmentCount} {t('navigation.shipments').toLowerCase()}</span>
                    </div>
                  </div>

                  {selectedCustomer.externalId && (
                    <div className="bg-muted/30 p-3 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">{t('customers.integrations')}</h4>
                      <div className="flex items-center gap-2">
                        <div className="bg-primary/10 p-1.5 rounded-md">
                          <Link className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm">
                          {t('customers.external_id')}: {selectedCustomer.externalId}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <Separator />
              
              <div className="pt-2 space-y-2">
                <h4 className="text-sm font-medium mb-2">{t('common.actions')}</h4>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1 bg-primary/5 hover:bg-primary/10"
                    onClick={() => {
                      // Add logic to navigate to shipments
                    }}
                  >
                    <Package className="h-4 w-4" />
                    <span>{t('customers.view_shipments')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1 bg-primary/5 hover:bg-primary/10"
                  >
                    <Edit className="h-4 w-4" />
                    <span>{t('customers.edit_customer')}</span>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex items-center gap-1"
                    onClick={() => {
                      setShowViewCustomerDialog(false);
                      handleDeleteClick(selectedCustomer);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t('customers.delete_customer')}</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="mt-6">
            <Button 
              onClick={() => setShowViewCustomerDialog(false)}
              className="bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary"
              variant="outline"
            >
              {t('customers.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete confirmation dialog */}
      <AlertDialog 
        open={!!customerToDelete} 
        onOpenChange={(open) => !open && setCustomerToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete {customerToDelete?.name}?
              <div className="mt-2 p-2 bg-destructive/10 border border-destructive/30 rounded-md flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <span className="text-destructive font-medium">Warning: This action cannot be undone and all customer data will be lost.</span>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteCustomerMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              disabled={deleteCustomerMutation.isPending}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteCustomerMutation.isPending ? "Deleting..." : "Delete Customer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('pages.customers.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('pages.customers.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t('common.search_customers')}
              className="w-full pl-9 bg-background border-border"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Only reset page if we're clearing the search
                if (!e.target.value) {
                  setPage(1);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPage(1); // Reset to first page on new search
                }
              }}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0">
            <Filter className="h-4 w-4" />
          </Button>
          <Dialog open={showAddCustomerDialog} onOpenChange={setShowAddCustomerDialog}>
            <DialogTrigger asChild>
              <Button className="shrink-0 gap-1 sm:gap-2">
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline">{t('actions.add_customer')}</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Customer</DialogTitle>
                <DialogDescription>
                  Fill out the form below to add a new customer to your system.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Customer name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="customer@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="Phone number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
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
                                <SelectValue placeholder="Select a status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="new">New</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="City" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl>
                            <Input placeholder="Country" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <DialogFooter className="mt-6">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowAddCustomerDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createCustomerMutation.isPending}
                    >
                      {createCustomerMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Customer
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs 
        defaultValue="all" 
        className="mt-6"
        onValueChange={(value) => {
          setStatusFilter(value);
          setPage(1); // Reset to first page when filter changes
        }}
      >
        <TabsList>
          <TabsTrigger value="all">{t('common.all_customers')}</TabsTrigger>
          <TabsTrigger value="active">{t('common.active')}</TabsTrigger>
          <TabsTrigger value="inactive">{t('common.inactive')}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg">{t('common.all_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.description')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('common.name')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('common.email')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('common.phone')}</TableHead>
                    <TableHead className="hidden xl:table-cell">{t('common.location')}</TableHead>
                    <TableHead>{t('common.status')}</TableHead>
                    <TableHead>{t('common.shipments')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array(5).fill(0).map((_, index) => (
                      <TableRow key={`loading-${index}`}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <Skeleton className="h-4 w-[120px]" />
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Skeleton className="h-4 w-[180px]" />
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Skeleton className="h-4 w-[100px]" />
                        </TableCell>
                        <TableCell className="hidden xl:table-cell">
                          <Skeleton className="h-4 w-[150px]" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-5 w-[70px]" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-[50px]" />
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Skeleton className="h-8 w-8" />
                            <Skeleton className="h-8 w-8" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : isError ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-destructive">
                          <AlertTriangle className="h-6 w-6 mb-2" />
                          <p>{t('errors.failed_to_load')}</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2"
                            onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/customers'] })}
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            {t('actions.retry')}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : customers.length > 0 ? (
                    customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {customer.name.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{customer.name}</div>
                              <div className="text-sm text-muted-foreground md:hidden">
                                {customer.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{customer.email}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{customer.phone || "–"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden xl:table-cell">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>
                              {customer.city && customer.country 
                                ? `${customer.city}, ${customer.country}`
                                : customer.city || customer.country || "–"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              customer.status === "active"
                                ? "bg-green-500 hover:bg-green-600"
                                : customer.status === "inactive"
                                ? "bg-destructive hover:bg-destructive/90"
                                : "bg-secondary hover:bg-secondary/80"
                            }
                          >
                            {t(`common.${customer.status}`)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Package className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{customer.shipmentCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleViewClick(customer)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  View
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive"
                                  onClick={() => handleDeleteClick(customer)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        {t('common.no_customers')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="p-4 border-t flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {pagination && `${t('common.showing')} ${customers.length} ${t('common.of')} ${pagination.total} ${t('common.customers')}`}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage(page - 1)}
                >
                  {t('common.previous')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination || page >= pagination.pages || isLoading}
                  onClick={() => setPage(page + 1)}
                >
                  {t('common.next')}
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="active" className="mt-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg">{t('common.active_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.active_description')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {/* Same table structure as above, content will be filtered by the API based on status */}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="inactive" className="mt-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg">{t('common.inactive_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.inactive_description')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {/* Same table structure as above, content will be filtered by the API based on status */}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}