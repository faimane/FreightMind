import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Plus, 
  Search, 
  Filter,
  Loader2,
  Map as MapIcon,
  Package,
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  ArrowUpDown,
  Truck,
  Clock
} from "lucide-react";
import ShipmentCard from "@/components/shipments/ShipmentCard";
import ShipmentForm from "@/components/shipments/ShipmentForm";
import { useToast } from "@/hooks/use-toast";
import MultiShipmentMapGoogle from "@/components/ui/multi-shipment-map-google";

export default function Shipments() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();
  
  // Define the expected response type
  interface ShipmentsResponse {
    shipments: Array<{
      id: number;
      trackingNumber: string;
      origin: string;
      destination: string;
      status: string;
      estimatedDelivery: string;
      [key: string]: any; // Allow for additional properties
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }

  // Create a stable query key for React Query
  const queryKey = React.useMemo(() => {
    return [`/api/shipments`, { page, status, query: search }];
  }, [page, status, search]);
  
  // Fetch shipments with filters
  const { data, isLoading, isError } = useQuery<ShipmentsResponse>({
    queryKey,
    queryFn: async () => {
      const response = await fetch(`/api/shipments?page=${page}&status=${status}&query=${search}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch shipments');
      }
      return response.json();
    }
  });
  
  // Log for debugging when data changes
  React.useEffect(() => {
    if (data) {
      console.log("Shipments data fetched successfully", data);
    }
  }, [data]);
  
  const shipments = data?.shipments || [];
  const pagination = data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 };
  
  // Handle error state using an effect to avoid rendering issues
  const errorShownRef = React.useRef(false);
  
  React.useEffect(() => {
    if (isError && !errorShownRef.current) {
      errorShownRef.current = true;
      toast({
        title: t('shipment.error_loading'),
        description: t('shipment.load_failed'),
        variant: "destructive",
      });
    } else if (!isError) {
      errorShownRef.current = false;
    }
  }, [isError, t, toast]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPage(newPage);
  };
  
  const handleCreateSuccess = () => {
    setCreateDialogOpen(false);
    toast({
      title: t('shipment.created_title'),
      description: t('shipment.created_description'),
    });
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent mb-1">{t('navigation.shipments')}</h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            {t('shipment.manage_track_description')}
          </p>
        </div>
        
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-md transition-all hover:shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              {t('shipment.new_shipment')}
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-[600px] sm:w-full">
            <DialogHeader>
              <DialogTitle>{t('shipment.create_new')}</DialogTitle>
              <DialogDescription>
                {t('shipment.form_description')}
              </DialogDescription>
            </DialogHeader>
            <ShipmentForm onSuccess={handleCreateSuccess} />
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Interactive Map showing all shipments */}
      <div className="mb-8">
        {!isLoading && shipments.length > 0 ? (
          <Card className="border-gray-100 dark:border-gray-800 overflow-hidden shadow-md">
            <div className="h-1 bg-gradient-to-r from-primary via-blue-500 to-violet-500"></div>
            <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="bg-primary/10 rounded-full p-1.5">
                  <MapIcon className="h-4 w-4 text-primary" />
                </div>
                <span>{t('map.live_tracking')}</span>
              </CardTitle>
              <CardDescription>
                {t('map.interactive_description')}
              </CardDescription>
            </CardHeader>
            <MultiShipmentMapGoogle 
              shipments={shipments.map((s: any) => ({
                trackingNumber: s.trackingNumber,
                origin: s.origin,
                destination: s.destination,
                status: s.status
              }))}
              title=""
              description=""
            />
          </Card>
        ) : (
          <Card className="border-gray-100 dark:border-gray-800 overflow-hidden shadow-md">
            <div className="h-1 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-700 dark:to-gray-600"></div>
            <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="bg-gray-200 dark:bg-gray-700 rounded-full p-1.5">
                  <MapIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
                <span>{t('map.title')}</span>
              </CardTitle>
              <CardDescription>
                {t('map.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center items-center h-[300px] bg-gray-50/50 dark:bg-gray-900/50">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading shipment data...</p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 mx-auto">
                    <MapIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">No active shipments</p>
                  <p className="text-muted-foreground max-w-md">
                    {t('map.no_shipments')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      
      <Card className="border-gray-100 dark:border-gray-800 overflow-hidden shadow-md">
        <div className="h-1 bg-gradient-to-r from-blue-500 to-primary"></div>
        <CardHeader className="pb-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-100 dark:border-gray-800">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="bg-primary/10 rounded-full p-1.5">
              <Package className="h-4 w-4 text-primary" />
            </div>
            <span>{t('shipment.management.title')}</span>
          </CardTitle>
          <CardDescription>
            {t('shipment.management.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <Search className="h-4 w-4" />
              </div>
              <Input 
                placeholder={t('shipment.search.placeholder')} 
                className="pl-9 border-gray-200 dark:border-gray-700 focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-primary h-10"
                value={search}
                onChange={(e) => {
                  const newValue = e.target.value;
                  // Implement controlled input without triggering immediate search
                  setSearch(newValue);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    // Force refetch when Enter is pressed
                    setSearch(e.currentTarget.value);
                  }
                }}
              />
            </div>
            <div className="w-full sm:w-48 md:w-56">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-md p-2 flex items-center gap-2 h-10">
                <div className="bg-white dark:bg-gray-700 rounded-full p-1 shadow-sm">
                  <Filter size={16} className="text-primary" />
                </div>
                <Select 
                  value={status} 
                  onValueChange={setStatus}
                >
                  <SelectTrigger className="border-0 bg-transparent focus:ring-0 focus:ring-offset-0 h-8 p-0 font-medium min-w-0 flex-1">
                    <SelectValue placeholder={t('shipment.filter.status_placeholder')} className="truncate" />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 dark:border-gray-700 w-full min-w-[180px]">
                    <SelectItem value="all" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                        {t('shipment.status_filter.all')}
                      </div>
                    </SelectItem>
                    <SelectItem value="pending" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gray-400 shadow-sm"></div>
                        {t('shipment.status_filter.pending')}
                      </div>
                    </SelectItem>
                    <SelectItem value="in_transit" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 shadow-sm"></div>
                        {t('shipment.status_filter.in_transit')}
                      </div>
                    </SelectItem>
                    <SelectItem value="delivered" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-400 to-green-600 shadow-sm"></div>
                        {t('shipment.status_filter.delivered')}
                      </div>
                    </SelectItem>
                    <SelectItem value="delayed" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 shadow-sm"></div>
                        {t('shipment.status_filter.delayed')}
                      </div>
                    </SelectItem>
                    <SelectItem value="cancelled" className="focus:bg-gray-100 dark:focus:bg-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-red-400 to-red-600 shadow-sm"></div>
                        {t('shipment.status_filter.cancelled')}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <Tabs defaultValue="grid" className="mb-6">
            <TabsList className="bg-gray-100 dark:bg-gray-800 p-1 w-full sm:w-auto">
              <TabsTrigger 
                value="grid" 
                className="flex-1 sm:flex-initial data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-700 rounded-md px-2 sm:px-4"
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="grid grid-cols-2 gap-0.5">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-current rounded-sm"></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-current rounded-sm"></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-current rounded-sm"></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-current rounded-sm"></div>
                  </div>
                  <span className="text-xs sm:text-sm">{t('shipment.view.grid')}</span>
                </div>
              </TabsTrigger>
              <TabsTrigger 
                value="list" 
                className="flex-1 sm:flex-initial data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-gray-700 rounded-md px-2 sm:px-4"
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="flex flex-col gap-0.5">
                    <div className="w-3 sm:w-4 h-0.5 sm:h-1 bg-current rounded-sm"></div>
                    <div className="w-3 sm:w-4 h-0.5 sm:h-1 bg-current rounded-sm"></div>
                    <div className="w-3 sm:w-4 h-0.5 sm:h-1 bg-current rounded-sm"></div>
                  </div>
                  <span className="text-xs sm:text-sm">{t('shipment.view.list')}</span>
                </div>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="grid" className="mt-6">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="flex flex-col items-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">{t('shipment.loading')}</p>
                  </div>
                </div>
              ) : shipments.length === 0 ? (
                <div className="text-center py-12 sm:py-16 bg-gray-50/50 dark:bg-gray-900/20 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                    <Package className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                  </div>
                  <p className="text-lg sm:text-xl font-medium text-gray-900 dark:text-gray-100 mb-1 sm:mb-2">{t('shipment.empty.title')}</p>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto px-4">
                    {t('shipment.empty.description')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                  {shipments.map((shipment: any) => (
                    <ShipmentCard key={shipment.id} shipment={shipment} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="list" className="mt-6">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="flex flex-col items-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">{t('shipment.loading')}</p>
                  </div>
                </div>
              ) : shipments.length === 0 ? (
                <div className="text-center py-12 sm:py-16 bg-gray-50/50 dark:bg-gray-900/20 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3 sm:mb-4 mx-auto">
                    <Package className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                  </div>
                  <p className="text-lg sm:text-xl font-medium text-gray-900 dark:text-gray-100 mb-1 sm:mb-2">{t('shipment.empty.title')}</p>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto px-4">
                    {t('shipment.empty.description')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile List View (Cards) */}
                  <div className="block sm:hidden space-y-3">
                    {shipments.map((shipment: any) => (
                      <Card key={shipment.id} className="border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                        <div className={`h-1 ${
                          shipment.status === "delivered" ? "bg-green-500" :
                          shipment.status === "in_transit" ? "bg-blue-500" :
                          shipment.status === "delayed" ? "bg-yellow-500" :
                          shipment.status === "cancelled" ? "bg-red-500" :
                          "bg-gray-300"
                        }`} />
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center mb-3">
                            <div className="font-medium text-sm bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                              #{shipment.trackingNumber}
                            </div>
                            <span className={`px-2 py-1 text-[10px] leading-none font-medium rounded-full 
                              ${shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                shipment.status === 'delivered' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                shipment.status === 'delayed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                shipment.status === 'cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                              {shipment.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                            <div>
                              <p className="text-muted-foreground mb-1">{t('shipment.table.origin')}</p>
                              <p className="font-medium text-xs text-gray-900 dark:text-gray-300 truncate">{shipment.origin}</p>
                            </div>
                            <div className="flex items-center justify-center">
                              <ArrowRight className="h-3 w-3 text-gray-400" />
                            </div>
                            <div>
                              <p className="text-muted-foreground mb-1">{t('shipment.table.destination')}</p>
                              <p className="font-medium text-xs text-gray-900 dark:text-gray-300 truncate">{shipment.destination}</p>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center mb-3">
                            <div className="text-xs">
                              <p className="text-muted-foreground mb-0.5">{t('shipment.table.eta')}</p>
                              <p className="font-medium text-xs text-gray-900 dark:text-gray-300">
                                {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                              </p>
                            </div>
                            <Button 
                              asChild 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
                            >
                              <Link href={`/shipments/${shipment.id}`}>{t('shipment.view_details')}</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  {/* Desktop Table View */}
                  <div className="hidden sm:block border rounded-lg overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.tracking')}</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.origin')}</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.destination')}</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.status')}</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.eta')}</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t('shipment.table.action')}</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                          {shipments.map((shipment: any) => (
                            <tr key={shipment.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-primary">#{shipment.trackingNumber}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900 dark:text-gray-300">{shipment.origin}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900 dark:text-gray-300">{shipment.destination}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2.5 py-1.5 inline-flex text-xs leading-4 font-medium rounded-full 
                                  ${shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                    shipment.status === 'delivered' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                    shipment.status === 'delayed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                    shipment.status === 'cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                    'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                                  {shipment.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900 dark:text-gray-300">
                                  {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <Button 
                                  asChild 
                                  variant="ghost" 
                                  size="sm" 
                                  className="bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <Link href={`/shipments/${shipment.id}`}>{t('shipment.view_details')}</Link>
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
          
          {/* Pagination */}
          {!isLoading && shipments.length > 0 && (
            <div className="mt-6 border-t border-gray-200 dark:border-gray-800 pt-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-md w-full sm:w-auto text-center sm:text-left">
                  {t('shipment.pagination.showing')} <span className="font-medium text-gray-900 dark:text-gray-100">{pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0}</span> {t('shipment.pagination.to')} <span className="font-medium text-gray-900 dark:text-gray-100">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> {t('shipment.pagination.of')} <span className="font-medium text-gray-900 dark:text-gray-100">{pagination.total}</span> {t('shipment.pagination.results')}
                </div>
                
                {/* Mobile pagination */}
                <div className="flex sm:hidden items-center justify-center gap-2 w-full">
                  <Button
                    variant="outline" 
                    size="sm"
                    className="h-8 px-3 border-gray-200 dark:border-gray-700 flex-1"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    <span className="text-xs">{t('shipment.pagination.previous')}</span>
                  </Button>
                  
                  <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-xs font-medium rounded">
                    {page} / {pagination.totalPages}
                  </div>
                  
                  <Button
                    variant="outline" 
                    size="sm"
                    className="h-8 px-3 border-gray-200 dark:border-gray-700 flex-1"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= pagination.totalPages}
                  >
                    <span className="text-xs">{t('shipment.pagination.next')}</span>
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                
                {/* Desktop pagination controls */}
                <div className="hidden sm:flex items-center space-x-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 p-0 border-gray-200 dark:border-gray-700"
                    onClick={() => handlePageChange(1)}
                    disabled={page <= 1}
                  >
                    <div className="sr-only">{t('shipment.pagination.first')}</div>
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <div className="flex items-center gap-0.5">
                          <div className="w-1 h-3 bg-current rounded-sm"></div>
                          <div className="border-t-[5px] border-b-[5px] border-r-[5px] border-transparent border-l-[5px] border-l-current"></div>
                          <div className="border-t-[5px] border-b-[5px] border-r-[5px] border-transparent border-l-[5px] border-l-current"></div>
                        </div>
                      </div>
                    </div>
                  </Button>
                  <Button
                    variant="outline" 
                    size="icon"
                    className="w-8 h-8 p-0 border-gray-200 dark:border-gray-700"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                  >
                    <div className="sr-only">{t('shipment.pagination.previous')}</div>
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <div className="border-t-[5px] border-b-[5px] border-r-[5px] border-transparent border-l-[5px] border-l-current"></div>
                      </div>
                    </div>
                  </Button>
                  {/* Page numbers */}
                  {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                    // Logic to determine which page numbers to show
                    let pageNum = i + 1;
                    if (pagination.totalPages > 5) {
                      if (page > 3 && page < pagination.totalPages - 1) {
                        pageNum = page - 2 + i;
                      } else if (page >= pagination.totalPages - 1) {
                        pageNum = pagination.totalPages - 4 + i;
                      }
                    }
                    
                    return pageNum <= pagination.totalPages ? (
                      <Button
                        key={pageNum}
                        variant={page === pageNum ? "default" : "outline"}
                        size="icon"
                        className={`w-8 h-8 p-0 ${page === pageNum ? 'bg-primary text-white hover:bg-primary/90' : 'border-gray-200 dark:border-gray-700'}`}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        <span>{pageNum}</span>
                      </Button>
                    ) : null;
                  })}
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 p-0 border-gray-200 dark:border-gray-700"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= pagination.totalPages}
                  >
                    <div className="sr-only">{t('shipment.pagination.next')}</div>
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <div className="border-t-[5px] border-b-[5px] border-l-[5px] border-transparent border-r-[5px] border-r-current"></div>
                      </div>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 p-0 border-gray-200 dark:border-gray-700"
                    onClick={() => handlePageChange(pagination.totalPages)}
                    disabled={page >= pagination.totalPages}
                  >
                    <div className="sr-only">{t('shipment.pagination.last')}</div>
                    <div className="flex items-center justify-center">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <div className="flex items-center gap-0.5">
                          <div className="border-t-[5px] border-b-[5px] border-l-[5px] border-transparent border-r-[5px] border-r-current"></div>
                          <div className="border-t-[5px] border-b-[5px] border-l-[5px] border-transparent border-r-[5px] border-r-current"></div>
                          <div className="w-1 h-3 bg-current rounded-sm"></div>
                        </div>
                      </div>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
