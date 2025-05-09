import React, { useState, useRef, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, MapPin, Check, AlertTriangle, Loader2 } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { Badge } from '@/components/ui/badge';

interface DriverConfig {
  userId: number;
  vehicleId: number;
  timestamp: number;
  signature: string;
  interval: number;
  endpoint: string;
}

export function DriverLocationUploader() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [config, setConfig] = useState<DriverConfig | null>(null);
  const [configFile, setConfigFile] = useState<File | null>(null);
  const [driverInfo, setDriverInfo] = useState<any | null>(null);
  const [vehicleInfo, setVehicleInfo] = useState<any | null>(null);
  const [locationStatus, setLocationStatus] = useState<'inactive' | 'connecting' | 'active' | 'error'>('inactive');
  const [lastLocation, setLastLocation] = useState<{lat: number, lng: number, time: string} | null>(null);
  const [locationProgress, setLocationProgress] = useState<number>(0);
  const [locationUpdateCount, setLocationUpdateCount] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const locationIntervalRef = useRef<any>(null);

  // For location progress bar animation
  useEffect(() => {
    if (locationStatus === 'active' && config) {
      // Reset progress at the start of each interval
      setLocationProgress(0);
      
      // Clear any existing interval
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current);
      }
      
      // Set up the progress animation
      const duration = config.interval;
      const steps = 100;
      const stepTime = duration / steps;
      
      locationIntervalRef.current = setInterval(() => {
        setLocationProgress(prev => {
          if (prev >= 100) {
            return 0;
          }
          return prev + (100 / steps);
        });
      }, stepTime);
      
      return () => {
        if (locationIntervalRef.current) {
          clearInterval(locationIntervalRef.current);
        }
      };
    }
  }, [locationStatus, config]);

  // Handle WebSocket cleanup
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current);
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setConfigFile(file);
      
      // Read the file
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          if (event.target?.result) {
            const configData = JSON.parse(event.target.result as string);
            setConfig(configData);
          }
        } catch (error) {
          console.error('Error parsing configuration file:', error);
          toast({
            title: t('Invalid Configuration'),
            description: t('The selected file is not a valid driver configuration.'),
            variant: 'destructive',
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const verifyConfig = async () => {
    if (!config) return;
    
    try {
      const response = await fetch('/api/driver-location/verify-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config: JSON.stringify(config) }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to verify configuration');
      }
      
      const data = await response.json();
      setDriverInfo(data.driver);
      setVehicleInfo(data.vehicle);
      
      // If verification is successful, connect to the WebSocket
      startLocationTracking();
      
    } catch (error) {
      console.error('Error verifying configuration:', error);
      toast({
        title: t('Verification Failed'),
        description: error instanceof Error ? error.message : t('Failed to verify the configuration'),
        variant: 'destructive',
      });
    }
  };

  const startLocationTracking = () => {
    if (!config) return;
    
    setLocationStatus('connecting');
    
    // Close existing connection if any
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    // Determine WebSocket URL
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/driver-location`;
    
    try {
      // Create new WebSocket connection
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      
      ws.onopen = () => {
        console.log('WebSocket connection established');
        // Send configuration
        ws.send(JSON.stringify({
          type: 'config',
          config: JSON.stringify(config),
        }));
      };
      
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          // Handle different message types
          if (message.type === 'config_accepted') {
            setLocationStatus('active');
            toast({
              title: t('Tracking Started'),
              description: t('Your location tracking has been activated.'),
              variant: 'default',
            });
            
            // Start sending location updates
            startSendingLocation(config.interval);
          }
          else if (message.type === 'location_accepted') {
            setLastLocation({
              lat: 0, // We don't show actual coords for privacy
              lng: 0,
              time: message.timestamp || new Date().toISOString(),
            });
            setLocationUpdateCount(prev => prev + 1);
          }
          else if (message.type === 'error') {
            console.error('WebSocket error message:', message.message);
            setLocationStatus('error');
            toast({
              title: t('Tracking Error'),
              description: message.message,
              variant: 'destructive',
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setLocationStatus('error');
        toast({
          title: t('Connection Error'),
          description: t('Failed to establish WebSocket connection.'),
          variant: 'destructive',
        });
      };
      
      ws.onclose = () => {
        console.log('WebSocket connection closed');
        if (locationStatus === 'active') {
          setLocationStatus('inactive');
          toast({
            title: t('Tracking Stopped'),
            description: t('Your location tracking has been deactivated.'),
            variant: 'default',
          });
        }
      };
    } catch (error) {
      console.error('Error setting up WebSocket:', error);
      setLocationStatus('error');
    }
  };

  const startSendingLocation = (interval: number) => {
    // Request location permission
    if ('geolocation' in navigator) {
      // Send initial location immediately
      sendCurrentLocation();
      
      // Set up interval for regular updates
      const intervalId = setInterval(() => {
        sendCurrentLocation();
      }, interval);
      
      // Store the interval ID for cleanup
      locationIntervalRef.current = intervalId;
    } else {
      setLocationStatus('error');
      toast({
        title: t('Geolocation Not Available'),
        description: t('Your browser does not support geolocation.'),
        variant: 'destructive',
      });
    }
  };

  const sendCurrentLocation = () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setLocationStatus('error');
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Send the location data to the server
        wsRef.current?.send(JSON.stringify({
          type: 'location',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          heading: position.coords.heading,
          speed: position.coords.speed,
          altitude: position.coords.altitude,
          timestamp: new Date().toISOString(),
        }));
      },
      (error) => {
        console.error('Error getting location:', error);
        toast({
          title: t('Location Error'),
          description: t('Failed to get your current location.'),
          variant: 'destructive',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const stopLocationTracking = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
    
    setLocationStatus('inactive');
    setConfig(null);
    setConfigFile(null);
    setDriverInfo(null);
    setVehicleInfo(null);
    setLastLocation(null);
    setLocationUpdateCount(0);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>{t('Driver Location Tracking')}</CardTitle>
          <CardDescription>
            {t('Upload your configuration file to start tracking your location.')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!config ? (
            <div className="space-y-4">
              <input
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
                ref={fileInputRef}
              />
              <Button 
                variant="outline" 
                className="w-full h-24 border-dashed flex flex-col gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-6 w-6" />
                <span>{t('Click to upload configuration file')}</span>
              </Button>
              <p className="text-sm text-muted-foreground text-center">
                {t('Your administrator should have provided you with a configuration file.')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {configFile && (
                <Alert variant="outline" className="border-blue-500 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
                  <AlertTitle className="flex items-center gap-2">
                    <span>{t('Configuration File')}</span>
                    <Badge variant="outline" className="ml-2">
                      {configFile.name}
                    </Badge>
                  </AlertTitle>
                  <AlertDescription>
                    {!driverInfo ? (
                      <Button
                        variant="default"
                        className="mt-2"
                        size="sm"
                        onClick={verifyConfig}
                      >
                        {t('Verify and Connect')}
                      </Button>
                    ) : (
                      <div className="mt-2 text-sm">
                        <p>
                          <strong>{t('Driver')}:</strong> {driverInfo.username}
                        </p>
                        <p>
                          <strong>{t('Vehicle')}:</strong> {vehicleInfo?.licensePlate} - {vehicleInfo?.model}
                        </p>
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              {locationStatus === 'active' && (
                <div className="space-y-4">
                  <Alert variant="default" className="bg-green-50 border-green-500 text-green-900 dark:bg-green-950 dark:border-green-800 dark:text-green-100">
                    <Check className="h-4 w-4" />
                    <AlertTitle>{t('Location Tracking Active')}</AlertTitle>
                    <AlertDescription>
                      {t('Your location is being shared with your administrator.')}
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{t('Next Update')}</span>
                      <span>{Math.round((100 - locationProgress) * config.interval / 100 / 1000)} {t('seconds')}</span>
                    </div>
                    <Progress value={locationProgress} className="h-2" />
                  </div>
                  
                  <div className="rounded-md bg-muted p-4">
                    <div className="flex flex-row items-center gap-4">
                      <div className="bg-primary/20 p-3 rounded-full">
                        <MapPin className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-medium">{t('Location Updates Sent')}</h4>
                        <p className="text-2xl font-bold">{locationUpdateCount}</p>
                        {lastLocation && (
                          <p className="text-xs text-muted-foreground">
                            {t('Last update')}: {new Date(lastLocation.time).toLocaleTimeString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {locationStatus === 'connecting' && (
                <Alert variant="default" className="bg-yellow-50 border-yellow-500 text-yellow-900 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-100">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <AlertTitle>{t('Connecting')}</AlertTitle>
                  <AlertDescription>
                    {t('Establishing connection to server...')}
                  </AlertDescription>
                </Alert>
              )}

              {locationStatus === 'error' && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{t('Connection Error')}</AlertTitle>
                  <AlertDescription>
                    {t('Failed to establish connection. Please try again or contact support.')}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          {locationStatus === 'active' && (
            <Button 
              variant="destructive" 
              className="w-full"
              onClick={stopLocationTracking}
            >
              {t('Stop Location Tracking')}
            </Button>
          )}
          
          {locationStatus === 'error' && (
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                if (config) {
                  startLocationTracking();
                }
              }}
            >
              {t('Retry Connection')}
            </Button>
          )}
          
          {locationStatus === 'inactive' && config && (
            <Button 
              variant="default" 
              className="w-full"
              onClick={() => {
                if (!driverInfo) {
                  verifyConfig();
                } else {
                  startLocationTracking();
                }
              }}
            >
              {!driverInfo ? t('Verify and Connect') : t('Start Location Tracking')}
            </Button>
          )}
          
          {locationStatus !== 'active' && config && (
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => {
                setConfig(null);
                setConfigFile(null);
                setDriverInfo(null);
                setVehicleInfo(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
            >
              {t('Select Different Configuration')}
            </Button>
          )}

          <div className="text-sm text-muted-foreground">
            {locationStatus === 'active' 
              ? t('Your location will be updated every 2 minutes to minimize battery usage. Keep this page open for continuous tracking.')
              : t('Once activated, your location will be shared with administrators. Keep this page open to maintain the connection.')}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}