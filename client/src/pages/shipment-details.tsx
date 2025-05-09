import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useLanguage } from "@/lib/language-context";

interface ShipmentDetail {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  createdAt: string;
  updatedAt: string;
  shipmentType: string;
  weight?: number;
  dimensions?: string;
  notes?: string;
  originWarehouse?: {
    id: number;
    name: string;
  };
  destinationWarehouse?: {
    id: number;
    name: string;
  };
  shipmentItems?: Array<{
    id: number;
    quantity: number;
    inventoryItem: {
      id: number;
      name: string;
      category?: string;
      unitWeight?: number;
    }
  }>;
  statusUpdates?: Array<{
    id: number;
    status: string;
    location?: string;
    notes?: string;
    createdAt: string;
  }>;
  user?: {
    id: number;
    username: string;
    email?: string;
    fullName?: string;
  };
}
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
{/* SingleShipmentMap import removed */}
import ShipmentForm from "@/components/shipments/ShipmentForm";
import AiShipmentAnalysis from "@/components/shipping/AiShipmentAnalysis";
import { RealTimeShipmentTracker } from "@/components/ui/real-time-shipment-tracker";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  Pencil, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Truck,
  Package,
  MapPin,
  Clock,
  Calendar,
  FileText,
  Weight,
  Box,
  Loader2,
  BrainCircuit,
  Share2
} from "lucide-react";
import ShipmentShareDialog from "@/components/shipments/ShipmentShareDialog";

export default function ShipmentDetails() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [updateStatusDialogOpen, setUpdateStatusDialogOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusLocation, setStatusLocation] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  
  // Fetch shipment details
  const { data: shipment, isLoading, isError } = useQuery<ShipmentDetail>({
    queryKey: [`/api/shipments/${id}`],
  });
  
  // Handle edit form initial data
  const getInitialFormData = () => {
    if (!shipment) return {};
    
    let dimensions: { length?: number; width?: number; height?: number } = {};
    if (shipment.dimensions) {
      const parts = shipment.dimensions.split(',').map(Number);
      if (parts.length >= 3) {
        dimensions = { length: parts[0], width: parts[1], height: parts[2] };
      }
    }
    
    return {
      ...shipment,
      ...dimensions,
      estimatedDelivery: shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery) : undefined
    };
  };
  
  // Handle status update
  const updateStatus = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/shipments/${id}/status`, {
        status: selectedStatus,
        location: statusLocation,
        notes: statusNotes
      });
    },
    onSuccess: () => {
      toast({
        title: t('shipment.status_updated_title'),
        description: t('shipment.status_updated_description'),
      });
      queryClient.invalidateQueries({ queryKey: [`/api/shipments/${id}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      setUpdateStatusDialogOpen(false);
      resetStatusForm();
    },
    onError: (error) => {
      toast({
        title: t('shipment.status_update_failed_title'),
        description: error instanceof Error ? error.message : t('common.please_try_again'),
        variant: "destructive",
      });
    }
  });
  
  const resetStatusForm = () => {
    setSelectedStatus("");
    setStatusLocation("");
    setStatusNotes("");
  };
  
  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStatus) {
      toast({
        title: t('shipment.status_required_title'),
        description: t('shipment.status_required_description'),
        variant: "destructive",
      });
      return;
    }
    updateStatus.mutate();
  };
  
  const handleEditSuccess = () => {
    setEditDialogOpen(false);
    toast({
      title: t('shipment.updated_title'),
      description: t('shipment.updated_description'),
    });
  };
  
  // Format date for display
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return t('common.not_available');
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch (e) {
      return t('common.invalid_date');
    }
  };
  
  // Get status classes and icon
  const getStatusInfo = (status: string) => {
    switch (status) {
      case "delivered":
        return { 
          class: "bg-green-100 text-green-800", 
          icon: <CheckCircle2 className="h-4 w-4 mr-1" /> 
        };
      case "in_transit":
        return { 
          class: "bg-blue-100 text-blue-800", 
          icon: <Truck className="h-4 w-4 mr-1" /> 
        };
      case "pending":
        return { 
          class: "bg-gray-100 text-gray-800", 
          icon: <Clock className="h-4 w-4 mr-1" /> 
        };
      case "delayed":
        return { 
          class: "bg-yellow-100 text-yellow-800", 
          icon: <AlertTriangle className="h-4 w-4 mr-1" /> 
        };
      case "cancelled":
        return { 
          class: "bg-red-100 text-red-800", 
          icon: <XCircle className="h-4 w-4 mr-1" /> 
        };
      default:
        return { 
          class: "bg-gray-100 text-gray-800", 
          icon: <Clock className="h-4 w-4 mr-1" /> 
        };
    }
  };
  
  // If error, show error state
  useEffect(() => {
    if (isError) {
      toast({
        title: t('shipment.error_title'),
        description: t('shipment.error_description'),
        variant: "destructive",
      });
    }
  }, [isError, toast, t]);
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!shipment) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-semibold">{t('shipment.not_found_title')}</h1>
        <p className="text-gray-500 mt-2">{t('shipment.not_found_description')}</p>
        <Button onClick={() => navigate("/shipments")} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('shipment.back_to_shipments')}
        </Button>
      </div>
    );
  }
  
  const statusInfo = getStatusInfo(shipment.status);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/shipments")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t('shipment.title', { id: shipment.trackingNumber })}</h1>
            <p className="text-muted-foreground">
              {shipment.origin} {t('common.to')} {shipment.destination}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <ShipmentShareDialog 
            shipment={shipment} 
            milestone={shipment.status}
          />
          
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Pencil className="mr-2 h-4 w-4" />
                {t('common.edit')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>{t('shipment.edit_shipment')}</DialogTitle>
                <DialogDescription>
                  {t('shipment.edit_description', { id: shipment.trackingNumber })}
                </DialogDescription>
              </DialogHeader>
              <ShipmentForm 
                onSuccess={handleEditSuccess} 
                initialData={getInitialFormData()} 
                isEdit={true}
                shipmentId={id ? parseInt(id) : 0}
              />
            </DialogContent>
          </Dialog>
          
          <Dialog open={updateStatusDialogOpen} onOpenChange={setUpdateStatusDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                {t('shipment.update_status')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('shipment.update_status_title')}</DialogTitle>
                <DialogDescription>
                  {t('shipment.update_status_description')}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleStatusUpdate} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('shipment.status_field')}</label>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    required
                  >
                    <option value="">{t('shipment.select_status')}</option>
                    <option value="pending">{t('shipment.status.pending')}</option>
                    <option value="in_transit">{t('shipment.status.in_transit')}</option>
                    <option value="delivered">{t('shipment.status.delivered')}</option>
                    <option value="delayed">{t('shipment.status.delayed')}</option>
                    <option value="cancelled">{t('shipment.status.cancelled')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('shipment.current_location')}</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder={t('shipment.location_placeholder')}
                    value={statusLocation}
                    onChange={(e) => setStatusLocation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('shipment.notes')}</label>
                  <textarea
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder={t('shipment.notes_placeholder')}
                    rows={3}
                    value={statusNotes}
                    onChange={(e) => setStatusNotes(e.target.value)}
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <Button 
                    variant="outline" 
                    type="button" 
                    onClick={() => setUpdateStatusDialogOpen(false)}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateStatus.isPending || !selectedStatus}
                  >
                    {updateStatus.isPending ? t('common.updating') : t('shipment.update_status')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Status badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Badge className={`${statusInfo.class} flex items-center py-1 px-3 text-sm`}>
            {statusInfo.icon}
            <span>
              {t(`shipment.status.${shipment.status}`) || shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1).replace(/_/g, ' ')}
            </span>
          </Badge>
          <span className="ml-2 text-sm text-gray-500">{t('shipment.last_updated')}: {formatDate(shipment.updatedAt)}</span>
        </div>
        <ShipmentShareDialog 
          shipment={shipment} 
          milestone={shipment.status}
        >
          <Button variant="ghost" size="sm" className="gap-1">
            <Share2 className="h-4 w-4" />
            <span>{t('shipment.share_status')}</span>
          </Button>
        </ShipmentShareDialog>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipment Route Card (without map) */}
          <Card>
            <CardHeader>
              <CardTitle>{t('shipment.route')}</CardTitle>
              <CardDescription>
                {t('shipment.overview')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-md p-4 bg-muted/20">
                    <p className="text-sm font-medium mb-1">{t('shipment.origin')}</p>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                      <p className="text-sm">{shipment.origin}</p>
                    </div>
                  </div>
                  
                  <div className="border rounded-md p-4 bg-muted/20">
                    <p className="text-sm font-medium mb-1">{t('shipment.destination')}</p>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-green-500" />
                      <p className="text-sm">{shipment.destination}</p>
                    </div>
                  </div>
                </div>
                  
                <div className="border rounded-md p-4 bg-muted/20">
                  <p className="text-sm font-medium mb-1">{t('shipment.shipment_type')}</p>
                  <p className="flex items-center">
                    <Truck className="h-4 w-4 mr-2 text-primary" />
                    <span className="text-sm capitalize">
                      {t(`shipment.type.${shipment.shipmentType}`) || shipment.shipmentType.replace(/_/g, ' ')}
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Tabs for Shipment Details & Status History */}
          <Card className="border-2 shadow-lg">
            <Tabs defaultValue="analysis">
              <CardHeader className="pb-0">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">{t('shipment.details')}</TabsTrigger>
                  <TabsTrigger value="history">{t('shipment.status_history')}</TabsTrigger>
                  <TabsTrigger value="analysis" className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:text-white hover:bg-gradient-to-r hover:from-indigo-600 hover:to-purple-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-700 data-[state=active]:text-white data-[state=active]:shadow-lg font-medium">
                    <div className="flex items-center">
                      <BrainCircuit className="mr-2 h-4 w-4" />
                      <span>{t('shipment.ai_analysis')}</span>
                    </div>
                  </TabsTrigger>
                </TabsList>
              </CardHeader>
              <CardContent className="pt-6">
                <TabsContent value="details" className="space-y-6">
                  {/* Basic Information */}
                  <div>
                    <h3 className="text-lg font-medium">{t('shipment.basic_information')}</h3>
                    <Separator className="my-2" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="flex items-start space-x-3">
                        <Package className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.shipment_type')}</p>
                          <p className="text-sm text-gray-500">
                            {t(`shipment.type.${shipment.shipmentType}`) || shipment.shipmentType.charAt(0).toUpperCase() + shipment.shipmentType.slice(1)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.created_on')}</p>
                          <p className="text-sm text-gray-500">{formatDate(shipment.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.origin')}</p>
                          <p className="text-sm text-gray-500">{shipment.origin}</p>
                          {shipment.originWarehouse && (
                            <p className="text-xs text-primary mt-1">
                              {t('shipment.warehouse')}: {shipment.originWarehouse.name}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.destination')}</p>
                          <p className="text-sm text-gray-500">{shipment.destination}</p>
                          {shipment.destinationWarehouse && (
                            <p className="text-xs text-primary mt-1">
                              {t('shipment.warehouse')}: {shipment.destinationWarehouse.name}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.estimated_delivery')}</p>
                          <p className="text-sm text-gray-500">{formatDate(shipment.estimatedDelivery)}</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle2 className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.actual_delivery')}</p>
                          <p className="text-sm text-gray-500">
                            {shipment.actualDelivery ? formatDate(shipment.actualDelivery) : t('shipment.status.pending')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Dimensions & Weight */}
                  <div>
                    <h3 className="text-lg font-medium">{t('shipment.dimensions_weight')}</h3>
                    <Separator className="my-2" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="flex items-start space-x-3">
                        <Weight className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.weight')}</p>
                          <p className="text-sm text-gray-500">
                            {shipment.weight ? `${shipment.weight} kg` : t('shipment.not_specified')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Box className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{t('shipment.dimensions')}</p>
                          <p className="text-sm text-gray-500">
                            {shipment.dimensions ? shipment.dimensions.replace(/,/g, ' × ') + ' cm' : t('shipment.not_specified')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Notes */}
                  {shipment.notes && (
                    <div>
                      <h3 className="text-lg font-medium">{t('shipment.notes')}</h3>
                      <Separator className="my-2" />
                      <div className="flex items-start space-x-3 mt-4">
                        <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500">{shipment.notes}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Shipment Items */}
                  {shipment.shipmentItems && shipment.shipmentItems.length > 0 && (
                    <div>
                      <h3 className="text-lg font-medium">{t('shipment.items')}</h3>
                      <Separator className="my-2" />
                      <div className="mt-4">
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('shipment.item_name')}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('shipment.quantity')}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('shipment.category')}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('shipment.weight')}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {shipment.shipmentItems.map((item: any) => (
                                <tr key={item.id}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {item.inventoryItem.name}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {item.quantity}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {item.inventoryItem.category || t('common.not_available')}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {item.inventoryItem.unitWeight ? `${item.inventoryItem.unitWeight * item.quantity} kg` : t('common.not_available')}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="history">
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">{t('shipment.status_updates')}</h3>
                    
                    {shipment.statusUpdates && shipment.statusUpdates.length > 0 ? (
                      <div className="relative">
                        <div className="absolute top-0 bottom-0 left-6 mt-10 mb-10 w-0.5 bg-gray-200"></div>
                        
                        <div className="space-y-8">
                          {shipment.statusUpdates.map((update: any, index: number) => {
                            const statusInfo = getStatusInfo(update.status);
                            
                            return (
                              <div key={update.id} className="relative">
                                <div className={`absolute top-0 left-0 w-12 h-12 rounded-full flex items-center justify-center z-10 ${statusInfo.class}`}>
                                  {statusInfo.icon}
                                </div>
                                
                                <div className="ml-16">
                                  <h4 className="text-sm font-medium">
                                    {t(`shipment.status.${update.status}`) || update.status.charAt(0).toUpperCase() + update.status.slice(1).replace(/_/g, ' ')}
                                  </h4>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {format(new Date(update.createdAt), "MMM dd, yyyy 'at' h:mm a")}
                                  </p>
                                  {update.location && (
                                    <p className="text-sm mt-2">
                                      <span className="font-medium">{t('shipment.location')}:</span> {update.location}
                                    </p>
                                  )}
                                  {update.notes && (
                                    <p className="text-sm mt-2">
                                      <span className="font-medium">{t('shipment.notes')}:</span> {update.notes}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        {t('shipment.no_status_updates')}
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="analysis">
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-lg border border-indigo-100 shadow-inner">
                    <div className="flex items-center mb-4">
                      <BrainCircuit className="h-8 w-8 text-indigo-600 mr-3" />
                      <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-purple-700 bg-clip-text text-transparent">
                        {t('shipment.ai_analysis_title')}
                      </h2>
                    </div>
                    <p className="text-gray-600 mb-6">
                      {t('shipment.ai_analysis_description')}
                    </p>
                    <div className="bg-white rounded-lg shadow-lg p-4">
                      <AiShipmentAnalysis shipmentId={id ? parseInt(id) : 0} />
                    </div>
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Real-time Location Tracker */}
          <RealTimeShipmentTracker 
            shipmentId={shipment.id}
            trackingNumber={shipment.trackingNumber}
            onLocationUpdate={(update) => {
              // Refresh shipment data when location is updated
              queryClient.invalidateQueries({ queryKey: [`/api/shipments/${id}`] });
              
              // Show a toast notification
              toast({
                title: "Location Updated",
                description: `The location of shipment #${shipment.trackingNumber} has been updated`,
              });
            }}
          />
          
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>{t('shipment.customer_information')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium">{t('shipment.created_by')}</p>
                  <p className="text-sm text-gray-500">{shipment.user?.fullName || t('common.unknown')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">{t('shipment.customer_email')}</p>
                  <p className="text-sm text-gray-500">{shipment.user?.email || t('common.unknown')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>{t('shipment.quick_actions')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button className="w-full" onClick={() => setUpdateStatusDialogOpen(true)}>
                  {t('shipment.update_status')}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setEditDialogOpen(true)}>
                  {t('shipment.edit_shipment')}
                </Button>
                {/* Add more actions as needed */}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
