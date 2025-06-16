import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { apiRequest } from '../lib/queryClient';
import { isUnauthorizedError } from '../lib/authUtils';

interface ShipmentDetails {
  id: number;
  shipmentId: string;
  origin: string;
  destination: string;
  status: string;
  pickupDate: string;
  deliveryDate: string;
  estimatedDelivery: string;
  cargo: any;
  route: any;
  notes: string;
  documents: any[];
  gpsHistory: any[];
}

export default function ShipmentDetails() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [mapLoaded, setMapLoaded] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: shipment, isLoading, error, refetch } = useQuery({
    queryKey: [`/api/shipments/${id}`],
    queryFn: () => apiRequest(`/api/shipments/${id}`),
    enabled: isAuthenticated && !!id,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const markDeliveredMutation = useMutation({
    mutationFn: () => apiRequest(`/api/shipments/${id}/deliver`, { method: 'POST' }),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Shipment marked as delivered successfully!",
        variant: "success",
      });
      refetch();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to mark shipment as delivered. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle unauthorized error
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  // Load Google Maps script
  useEffect(() => {
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyBFw0Qbyq9zTFTd-tUY6dO5sIZhJxGNlCHw'}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      document.head.appendChild(script);
    } else {
      setMapLoaded(true);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (mapLoaded && shipment && window.google) {
      const mapElement = document.getElementById('shipment-map');
      if (mapElement) {
        const map = new google.maps.Map(mapElement, {
          zoom: 6,
          center: { lat: 39.8283, lng: -98.5795 }, // Center of US
        });

        // Add markers for origin and destination
        if (shipment.route && shipment.route.origin && shipment.route.destination) {
          new google.maps.Marker({
            position: shipment.route.origin,
            map,
            title: 'Origin',
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#10B981" stroke="white" stroke-width="3"/><text x="20" y="25" text-anchor="middle" fill="white" font-size="12">🟢</text></svg>'),
              scaledSize: new google.maps.Size(40, 40)
            }
          });

          new google.maps.Marker({
            position: shipment.route.destination,
            map,
            title: 'Destination',
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#EF4444" stroke="white" stroke-width="3"/><text x="20" y="25" text-anchor="middle" fill="white" font-size="12">🔴</text></svg>'),
              scaledSize: new google.maps.Size(40, 40)
            }
          });

          // Fit bounds to show both markers
          const bounds = new google.maps.LatLngBounds();
          bounds.extend(shipment.route.origin);
          bounds.extend(shipment.route.destination);
          map.fitBounds(bounds);
        }
      }
    }
  }, [mapLoaded, shipment]);

  if (authLoading || isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <LoadingSpinner size="lg" className="mt-8" />
        </div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Shipment not found</h3>
            <p className="text-gray-600 mb-4">
              The requested shipment could not be found or you don't have access to it.
            </p>
            <Button as={Link} to="/">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'picked_up':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_transit':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not scheduled';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <Button variant="outline" size="sm" as={Link} to="/">
                  ← Back
                </Button>
                <h1 className="text-3xl font-bold text-gray-900">
                  Shipment #{shipment.shipmentId}
                </h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(shipment.status)}`}>
                  {shipment.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <p className="text-gray-600">
                {shipment.origin} → {shipment.destination}
              </p>
            </div>
            {shipment.status !== 'delivered' && (
              <Button
                onClick={() => markDeliveredMutation.mutate()}
                loading={markDeliveredMutation.isPending}
                variant="primary"
              >
                Mark as Delivered
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Route Map */}
            <Card>
              <CardHeader>
                <CardTitle>Route Map</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  id="shipment-map" 
                  className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center"
                >
                  {!mapLoaded ? (
                    <div className="text-center">
                      <LoadingSpinner size="md" />
                      <p className="mt-2 text-sm text-gray-600">Loading map...</p>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <div className="text-4xl mb-2">🗺️</div>
                      <p>Route visualization will appear here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Cargo Details */}
            <Card>
              <CardHeader>
                <CardTitle>Cargo Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Description</p>
                    <p className="text-lg">{shipment.cargo?.description || 'General cargo'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Weight</p>
                    <p className="text-lg">{shipment.cargo?.weight ? `${shipment.cargo.weight} kg` : 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Dimensions</p>
                    <p className="text-lg">{shipment.cargo?.dimensions || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Value</p>
                    <p className="text-lg">{shipment.cargo?.value ? `$${shipment.cargo.value}` : 'Not specified'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {shipment.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Special Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{shipment.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Documents */}
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent>
                {shipment.documents && shipment.documents.length > 0 ? (
                  <div className="space-y-3">
                    {shipment.documents.map((doc: any) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">📄</span>
                          <div>
                            <p className="font-medium">{doc.fileName}</p>
                            <p className="text-sm text-gray-600">
                              {doc.documentType.replace('_', ' ').toUpperCase()}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`/generated-documents/${doc.fileName}`, '_blank')}
                        >
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-gray-600">No documents available for this shipment</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Shipment Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pickup Date</p>
                    <p className="text-sm">{formatDate(shipment.pickupDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Estimated Delivery</p>
                    <p className="text-sm">{formatDate(shipment.estimatedDelivery)}</p>
                  </div>
                  {shipment.deliveryDate && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Actual Delivery</p>
                      <p className="text-sm">{formatDate(shipment.deliveryDate)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button as={Link} to="/tracking" className="w-full" variant="outline">
                    📍 Start Live Tracking
                  </Button>
                  <Button as={Link} to="/upload-pod" className="w-full" variant="outline">
                    📸 Upload POD
                  </Button>
                  <Button as={Link} to="/documents" className="w-full" variant="outline">
                    📄 Generate Documents
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* GPS History */}
            {shipment.gpsHistory && shipment.gpsHistory.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Locations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {shipment.gpsHistory.slice(0, 5).map((location: any, index: number) => (
                      <div key={index} className="text-sm">
                        <p className="font-medium">
                          {parseFloat(location.latitude).toFixed(4)}, {parseFloat(location.longitude).toFixed(4)}
                        </p>
                        <p className="text-gray-600">
                          {new Date(location.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
