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
  heading?: number;
  speed?: number;
  accuracy?: number;
  timestamp: string;
  marker?: google.maps.Marker;
  routePath?: google.maps.Polyline;
  routeCoordinates?: Array<{lat: number, lng: number, timestamp: string}>;
  estimatedArrival?: string;
  batteryLevel?: number;
}

export function DriverTrackingMap() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drivers, setDrivers] = useState<Map<number, DriverLocation>>(new Map());
  const [driversList, setDriversList] = useState<DriverLocation[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<DriverLocation | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const [activeDriverCount, setActiveDriverCount] = useState<number>(0);
  const [showRouteHistory, setShowRouteHistory] = useState<boolean>(true);
  const [geofenceAreas, setGeofenceAreas] = useState<google.maps.Circle[]>([]);
  const [isAddingGeofence, setIsAddingGeofence] = useState<boolean>(false);
  const mapRef = useRef<google.maps.Map | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const geofenceDrawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(null);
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
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ]
      });

      // Initialize drawing manager for geofence creation
      if (window.google && window.google.maps && window.google.maps.drawing) {
        geofenceDrawingManagerRef.current = new google.maps.drawing.DrawingManager({
          drawingMode: null,
          drawingControl: false,
          circleOptions: {
            fillColor: "#ff7700",
            fillOpacity: 0.2,
            strokeWeight: 2,
            strokeColor: "#ff7700",
            clickable: true,
            editable: true,
            zIndex: 1
          }
        });
      }
    }
    
    // Connect to WebSocket for real-time location updates
    connectWebSocket();
    
    // Clean up function
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      
      // Clean up markers and polylines
      drivers.forEach((driver) => {
        if (driver.marker) {
          driver.marker.setMap(null);
        }
        if (driver.routePath) {
          driver.routePath.setMap(null);
        }
      });
      
      // Clean up geofence areas
      geofenceAreas.forEach(geofence => {
        geofence.setMap(null);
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
    const timestamp = new Date(driver.timestamp).getTime();
    
    // Update route coordinates history
    if (!driver.routeCoordinates) {
      driver.routeCoordinates = [];
    }
    
    // Add current position to route history (if it's significantly different)
    if (driver.routeCoordinates.length === 0 || 
        calculateDistance(
          driver.routeCoordinates[driver.routeCoordinates.length - 1].lat,
          driver.routeCoordinates[driver.routeCoordinates.length - 1].lng,
          driver.latitude,
          driver.longitude
        ) > 0.01) { // Only add points if moved more than ~10 meters
      driver.routeCoordinates.push({ 
        lat: driver.latitude, 
        lng: driver.longitude,
        timestamp: driver.timestamp
      });
      
      // Keep only the last 50 points to avoid performance issues
      if (driver.routeCoordinates.length > 50) {
        driver.routeCoordinates = driver.routeCoordinates.slice(-50);
      }
    }
    
    // If marker already exists, update its position and rotation
    if (driver.marker) {
      driver.marker.setPosition(position);
      
      // Update marker rotation if heading is available
      if (driver.heading !== undefined) {
        const icon = driver.marker.getIcon() as google.maps.Symbol;
        if (icon) {
          icon.rotation = driver.heading;
          driver.marker.setIcon(icon);
        }
      }
    } else {
      // Create a new marker with rotation based on heading if available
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
          rotation: driver.heading || 0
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
    
    // Update or create route path (polyline)
    if (showRouteHistory && driver.routeCoordinates && driver.routeCoordinates.length > 1) {
      if (driver.routePath) {
        // Update existing path
        driver.routePath.setPath(driver.routeCoordinates);
      } else {
        // Create new path
        driver.routePath = new google.maps.Polyline({
          path: driver.routeCoordinates,
          geodesic: true,
          strokeColor: '#2563EB',
          strokeOpacity: 0.7,
          strokeWeight: 3,
          map: mapRef.current
        });
      }
    } else if (driver.routePath && !showRouteHistory) {
      // Hide route if toggle is off
      driver.routePath.setMap(null);
      driver.routePath = undefined;
    }
    
    // Check if driver is inside any geofence
    checkGeofenceAlerts(driver);
    
    // Calculate ETA if driver has speed
    if (driver.speed && selectedDriver?.userId === driver.userId) {
      calculateETA(driver);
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
  
  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
  };
  
  // Check if driver is inside any geofence area
  const checkGeofenceAlerts = (driver: DriverLocation) => {
    // Skip if no geofences or not tracking this driver
    if (geofenceAreas.length === 0) return;
    
    const driverPosition = new google.maps.LatLng(driver.latitude, driver.longitude);
    
    geofenceAreas.forEach(geofence => {
      const center = geofence.getCenter();
      if (!center) return;
      
      const isInside = google.maps.geometry && 
        google.maps.geometry.spherical && 
        google.maps.geometry.spherical.computeDistanceBetween(
          driverPosition,
          center
        ) <= geofence.getRadius();
      
      // Get geofence name or ID from metadata (if available)
      const geofenceName = (geofence as any).get?.('name') || 'Geofence';
      
      // Alert if driver enters a geofence
      if (isInside) {
        toast({
          title: t('Geofence Alert'),
          description: `${driver.driverName || 'Driver'} has entered ${geofenceName}`,
          variant: 'default',
        });
      }
    });
  };
  
  // Calculate ETA based on current speed and heading
  const calculateETA = (driver: DriverLocation) => {
    if (!driver.speed || driver.speed <= 0) return;
    
    // This is a simplified ETA calculation
    // In a real implementation, we would use the Google Maps Directions API
    // to calculate the actual route and ETA to a destination
    
    const speedKmh = driver.speed * 3.6; // Convert m/s to km/h
    const estimatedTimeHours = 1 / speedKmh; // Time to travel 1km at current speed
    
    driver.estimatedArrival = `~${Math.round(estimatedTimeHours * 60)} ${t('minutes per km')}`;
  };
  
  // Calculate total distance of a route from coordinate points
  const calculateRouteDistance = (coordinates: Array<{lat: number, lng: number, timestamp: string}>) => {
    if (coordinates.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < coordinates.length; i++) {
      totalDistance += calculateDistance(
        coordinates[i-1].lat,
        coordinates[i-1].lng,
        coordinates[i].lat,
        coordinates[i].lng
      );
    }
    
    return totalDistance;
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
              <div className="flex items-center flex-wrap gap-2">
                <Badge variant="outline">
                  {driversList.length} {t('Drivers')}
                </Badge>
                
                <Button 
                  size="sm" 
                  variant={showRouteHistory ? "default" : "outline"}
                  onClick={() => setShowRouteHistory(!showRouteHistory)}
                >
                  {showRouteHistory ? t('Hide Routes') : t('Show Routes')}
                </Button>
                
                <Button 
                  size="sm" 
                  variant={isAddingGeofence ? "default" : "outline"}
                  onClick={() => {
                    if (isAddingGeofence) {
                      // Disable geofence drawing mode
                      if (geofenceDrawingManagerRef.current) {
                        geofenceDrawingManagerRef.current.setDrawingMode(null);
                        geofenceDrawingManagerRef.current.setMap(null);
                      }
                    } else {
                      // Enable geofence drawing mode
                      if (geofenceDrawingManagerRef.current && mapRef.current) {
                        geofenceDrawingManagerRef.current.setMap(mapRef.current);
                        geofenceDrawingManagerRef.current.setDrawingMode(
                          google.maps.drawing.OverlayType.CIRCLE
                        );
                        
                        // Set up complete listener if not already set
                        if (!geofenceDrawingManagerRef.current.get('listenerSet')) {
                          google.maps.event.addListener(
                            geofenceDrawingManagerRef.current, 
                            'circlecomplete', 
                            (circle: google.maps.Circle) => {
                              // Add geofence to the list
                              setGeofenceAreas(prev => [...prev, circle]);
                              
                              // Reset drawing mode
                              if (geofenceDrawingManagerRef.current) {
                                geofenceDrawingManagerRef.current.setDrawingMode(null);
                              }
                              
                              // Prompt for geofence name
                              const geofenceName = prompt(t('Enter a name for this geofence'), t('Geofence') + ' ' + (geofenceAreas.length + 1));
                              if (geofenceName) {
                                circle.set('name', geofenceName);
                              }
                              
                              // Show success toast
                              toast({
                                title: t('Geofence Created'),
                                description: t('New geofence has been added to the map'),
                              });
                              
                              setIsAddingGeofence(false);
                            }
                          );
                          geofenceDrawingManagerRef.current.set('listenerSet', true);
                        }
                      }
                    }
                    setIsAddingGeofence(!isAddingGeofence);
                  }}
                >
                  {isAddingGeofence ? t('Cancel Geofence') : t('Add Geofence')}
                </Button>
                
                {geofenceAreas.length > 0 && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => {
                      // Clear all geofences
                      geofenceAreas.forEach(geofence => {
                        geofence.setMap(null);
                      });
                      setGeofenceAreas([]);
                      toast({
                        title: t('Geofences Cleared'),
                        description: t('All geofences have been removed from the map'),
                      });
                    }}
                  >
                    {t('Clear Geofences')}
                  </Button>
                )}
                
                {connectionStatus === 'connected' && (
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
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
                  
                  {/* Driver stats panel */}
                  <div className="bg-muted/50 p-3 rounded-md mt-2">
                    <h5 className="font-medium mb-2 text-sm">{t('Driver Stats')}</h5>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">{t('Current Speed')}</p>
                        <p className="font-medium">{selectedDriver.speed 
                          ? `${(selectedDriver.speed * 3.6).toFixed(1)} km/h` 
                          : t('Not available')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">{t('Heading')}</p>
                        <p className="font-medium">{selectedDriver.heading !== undefined 
                          ? `${selectedDriver.heading.toFixed(0)}°` 
                          : t('Not available')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">{t('Battery')}</p>
                        <p className="font-medium">{selectedDriver.batteryLevel !== undefined 
                          ? `${(selectedDriver.batteryLevel * 100).toFixed(0)}%` 
                          : t('Not available')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">{t('ETA')}</p>
                        <p className="font-medium">{selectedDriver.estimatedArrival || t('Calculating...')}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Route history info */}
                  {showRouteHistory && selectedDriver.routeCoordinates && selectedDriver.routeCoordinates.length > 1 && (
                    <div className="bg-primary/10 p-3 rounded-md">
                      <h5 className="font-medium mb-1 text-sm">{t('Route History')}</h5>
                      <p className="text-xs text-muted-foreground">
                        {t('Distance Traveled')}: {calculateRouteDistance(selectedDriver.routeCoordinates).toFixed(2)} km
                      </p>
                    </div>
                  )}
                  
                  {/* Action buttons */}
                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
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
                    
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        // Create a geofence around the driver's current position
                        if (mapRef.current && selectedDriver) {
                          const circle = new google.maps.Circle({
                            center: { lat: selectedDriver.latitude, lng: selectedDriver.longitude },
                            radius: 500, // 500 meters
                            fillColor: "#ff7700",
                            fillOpacity: 0.2,
                            strokeWeight: 2,
                            strokeColor: "#ff7700",
                            clickable: true,
                            editable: true,
                            map: mapRef.current
                          });
                          
                          // Add to geofence areas
                          setGeofenceAreas(prev => [...prev, circle]);
                          
                          // Default name based on driver
                          const defaultName = `${selectedDriver.driverName || 'Driver'} Zone`;
                          circle.set('name', defaultName);
                          
                          toast({
                            title: t('Geofence Created'),
                            description: t('New geofence has been added around the driver'),
                          });
                        }
                      }}
                    >
                      <MapPin className="mr-1 h-4 w-4" />
                      {t('Add Zone Here')}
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