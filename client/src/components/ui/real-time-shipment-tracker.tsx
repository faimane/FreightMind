import React, { useEffect, useState, useCallback } from 'react';
import { useWebSocket } from '@/hooks/use-websocket';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Define the available badge variants for type safety
type BadgeVariant = "default" | "destructive" | "outline" | "secondary";

interface ShipmentLocationUpdate {
  shipmentId: number;
  latitude: number;
  longitude: number;
  timestamp: string | Date;
  updatedBy?: {
    id: number;
    username: string;
    role: string;
  };
}

interface TrackerProps {
  shipmentId: number;
  trackingNumber: string;
  onLocationUpdate?: (update: ShipmentLocationUpdate) => void;
  className?: string;
}

export function RealTimeShipmentTracker({
  shipmentId,
  trackingNumber,
  onLocationUpdate,
  className
}: TrackerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [lastUpdate, setLastUpdate] = useState<ShipmentLocationUpdate | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { 
    isConnected, 
    isAuthenticated, 
    subscribe, 
    unsubscribe, 
    addMessageHandler,
    sendMessage
  } = useWebSocket();

  // Subscribe to shipment location updates
  useEffect(() => {
    if (isConnected && isAuthenticated && shipmentId) {
      // Subscribe to both the specific shipment channel and the general shipments channel
      subscribe(`shipment.${shipmentId}`);
      subscribe('shipments.location');
      setIsSubscribed(true);

      // Log subscription status
      console.log(`Subscribed to real-time updates for shipment ${shipmentId}`);
    }

    return () => {
      if (shipmentId) {
        unsubscribe(`shipment.${shipmentId}`);
        unsubscribe('shipments.location');
        setIsSubscribed(false);
      }
    };
  }, [isConnected, isAuthenticated, shipmentId, subscribe, unsubscribe]);

  // Handle incoming location updates
  useEffect(() => {
    // We'll handle both specific shipment updates and general shipment updates
    const handleLocationUpdate = (data: any) => {
      // Only process updates for this specific shipment
      if (data.shipmentId === shipmentId) {
        console.log('Received location update for shipment', shipmentId, data);
        
        const locationUpdate: ShipmentLocationUpdate = {
          shipmentId: data.shipmentId,
          latitude: data.latitude,
          longitude: data.longitude,
          timestamp: new Date(data.timestamp || Date.now()),
          updatedBy: data.authenticatedUser || data.updatedBy
        };
        
        setLastUpdate(locationUpdate);
        
        // Notify parent component if callback is provided
        if (onLocationUpdate) {
          onLocationUpdate(locationUpdate);
        }
        
        // Show a toast notification
        toast({
          title: `Location Updated`,
          description: `Shipment ${trackingNumber} location has been updated`,
          duration: 3000
        });
      }
    };

    // Add message handlers for two types:
    // 1. Direct shipment_location_update messages (from WebSocket clients)
    // 2. Messages on the shipment-specific channel
    const removeHandler1 = addMessageHandler('shipment_location_update', handleLocationUpdate);
    const removeHandler2 = addMessageHandler(`channel:shipment.${shipmentId}`, handleLocationUpdate);
    
    return () => {
      removeHandler1();
      removeHandler2();
    };
  }, [shipmentId, trackingNumber, addMessageHandler, onLocationUpdate, toast]);

  // Send a location update (for testing or manual updates)
  const sendLocationUpdate = useCallback((latitude: number, longitude: number) => {
    if (!isConnected || !isAuthenticated) {
      toast({
        title: "Not Connected",
        description: "You need to be connected to send location updates",
        variant: "destructive"
      });
      return;
    }
    
    sendMessage('shipment_location_update', {
      shipmentId,
      latitude,
      longitude,
      notes: "Manual location update"
    });
  }, [isConnected, isAuthenticated, sendMessage, shipmentId, toast]);

  // Geolocation API to send current device location
  const sendCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          sendLocationUpdate(latitude, longitude);
          
          toast({
            title: "Location Sent",
            description: "Your current location has been sent as the shipment location"
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          toast({
            title: "Location Error",
            description: "Could not access your device location. Please enable location services.",
            variant: "destructive"
          });
        }
      );
    } else {
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by your browser",
        variant: "destructive"
      });
    }
  }, [sendLocationUpdate, toast]);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Real-time Location Tracker
        </CardTitle>
        <CardDescription>
          Tracking shipment #{trackingNumber}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isConnected && (
          <Alert className="mb-4" variant="destructive">
            <AlertTitle>Not Connected</AlertTitle>
            <AlertDescription>
              Unable to connect to real-time updates. Please check your connection.
            </AlertDescription>
          </Alert>
        )}
        
        {isConnected && !isAuthenticated && (
          <Alert className="mb-4">
            <AlertTitle>Authentication Required</AlertTitle>
            <AlertDescription>
              You need to be logged in to receive real-time updates.
            </AlertDescription>
          </Alert>
        )}
        
        {isConnected && isAuthenticated && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant={isSubscribed ? "secondary" : "outline"}>
                {isSubscribed ? "Subscribed" : "Not Subscribed"}
              </Badge>
              
              {lastUpdate && (
                <Badge variant="secondary">
                  Updated {typeof lastUpdate.timestamp === 'string' 
                    ? new Date(lastUpdate.timestamp).toLocaleTimeString() 
                    : lastUpdate.timestamp.toLocaleTimeString()}
                </Badge>
              )}
            </div>
            
            {lastUpdate ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-sm font-medium">Latitude:</div>
                  <div className="text-sm">{lastUpdate.latitude.toFixed(6)}</div>
                  
                  <div className="text-sm font-medium">Longitude:</div>
                  <div className="text-sm">{lastUpdate.longitude.toFixed(6)}</div>
                </div>
                
                {lastUpdate.updatedBy && (
                  <div className="text-xs text-muted-foreground">
                    Updated by {lastUpdate.updatedBy.username} ({lastUpdate.updatedBy.role})
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                No location updates received yet. Stay tuned for real-time updates.
              </div>
            )}
            
            <Button onClick={sendCurrentLocation} className="w-full mt-4">
              <Navigation className="mr-2 h-4 w-4" />
              Send My Current Location
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}