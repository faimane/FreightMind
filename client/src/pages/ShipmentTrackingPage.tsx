import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Package, MapPin, Clock, Truck, Phone, Mail, User } from 'lucide-react';
import ShipmentTrackingMap from '@/components/ShipmentTrackingMap';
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">Shipment Tracking</h1>
          <p className="text-gray-600">Track your packages in real-time with interactive maps</p>
        </div>

        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Track Your Shipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 max-w-md mx-auto">
              <Input
                placeholder="Enter tracking number..."
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={isLoading}>
                {isLoading ? 'Searching...' : 'Track'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card>
            <CardContent className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Shipment Not Found</h3>
              <p className="text-gray-600">
                No shipment found with tracking number: {searchedTracking}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Shipment Details */}
        {shipment && (
          <>
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Badge className={`${getStatusColor(shipment.status)} text-white`}>
                    {shipment.status?.toUpperCase() || 'UNKNOWN'}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    Tracking: {shipment.trackingNumber}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Estimated Delivery</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {shipment.estimatedDelivery ? 
                      new Date(shipment.estimatedDelivery).toLocaleDateString() : 
                      'TBD'
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {shipment.estimatedDelivery ? 
                      new Date(shipment.estimatedDelivery).toLocaleTimeString() : 
                      'Time to be determined'
                    }
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Package Info</CardTitle>
                  <Truck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{shipment.weight || 0} lbs</div>
                  <p className="text-xs text-muted-foreground">
                    {shipment.dimensions || 'Standard package'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Interactive Map */}
            <ShipmentTrackingMap
              shipmentId={shipment.trackingNumber}
              origin={{
                ...getOriginCoordinates(shipment.origin || ''),
                address: shipment.origin || 'Unknown Origin'
              }}
              destination={{
                ...getDestinationCoordinates(shipment.destination || ''),
                address: shipment.destination || 'Unknown Destination'
              }}
              trackingPoints={mockTrackingPoints}
              currentLocation={mockTrackingPoints[mockTrackingPoints.length - 1]?.location}
              estimatedArrival={shipment.estimatedDelivery}
              status={shipment.status || 'unknown'}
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
                    <User className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="font-medium">{shipment.customerName || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Customer</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="font-medium">{shipment.customerEmail || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Email</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="font-medium">{shipment.customerPhone || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Phone</p>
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

        {/* No Search State */}
        {!searchedTracking && !isLoading && (
          <Card>
            <CardContent className="text-center py-12">
              <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Track Your Shipment</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Enter your tracking number above to view real-time updates and interactive maps 
                showing your package's journey from origin to destination.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ShipmentTrackingPage;