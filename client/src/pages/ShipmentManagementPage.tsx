import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, FileText, CheckCircle, Clock, AlertTriangle, Eye, Download, Edit, MapPin } from 'lucide-react';
import { BookingSystem } from '@/components/BookingSystem';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface Shipment {
  id: number;
  trackingNumber: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'delayed';
  origin: string;
  destination: string;
  customerName: string;
  createdAt: string;
  estimatedDelivery: string;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'delivered':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'in_transit':
      return <Clock className="w-4 h-4 text-blue-600" />;
    case 'delayed':
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    default:
      return <Package className="w-4 h-4 text-gray-600" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'delivered':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
    case 'in_transit':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
    case 'delayed':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
  }
};

export default function ShipmentManagementPage() {
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Fetch shipments from the API
  const { data: shipmentsData, isLoading, error } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      try {
        const data = await apiRequest('GET', '/api/shipments');
        return data;
      } catch (error: any) {
        // Check if this is a subscription-related error
        if (error.message?.includes('subscription') || error.message?.includes('trial')) {
          // The apiRequest function will handle the redirect
          throw error;
        }
        throw new Error('Failed to fetch shipments');
      }
    },
  });

  const shipments = Array.isArray(shipmentsData) ? shipmentsData : shipmentsData?.data || [];

  // Filter shipments based on status
  const filteredShipments = shipments.filter((shipment: Shipment) => 
    selectedStatus === 'all' || shipment.status === selectedStatus
  );

  const getShipmentStats = () => {
    return {
      total: shipments.length,
      pending: shipments.filter((s: Shipment) => s.status === 'pending').length,
      inTransit: shipments.filter((s: Shipment) => s.status === 'in_transit').length,
      delivered: shipments.filter((s: Shipment) => s.status === 'delivered').length,
      delayed: shipments.filter((s: Shipment) => s.status === 'delayed').length,
    };
  };

  const stats = getShipmentStats();

  const handleViewTracking = (trackingNumber: string) => {
    toast({
      title: "Tracking Information",
      description: `Viewing tracking details for ${trackingNumber}`,
    });
  };

  const handleDownloadDocument = (shipmentId: number, documentType: string) => {
    toast({
      title: "Document Download",
      description: `Downloading ${documentType} for shipment #${shipmentId}`,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Failed to Load Shipments
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                There was an error loading shipment data. Please try again later.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Shipment Management
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Track and manage all your shipments from one central location.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="w-8 h-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Transit</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inTransit}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delivered</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.delivered}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delayed</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.delayed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Shipments</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="delayed">Delayed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Booking System */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Create New Shipment Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BookingSystem />
            </CardContent>
          </Card>
        </div>

        {/* Shipments List */}
        <div className="space-y-6">
          {filteredShipments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No shipments found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedStatus === 'all' 
                    ? 'Create your first shipment request to get started.' 
                    : `No shipments with status "${selectedStatus}" found.`
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredShipments.map((shipment: Shipment) => (
              <Card key={shipment.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {getStatusIcon(shipment.status)}
                        <h3 className="ml-2 text-lg font-semibold text-gray-900 dark:text-white">
                          {shipment.trackingNumber}
                        </h3>
                        <Badge className={`ml-3 ${getStatusColor(shipment.status)}`}>
                          {shipment.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Route</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {shipment.origin} → {shipment.destination}
                            </p>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {shipment.customerName}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Delivery</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4 lg:mt-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewTracking(shipment.trackingNumber)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Track
                      </Button>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <FileText className="w-4 h-4 mr-2" />
                            Documents
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Shipment Documents</DialogTitle>
                            <DialogDescription>
                              Download documents for shipment {shipment.trackingNumber}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-3">
                            <Button
                              variant="outline"
                              className="w-full justify-start"
                              onClick={() => handleDownloadDocument(shipment.id, 'Bill of Lading')}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Bill of Lading
                            </Button>
                            <Button
                              variant="outline"
                              className="w-full justify-start"
                              onClick={() => handleDownloadDocument(shipment.id, 'Commercial Invoice')}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Commercial Invoice
                            </Button>
                            <Button
                              variant="outline"
                              className="w-full justify-start"
                              onClick={() => handleDownloadDocument(shipment.id, 'Packing List')}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Packing List
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}