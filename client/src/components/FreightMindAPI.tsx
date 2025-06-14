import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, Plus, RefreshCw, MapPin, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const API_URL = 'https://3rkwjjuh63.execute-api.eu-west-1.amazonaws.com/Prod/';

interface Shipment {
  shipmentId: string;
  destination: string;
  status?: string;
  createdAt?: string;
}

const FreightMindAPI = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [newShipmentResponse, setNewShipmentResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  // Fetch shipments on component load
  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}shipments`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('Shipments:', data);
      setShipments(Array.isArray(data) ? data : []);
      toast({
        title: "Shipments Loaded",
        description: `Successfully loaded ${Array.isArray(data) ? data.length : 0} shipments from external API`,
      });
    } catch (error) {
      console.error('Error fetching shipments:', error);
      toast({
        title: "Error Loading Shipments",
        description: "Failed to fetch shipments from external API",
        variant: "destructive",
      });
      setShipments([]);
    } finally {
      setLoading(false);
    }
  };

  // Function to create a new shipment
  const createShipment = async () => {
    setCreating(true);
    try {
      const response = await fetch(`${API_URL}shipments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shipmentId: `SHIP-${Date.now()}`,
          destination: 'Casablanca',
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Create Shipment Response:', data);
      setNewShipmentResponse(data);
      
      toast({
        title: "Shipment Created",
        description: "New shipment created successfully via external API",
      });
      
      // Refresh shipments list
      fetchShipments();
    } catch (error) {
      console.error('Error creating shipment:', error);
      toast({
        title: "Error Creating Shipment",
        description: "Failed to create shipment via external API",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Truck className="h-8 w-8 text-blue-600" />
            External API Integration
          </h1>
          <p className="text-muted-foreground">
            Connect with external logistics services and manage shipments via AWS Lambda API
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={fetchShipments}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={createShipment}
            disabled={creating}
            size="sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            {creating ? 'Creating...' : 'Create Shipment'}
          </Button>
        </div>
      </div>

      {/* API Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            API Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-green-600 border-green-600">
              Connected
            </Badge>
            <span className="text-sm text-muted-foreground">
              {API_URL}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Shipments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            External Shipments
          </CardTitle>
          <CardDescription>
            Shipments managed through external AWS Lambda API
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              Loading shipments...
            </div>
          ) : shipments.length > 0 ? (
            <div className="space-y-3">
              {shipments.map((shipment, index) => (
                <div
                  key={shipment.shipmentId || index}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="font-medium">
                      {shipment.shipmentId || `Shipment ${index + 1}`}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {shipment.destination}
                    </div>
                  </div>
                  <div className="text-right">
                    {shipment.status && (
                      <Badge variant="secondary">{shipment.status}</Badge>
                    )}
                    {shipment.createdAt && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(shipment.createdAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No shipments found. Click "Create Shipment" to add one.
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Shipment Response */}
      {newShipmentResponse && (
        <Card>
          <CardHeader>
            <CardTitle>Latest Shipment Response</CardTitle>
            <CardDescription>
              Response from the most recent shipment creation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto">
              {JSON.stringify(newShipmentResponse, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Raw Data Debug */}
      <Card>
        <CardHeader>
          <CardTitle>Raw API Data</CardTitle>
          <CardDescription>
            Raw response data for debugging purposes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto max-h-64">
            {JSON.stringify(shipments, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
};

export default FreightMindAPI;