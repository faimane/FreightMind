import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DriverLocationTracker } from '@/components/DriverLocationTracker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
import { MapPin, Truck, Clock, Package } from 'lucide-react';

export default function ShipmentTrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState('FM-2024-001');
  const [selectedShipment, setSelectedShipment] = useState<any>(null);

  // Fetch shipment details
  const { data: shipmentData, isLoading: shipmentLoading } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments');
      if (!response.ok) {
        throw new Error('Failed to fetch shipments');
      }
      return response.json();
    },
    enabled: !!trackingNumber
  });

  // Find the specific shipment
  const shipment = shipmentData?.shipments?.find((s: any) => 
    s.trackingNumber === trackingNumber
  );

  const handleTrackShipment = () => {
    if (shipment) {
      setSelectedShipment(shipment);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-500';
      case 'in transit':
      case 'in_transit':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Track Your Shipment
          </h1>
          <p className="text-gray-600">
            Enter your tracking number to see real-time location updates
          </p>
        </div>

        {/* Tracking Input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="w-5 h-5" />
              <span>Enter Tracking Number</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <Input
                type="text"
                placeholder="e.g., FM-2024-001"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={handleTrackShipment}
                disabled={!trackingNumber || shipmentLoading}
              >
                {shipmentLoading ? 'Searching...' : 'Track Shipment'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Shipment Details */}
        {shipment && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Shipment Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Truck className="w-5 h-5" />
                  <span>Shipment Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Tracking Number</p>
                  <p className="font-semibold">{shipment.trackingNumber}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <Badge className={`${getStatusColor(shipment.status)} text-white`}>
                    {shipment.status}
                  </Badge>
                </div>

                <div className="border-t border-gray-200 my-4"></div>

                <div>
                  <p className="text-sm text-gray-600">Origin</p>
                  <p className="font-medium">{shipment.originAddress || 'New York, NY'}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Destination</p>
                  <p className="font-medium">{shipment.destinationAddress || 'Los Angeles, CA'}</p>
                </div>

                <div className="border-t border-gray-200 my-4"></div>

                <div>
                  <p className="text-sm text-gray-600">Estimated Delivery</p>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <p className="font-medium">
                      {shipment.estimatedDelivery 
                        ? new Date(shipment.estimatedDelivery).toLocaleDateString()
                        : 'TBD'
                      }
                    </p>
                  </div>
                </div>

                {shipment.weight && (
                  <div>
                    <p className="text-sm text-gray-600">Weight</p>
                    <p className="font-medium">{shipment.weight} kg</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Driver Location Tracking */}
            <div className="lg:col-span-2">
              <DriverLocationTracker
                shipmentId={shipment.id}
                shipment={{
                  ...shipment,
                  originAddress: shipment.originAddress || 'New York, NY, USA',
                  destinationAddress: shipment.destinationAddress || 'Los Angeles, CA, USA'
                }}
                refreshInterval={30000}
              />
            </div>
          </div>
        )}

        {/* No Shipment Found */}
        {trackingNumber && !shipment && !shipmentLoading && (
          <Card>
            <CardContent className="text-center p-8">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Shipment Not Found
              </h3>
              <p className="text-gray-600">
                No shipment found with tracking number "{trackingNumber}". 
                Please check the number and try again.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Sample Tracking Numbers */}
        {!selectedShipment && (
          <Card>
            <CardHeader>
              <CardTitle>Sample Tracking Numbers</CardTitle>
              <CardDescription>
                Try these tracking numbers to see the system in action
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['FM-2024-001', 'FM-2024-002', 'FM-2024-003'].map((number) => (
                  <Button
                    key={number}
                    variant="outline"
                    onClick={() => {
                      setTrackingNumber(number);
                      setTimeout(handleTrackShipment, 100);
                    }}
                    className="justify-start"
                  >
                    <Package className="w-4 h-4 mr-2" />
                    {number}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}