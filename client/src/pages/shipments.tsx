import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Search, 
  Filter,
  Loader2,
  Map as MapIcon
} from "lucide-react";
import ShipmentCard from "@/components/shipments/ShipmentCard";
import ShipmentForm from "@/components/shipments/ShipmentForm";
import { useToast } from "@/hooks/use-toast";
import MultiShipmentMapGoogle from "@/components/ui/multi-shipment-map-google";
import { useLanguage } from "@/lib/language-context";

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

  // Fetch shipments with filters
  const { data, isLoading, isError } = useQuery<ShipmentsResponse>({
    queryKey: [`/api/shipments?page=${page}&status=${status}&query=${search}`],
  });
  
  // Log for debugging when data changes
  React.useEffect(() => {
    if (data) {
      console.log("Shipments data fetched successfully", data);
    }
  }, [data]);
  
  const shipments = data?.shipments || [];
  const pagination = data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 };
  
  if (isError) {
    toast({
      title: t('shipment.error_loading'),
      description: t('shipment.load_failed'),
      variant: "destructive",
    });
  }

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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('navigation.shipments')}</h1>
          <p className="text-muted-foreground">
            {t('shipment.manage_track_description')}
          </p>
        </div>
        
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t('shipment.new_shipment')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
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
      <div className="mb-6">
        {!isLoading && shipments.length > 0 ? (
          <MultiShipmentMapGoogle 
            shipments={shipments.map((s: any) => ({
              trackingNumber: s.trackingNumber,
              origin: s.origin,
              destination: s.destination,
              status: s.status
            }))}
            title={t('shipment.map.live_tracking')}
            description={t('shipment.map.interactive_description')}
          />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{t('shipment.map.title')}</CardTitle>
              <CardDescription>
                {t('shipment.map.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center items-center h-[300px]">
              {isLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : (
                <div className="text-center">
                  <MapIcon className="h-12 w-12 text-muted-foreground mb-2 mx-auto" />
                  <p className="text-muted-foreground">{t('shipment.map.no_shipments')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>{t('shipment.management.title')}</CardTitle>
          <CardDescription>
            {t('shipment.management.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <Input 
                placeholder={t('shipment.search.placeholder')} 
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48 flex items-center space-x-2">
              <Filter size={16} className="text-gray-400" />
              <Select 
                value={status} 
                onValueChange={setStatus}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('shipment.filter.status_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('shipment.status_filter.all')}</SelectItem>
                  <SelectItem value="pending">{t('shipment.status_filter.pending')}</SelectItem>
                  <SelectItem value="in_transit">{t('shipment.status_filter.in_transit')}</SelectItem>
                  <SelectItem value="delivered">{t('shipment.status_filter.delivered')}</SelectItem>
                  <SelectItem value="delayed">{t('shipment.status_filter.delayed')}</SelectItem>
                  <SelectItem value="cancelled">{t('shipment.status_filter.cancelled')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Tabs defaultValue="grid" className="mb-6">
            <TabsList>
              <TabsTrigger value="grid">{t('shipment.view.grid')}</TabsTrigger>
              <TabsTrigger value="list">{t('shipment.view.list')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="grid" className="mt-4">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : shipments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-lg font-medium">{t('shipment.empty.title')}</p>
                  <p className="text-sm text-gray-500 mt-1">{t('shipment.empty.description')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {shipments.map((shipment: any) => (
                    <ShipmentCard key={shipment.id} shipment={shipment} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="list" className="mt-4">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : shipments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-lg font-medium">{t('shipment.empty.title')}</p>
                  <p className="text-sm text-gray-500 mt-1">{t('shipment.empty.description')}</p>
                </div>
              ) : (
                <div className="border rounded-md">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.tracking')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.origin')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.destination')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.status')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.eta')}</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('shipment.table.action')}</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {shipments.map((shipment: any) => (
                        <tr key={shipment.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-primary">#{shipment.trackingNumber}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{shipment.origin}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{shipment.destination}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                                shipment.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                shipment.status === 'delayed' ? 'bg-yellow-100 text-yellow-800' :
                                shipment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'}`}>
                              {shipment.status.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <Button asChild variant="ghost" size="sm">
                              <a href={`/shipments/${shipment.id}`}>{t('shipment.view_details')}</a>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
          
          {/* Pagination */}
          {!isLoading && shipments.length > 0 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                {t('shipment.pagination.showing')} <span className="font-medium">{pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0}</span> {t('shipment.pagination.to')} <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> {t('shipment.pagination.of')} <span className="font-medium">{pagination.total}</span> {t('shipment.pagination.results')}
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                >
                  {t('shipment.pagination.previous')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= pagination.totalPages}
                >
                  {t('shipment.pagination.next')}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
