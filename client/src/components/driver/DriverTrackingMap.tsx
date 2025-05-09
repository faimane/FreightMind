import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from "@/lib/language-context";
import { useGoogleMaps } from "@/hooks/use-google-maps";
import { Loader2, Truck, AlertTriangle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';

interface DriverLocation {
  userId: number;
  vehicleId: number;
  driverName?: string;
  vehiclePlate?: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  marker?: google.maps.Marker;
}

export function DriverTrackingMap() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drivers, setDrivers] = useState<Map<number, DriverLocation>>(new Map());
  const [driversList, setDriversList] = useState<DriverLocation[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<DriverLocation | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const [activeDriverCount, setActiveDriverCount] = useState<number>(0);
  const mapRef = useRef<google.maps.Map | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const { isLoaded, loadError } = useGoogleMaps();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // Set up WebSocket connection for real-time driver location updates
  useEffect(() => {
    if (!isLoaded) return;
    
    // Initialize the map when Google Maps is loaded
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = new google.maps.Map(mapContainerRef.current, {
        center: { lat: 40.7128, lng: -74.0060 },
        zoom: 10,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
      });
    }
    
    // Connect to WebSocket for real-time location updates
    connectWebSocket();
    
    // Clean up function
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      
      // Clean up markers
      drivers.forEach((driver) => {
        if (driver.marker) {
          driver.marker.setMap(null);
        }
      });
    };
  }, [isLoaded]);
  
  // Update drivers list when drivers map changes
  useEffect(() => {
    setDriversList(Array.from(drivers.values()));
  }, [drivers]);
  
  // Connect to WebSocket
  const connectWebSocket = () => {
    setConnectionStatus('connecting');
    
    // Close existing connection if any
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    // Determine WebSocket URL
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/admin-location-updates`;
    
    try {
      // Create new WebSocket connection
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      
      ws.onopen = () => {
        console.log('WebSocket connection established');
        setConnectionStatus('connected');
        toast({
          title: t('Connected'),
          description: t('Real-time driver location updates are now active.'),
          variant: 'default',
        });
      };
      
      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          
          // Handle connected message
          if (message.type === 'connected') {
            setActiveDriverCount(message.activeDrivers || 0);
          }
          
          // Handle location update message
          else if (message.type === 'location_update' && message.data) {
            const { userId, vehicleId, latitude, longitude, timestamp } = message.data;
            
            // Fetch driver and vehicle details if not already stored
            let driverInfo = drivers.get(userId);
            if (!driverInfo?.driverName || !driverInfo?.vehiclePlate) {
              try {
                const [driverResponse, vehicleResponse] = await Promise.all([
                  fetch(`/api/users/${userId}`),
                  fetch(`/api/vehicles/${vehicleId}`)
                ]);
                
                if (driverResponse.ok && vehicleResponse.ok) {
                  const driverData = await driverResponse.json();
                  const vehicleData = await vehicleResponse.json();
                  
                  driverInfo = {
                    userId,
                    vehicleId,
                    driverName: driverData.username,
                    vehiclePlate: vehicleData.license_plate,
                    latitude,
                    longitude,
                    timestamp
                  };
                } else {
                  driverInfo = {
                    userId,
                    vehicleId,
                    latitude,
                    longitude,
                    timestamp
                  };
                }
              } catch (error) {
                console.error('Error fetching driver/vehicle details:', error);
                driverInfo = {
                  userId,
                  vehicleId,
                  latitude,
                  longitude,
                  timestamp
                };
              }
            } else {
              // Update existing driver info with new location
              driverInfo = {
                ...driverInfo,
                latitude,
                longitude,
                timestamp
              };
            }
            
            // Update or create marker
            updateDriverMarker(driverInfo);
            
            // Update drivers map
            setDrivers(prev => {
              const newMap = new Map(prev);
              newMap.set(userId, driverInfo);
              return newMap;
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('disconnected');
        toast({
          title: t('Connection Error'),
          description: t('Failed to connect to the driver tracking system.'),
          variant: 'destructive',
        });
      };
      
      ws.onclose = () => {
        console.log('WebSocket connection closed');
        setConnectionStatus('disconnected');
      };
    } catch (error) {
      console.error('Error setting up WebSocket:', error);
      setConnectionStatus('disconnected');
    }
  };
  
  // Update or create marker for a driver
  const updateDriverMarker = (driver: DriverLocation) => {
    if (!mapRef.current) return;
    
    const position = { lat: driver.latitude, lng: driver.longitude };
    
    // If marker already exists, update its position
    if (driver.marker) {
      driver.marker.setPosition(position);
    } else {
      // Create a new marker
      const marker = new google.maps.Marker({
        position,
        map: mapRef.current,
        title: driver.driverName || `Driver ${driver.userId}`,
        icon: {
          path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 6,
          fillColor: '#2563EB',
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#FFFFFF',
          rotation: 0 // Would be better if we had heading information
        }
      });
      
      // Add click listener to the marker
      marker.addListener('click', () => {
        setSelectedDriver(driver);
        
        // Center map on marker
        mapRef.current?.panTo(position);
      });
      
      // Add marker to driver object
      driver.marker = marker;
    }
    
    // Auto-fit bounds if we have multiple drivers
    if (drivers.size > 0) {
      const bounds = new google.maps.LatLngBounds();
      drivers.forEach(d => {
        bounds.extend({ lat: d.latitude, lng: d.longitude });
      });
      bounds.extend(position);
      mapRef.current.fitBounds(bounds);
    }
  };
  
  // Select a driver from the list
  const handleDriverSelect = (driver: DriverLocation) => {
    setSelectedDriver(driver);
    
    // Center map on the selected driver
    if (mapRef.current && driver.latitude && driver.longitude) {
      mapRef.current.panTo({ lat: driver.latitude, lng: driver.longitude });
      mapRef.current.setZoom(15);
    }
  };
  
  // Reconnect to WebSocket
  const handleReconnect = () => {
    connectWebSocket();
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">{t('Loading Google Maps...')}</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md text-destructive">
        <h3 className="font-bold">{t('Error Loading Google Maps')}</h3>
        <p>{t('Please check your internet connection and try again.')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="shadow-md h-full">
          <CardHeader className="pb-2">
            <CardTitle>{t('Live Driver Tracking')}</CardTitle>
            <CardDescription>
              {connectionStatus === 'connected' ? (
                <span className="text-green-600 dark:text-green-400 flex items-center">
                  <span className="h-2 w-2 bg-green-600 dark:bg-green-400 rounded-full inline-block mr-2"></span>
                  {t('Connected')}
                </span>
              ) : connectionStatus === 'connecting' ? (
                <span className="text-amber-600 dark:text-amber-400 flex items-center">
                  <Loader2 className="h-3 w-3 animate-spin mr-2" />
                  {t('Connecting...')}
                </span>
              ) : (
                <span className="text-red-600 dark:text-red-400 flex items-center">
                  <span className="h-2 w-2 bg-red-600 dark:bg-red-400 rounded-full inline-block mr-2"></span>
                  {t('Disconnected')}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div 
              ref={mapContainerRef} 
              className="h-[500px] w-full rounded-md overflow-hidden"
            />
          </CardContent>
          <CardFooter className="pt-4">
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center">
                <Badge variant="outline" className="mr-2">
                  {driversList.length} {t('Drivers')}
                </Badge>
                {connectionStatus === 'connected' && (
                  <span className="text-sm text-muted-foreground">
                    {t('Updates automatically')}
                  </span>
                )}
              </div>
              
              {connectionStatus !== 'connected' && (
                <Button onClick={handleReconnect} size="sm">
                  {t('Reconnect')}
                </Button>
              )}
            </div>
          </CardFooter>
        </Card>
      </div>
      
      <div>
        <Card className="shadow-md h-full">
          <CardHeader>
            <CardTitle>{t('Active Drivers')}</CardTitle>
            <CardDescription>
              {driversList.length === 0 
                ? t('No active drivers at the moment')
                : t('Select a driver to view details')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {driversList.length === 0 ? (
              <Alert variant="default" className="bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-200">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{t('No Active Drivers')}</AlertTitle>
                <AlertDescription>
                  {t('There are no drivers currently sharing their location.')}
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                {driversList.map((driver) => (
                  <div 
                    key={driver.userId} 
                    className={`p-3 border rounded-md cursor-pointer transition-colors ${
                      selectedDriver?.userId === driver.userId 
                        ? 'bg-primary/10 border-primary/50' 
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => handleDriverSelect(driver)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/20 p-1.5 rounded-full">
                        <Truck className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">
                          {driver.driverName || `Driver ${driver.userId}`}
                        </h4>
                        <p className="text-sm text-muted-foreground truncate">
                          {driver.vehiclePlate || `Vehicle ${driver.vehicleId}`}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {t('Last update')}: {new Date(driver.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t pt-4">
            {selectedDriver ? (
              <div className="w-full">
                <h4 className="font-medium">{t('Selected Driver')}</h4>
                <div className="mt-2 space-y-2 text-sm">
                  <p>
                    <strong>{t('Name')}:</strong> {selectedDriver.driverName || `Driver ${selectedDriver.userId}`}
                  </p>
                  <p>
                    <strong>{t('Vehicle')}:</strong> {selectedDriver.vehiclePlate || `Vehicle ${selectedDriver.vehicleId}`}
                  </p>
                  <p>
                    <strong>{t('Location')}:</strong> {selectedDriver.latitude.toFixed(6)}, {selectedDriver.longitude.toFixed(6)}
                  </p>
                  <p>
                    <strong>{t('Last Update')}:</strong> {new Date(selectedDriver.timestamp).toLocaleString()}
                  </p>
                  
                  <div className="pt-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        if (mapRef.current && selectedDriver.latitude && selectedDriver.longitude) {
                          mapRef.current.panTo({ 
                            lat: selectedDriver.latitude, 
                            lng: selectedDriver.longitude 
                          });
                          mapRef.current.setZoom(16);
                        }
                      }}
                    >
                      <MapPin className="mr-1 h-4 w-4" />
                      {t('Center on Map')}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground text-center w-full">
                {driversList.length > 0 
                  ? t('Select a driver from the list above to view details')
                  : t('Active drivers will appear here when they share their location')}
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}