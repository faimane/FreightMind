import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, FileText, CheckCircle, Clock, AlertTriangle, Eye, Download, Edit } from 'lucide-react';
import { BookingSystem } from '@/components/BookingSystem';
import TrackingDisabledNotice from '@/components/TrackingDisabledNotice';
import { useToast } from '@/hooks/use-toast';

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

const mockShipments: Shipment[] = [
  {
    id: 1,
    trackingNumber: 'FMD-2024-001',
    status: 'in_transit',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    customerName: 'Acme Corp',
    createdAt: '2024-06-20',
    estimatedDelivery: '2024-06-25'
  },
  {
    id: 2,
    trackingNumber: 'FMD-2024-002',
    status: 'delivered',
    origin: 'Chicago, IL',
    destination: 'Miami, FL',
    customerName: 'TechStart Inc',
    createdAt: '2024-06-18',
    estimatedDelivery: '2024-06-22'
  },
  {
    id: 3,
    trackingNumber: 'FMD-2024-003',
    status: 'pending',
    origin: 'Seattle, WA',
    destination: 'Denver, CO',
    customerName: 'Global Trade LLC',
    createdAt: '2024-06-21',
    estimatedDelivery: '2024-06-26'
  }
];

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
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('');

  const handleViewDetails = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsDetailsOpen(true);
  };

  const handleUpdateStatus = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setNewStatus(shipment.status);
    setIsStatusOpen(true);
  };

  const confirmStatusUpdate = async () => {
    if (!selectedShipment || !newStatus) return;

    try {
      // Update status API call would go here
      toast({
        title: "Status Updated",
        description: `Shipment ${selectedShipment.trackingNumber} status updated to ${newStatus.replace('_', ' ')}`,
      });
      setIsStatusOpen(false);
      setSelectedShipment(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update shipment status",
        variant: "destructive",
      });
    }
  };

  const handleGenerateDocument = async (shipment: Shipment) => {
    try {
      // Generate document API call
      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          shipmentId: shipment.id,
          trackingNumber: shipment.trackingNumber,
          documentType: 'bill_of_lading'
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${shipment.trackingNumber}_bill_of_lading.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title: "Document Generated",
          description: `Bill of Lading for ${shipment.trackingNumber} has been downloaded`,
        });
      } else {
        throw new Error('Failed to generate document');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate document",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shipment Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage shipments, track status, and generate documents
          </p>
        </div>
      </div>

      {/* Tracking Notice */}
      <TrackingDisabledNotice 
        description="GPS tracking and live map features are undergoing maintenance. All other shipment management features including status updates, document generation, and booking remain fully operational."
      />

      {/* Booking System */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Create New Shipment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BookingSystem />
        </CardContent>
      </Card>

      {/* Shipments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Recent Shipments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockShipments.map((shipment) => (
              <div key={shipment.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(shipment.status)}
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {shipment.trackingNumber}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {shipment.customerName}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(shipment.status)}>
                    {shipment.status.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Origin:</span>
                    <p className="font-medium text-gray-900 dark:text-white">{shipment.origin}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Destination:</span>
                    <p className="font-medium text-gray-900 dark:text-white">{shipment.destination}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Est. Delivery:</span>
                    <p className="font-medium text-gray-900 dark:text-white">{shipment.estimatedDelivery}</p>
                  </div>
                </div>

                <div className="flex justify-end mt-4 space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleViewDetails(shipment)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleGenerateDocument(shipment)}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Generate Documents
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleUpdateStatus(shipment)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Update Status
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Shipment Details</DialogTitle>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Tracking Number</label>
                  <p className="text-lg font-semibold">{selectedShipment.trackingNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(selectedShipment.status)}>
                      {selectedShipment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Customer</label>
                  <p className="text-base">{selectedShipment.customerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Created Date</label>
                  <p className="text-base">{selectedShipment.createdAt}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Origin</label>
                  <p className="text-base">{selectedShipment.origin}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Destination</label>
                  <p className="text-base">{selectedShipment.destination}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Estimated Delivery</label>
                <p className="text-base">{selectedShipment.estimatedDelivery}</p>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => handleGenerateDocument(selectedShipment)}>
                  <Download className="w-4 h-4 mr-1" />
                  Generate Document
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={isStatusOpen} onOpenChange={setIsStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Shipment Status</DialogTitle>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Tracking Number</label>
                <p className="text-lg font-semibold">{selectedShipment.trackingNumber}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Current Status: <span className="font-normal">{selectedShipment.status.replace('_', ' ')}</span>
                </label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select new status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_transit">In Transit</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="delayed">Delayed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsStatusOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={confirmStatusUpdate}>
                  Update Status
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}