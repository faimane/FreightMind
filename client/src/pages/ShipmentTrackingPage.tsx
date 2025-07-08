import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { MetricBlock } from '@/components/ui/metric-block';
import { Search, Package, MapPin, Clock, Truck, Phone, Mail, User } from 'lucide-react';
import ShipmentTrackingMapWithRoute from '@/components/ShipmentTrackingMapWithRoute';
import { useToast } from '@/hooks/use-toast';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  weight: number;
  dimensions: string;
  shipmentType: string;
  estimatedValue: number;
  createdAt?: string;
  updatedAt?: string;
}

interface TrackingPoint {
  id: string;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  status: string;
  description: string;
}

const ShipmentTrackingPage: React.FC = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [searchedTracking, setSearchedTracking] = useState('');
  const { toast } = useToast();

  // Fetch shipment data when tracking number is searched
  const { data: shipment, isLoading, error } = useQuery({
    queryKey: ['/api/shipments/track', searchedTracking],
    queryFn: async () => {
      if (!searchedTracking) return null;
      const response = await fetch(`/api/shipments/track/${searchedTracking}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Shipment not found');
      return response.json();
    },
    enabled: !!searchedTracking,
  });

  // Mock tracking points for demonstration
  const mockTrackingPoints: TrackingPoint[] = [
    {
      id: '1',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      location: { lat: 40.7128, lng: -74.0060, address: 'New York Distribution Center' },
      status: 'Picked Up',
      description: 'Package picked up from sender'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      location: { lat: 39.9526, lng: -75.1652, address: 'Philadelphia Transit Hub' },
      status: 'In Transit',
      description: 'Package sorted at Philadelphia facility'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 43200000).toISOString(),
      location: { lat: 38.9072, lng: -77.0369, address: 'Washington DC Processing Center' },
      status: 'In Transit',
      description: 'Package arrived at destination facility'
    }
  ];

  const handleSearch = () => {
    if (!trackingNumber.trim()) {
      toast({
        title: "Invalid Tracking Number",
        description: "Please enter a valid tracking number",
        variant: "destructive",
      });
      return;
    }
    setSearchedTracking(trackingNumber.trim());
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-500';
      case 'in-transit': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      case 'delayed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getOriginCoordinates = (address: string) => {
    // Mock coordinates based on common addresses
    const coordinates: { [key: string]: { lat: number; lng: number } } = {
      'new york': { lat: 40.7128, lng: -74.0060 },
      'philadelphia': { lat: 39.9526, lng: -75.1652 },
      'washington': { lat: 38.9072, lng: -77.0369 },
      'boston': { lat: 42.3601, lng: -71.0589 },
      'chicago': { lat: 41.8781, lng: -87.6298 },
      'los angeles': { lat: 34.0522, lng: -118.2437 },
    };
    
    const key = address.toLowerCase();
    for (const city in coordinates) {
      if (key.includes(city)) {
        return coordinates[city];
      }
    }
    return { lat: 40.7128, lng: -74.0060 }; // Default to NYC
  };

  const getDestinationCoordinates = (address: string) => {
    const coordinates: { [key: string]: { lat: number; lng: number } } = {
      'new york': { lat: 40.7128, lng: -74.0060 },
      'philadelphia': { lat: 39.9526, lng: -75.1652 },
      'washington': { lat: 38.9072, lng: -77.0369 },
      'boston': { lat: 42.3601, lng: -71.0589 },
      'chicago': { lat: 41.8781, lng: -87.6298 },
      'los angeles': { lat: 34.0522, lng: -118.2437 },
      'miami': { lat: 25.7617, lng: -80.1918 },
    };
    
    const key = address.toLowerCase();
    for (const city in coordinates) {
      if (key.includes(city)) {
        return coordinates[city];
      }
    }
    return { lat: 25.7617, lng: -80.1918 }; // Default to Miami
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <GlassCard>
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shipment Tracking</h1>
            <p className="text-gray-600 dark:text-gray-300">Track your packages in real-time with interactive maps</p>
          </div>
        </GlassCard>

        {/* Search Section */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-5 w-5 text-neon-primary" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Track Your Shipment</h2>
          </div>
          <div className="flex gap-4 max-w-md mx-auto">
            <Input
              placeholder="Enter tracking number..."
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <GradientButton onClick={handleSearch} disabled={isLoading}>
              {isLoading ? 'Searching...' : 'Track'}
            </GradientButton>
          </div>
        </GlassCard>

        {/* Error State */}
        {error && (
          <GlassCard>
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Shipment Not Found</h3>
              <p className="text-gray-600 dark:text-gray-300">
                No shipment found with tracking number: {searchedTracking}
              </p>
            </div>
          </GlassCard>
        )}

        {/* Shipment Details */}
        {shipment && (
          <>
            {/* Shipment Details */}
            <GlassCard>
              <div className="flex items-center gap-2 mb-6">
                <Package className="h-5 w-5 text-neon-primary" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Shipment Details</h2>
                <StatusBadge status={shipment.status || 'unknown'} />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <MetricBlock
                  label="Tracking Number"
                  value={shipment.trackingNumber}
                  icon={<Package className="w-4 h-4" />}
                />
                
                <MetricBlock
                  label="Weight"
                  value={`${shipment.weight || 0} lbs`}
                  icon={<Truck className="w-4 h-4" />}
                />
                
                <MetricBlock
                  label="Estimated Value"
                  value={`$${shipment.estimatedValue?.toLocaleString() || '0'}`}
                  icon={<Package className="w-4 h-4" />}
                />
                
                <MetricBlock
                  label="Delivery Date"
                  value={shipment.estimatedDelivery ? 
                    new Date(shipment.estimatedDelivery).toLocaleDateString() : 
                    'TBD'
                  }
                  icon={<Clock className="w-4 h-4" />}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide mb-2">
                    Customer Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-900 dark:text-white">{shipment.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-300">{shipment.customerEmail}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-300">{shipment.customerPhone}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide mb-2">
                    Route Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-500" />
                      <span className="text-gray-900 dark:text-white">From: {shipment.origin}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-500" />
                      <span className="text-gray-900 dark:text-white">To: {shipment.destination}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-300">{shipment.shipmentType || 'Standard'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Interactive Map with Route */}
            <ShipmentTrackingMapWithRoute
              selectedShipment={shipment}
              onShipmentSelect={undefined}
            />

            {/* Customer & Shipment Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Customer Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium">{shipment.customerName || 'N/A'}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Customer</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium">{shipment.customerEmail || 'N/A'}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Email</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium">{shipment.customerPhone || 'N/A'}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Phone</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Shipment Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium">{shipment.shipmentType || 'Standard'}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Weight:</span>
                    <span className="font-medium">{shipment.weight || 0} lbs</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dimensions:</span>
                    <span className="font-medium">{shipment.dimensions || 'N/A'}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estimated Value:</span>
                    <span className="font-medium">${shipment.estimatedValue || 0}</span>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>From: {shipment.origin || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <MapPin className="h-4 w-4" />
                      <span>To: {shipment.destination || 'Unknown'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Interactive Map with Shipment Tracking */}
        {!searchedTracking && !isLoading && (
          <div className="space-y-6">
            <ShipmentTrackingMapWithRoute 
              selectedShipment={null}
              onShipmentSelect={(shipment) => {
                if (shipment) {
                  setSearchedTracking(shipment.trackingNumber);
                  setTrackingNumber(shipment.trackingNumber);
                }
              }}
            />
            
            <Card>
              <CardContent className="text-center py-8">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Individual Tracking</h3>
                <p className="text-gray-600 max-w-md mx-auto text-sm">
                  Enter a specific tracking number above to view detailed shipment information, 
                  or click on any shipment marker on the map to see its route.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShipmentTrackingPage;