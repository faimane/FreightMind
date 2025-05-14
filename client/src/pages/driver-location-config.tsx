import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, MapPin, Battery, Zap, Shield, ClipboardCheck } from 'lucide-react';
import { usePassiveLocation } from '@/hooks/use-passive-location';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useQuery, useMutation } from '@tanstack/react-query';

// Simple translation function 
function t(key: string): string {
  // Basic translations for driver location page
  const translations: Record<string, string> = {
    'driver.location_tracking_setup': 'Location Tracking Setup',
    'driver.tracking_configuration': 'Tracking Configuration',
    'driver.configure_how_location_tracking_works': 'Configure how location tracking works on your device',
    'driver.high_accuracy_mode': 'High Accuracy Mode',
    'driver.uses_more_battery': 'Uses more battery but provides better location data',
    'driver.battery_saving': 'Battery Saving Mode',
    'driver.reduces_tracking_frequency': 'Reduces tracking frequency when battery is low',
    'driver.update_interval': 'Update Interval',
    'common.seconds': 'seconds',
    'driver.suggested_interval': 'Shorter intervals provide more frequent updates but use more battery',
    'common.processing': 'Processing...',
    'driver.already_activated': 'Already Activated',
    'driver.activate_tracking': 'Activate Tracking',
    'driver.device_status': 'Device Status',
    'driver.battery_level': 'Battery Level',
    'driver.device_id': 'Device ID',
    'common.not_available': 'Not Available',
    'driver.tracking_status': 'Tracking Status',
    'driver.active': 'Active',
    'driver.inactive': 'Inactive',
    'common.error': 'Error',
    'driver.current_location': 'Current Location',
    'driver.no_location_yet': 'No location data yet',
    'driver.activate_to_see_location': 'Activate tracking to see your current location',
    'driver.get_current_location': 'Get Current Location',
    'driver.registered_devices': 'Registered Devices',
    'driver.last_active': 'Last active',
    'driver.browser': 'Browser',
    'common.unknown': 'Unknown',
    'driver.tracking_enabled': 'Tracking enabled',
    'common.yes': 'Yes',
    'common.no': 'No',
    'driver.deactivate_device': 'Deactivate Device',
    'driver.current_device': 'Current Device',
    'driver.no_registered_devices': 'No registered devices',
    'driver.activate_tracking_to_register': 'Activate tracking to register this device',
    'driver.location_tracking_activated': 'Location Tracking Activated',
    'driver.activation_email_sent': 'Activation email has been sent to your email address',
    'driver.location_activation_error': 'Failed to activate location tracking',
    'driver.device_deactivated': 'Device Deactivated',
    'driver.tracking_disabled': 'Location tracking has been disabled for this device',
    'driver.deactivation_error': 'Failed to deactivate device',
    'driver.no_location_data': 'No location data available',
    'driver.approximate_location_only': 'Only approximate location available',
    'driver.latitude': 'Latitude',
    'driver.longitude': 'Longitude',
    'driver.accuracy': 'Accuracy',
    'driver.confidence': 'Confidence level',
    'common.time': 'Time',
  };
  
  return translations[key] || key;
}

export default function DriverLocationConfigPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [highAccuracy, setHighAccuracy] = useState(false);
  const [batterySaving, setBatterySaving] = useState(true);
  const [trackingInterval, setTrackingInterval] = useState(60); // seconds
  
  // Initialize the passive location hook
  const location = usePassiveLocation({
    highAccuracy,
    interval: trackingInterval * 1000,
    batterySaving
  });
  
  // Fetch active tracking devices
  const { 
    data: devices = { devices: [] },
    isLoading: isLoadingDevices,
    refetch: refetchDevices
  } = useQuery({
    queryKey: ['/api/driver/devices'],
    enabled: !!user
  });
  
  // Activate tracking mutation
  const activateTrackingMutation = useMutation({
    mutationFn: async () => {
      await location.startTracking();
      return true;
    },
    onSuccess: () => {
      toast({
        title: t('driver.location_tracking_activated'),
        description: t('driver.activation_email_sent'),
      });
      refetchDevices();
    },
    onError: (error) => {
      console.error('Error activating tracking:', error);
      toast({
        title: t('common.error'),
        description: t('driver.location_activation_error'),
        variant: 'destructive',
      });
    }
  });
  
  // Deactivate device mutation
  const deactivateDeviceMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      return apiRequest('POST', '/api/driver/deactivate-device', { deviceId });
    },
    onSuccess: () => {
      toast({
        title: t('driver.device_deactivated'),
        description: t('driver.tracking_disabled'),
      });
      refetchDevices();
    },
    onError: (error) => {
      console.error('Error deactivating device:', error);
      toast({
        title: t('common.error'),
        description: t('driver.deactivation_error'),
        variant: 'destructive',
      });
    }
  });
  
  // Stop tracking on component unmount
  useEffect(() => {
    return () => {
      if (location.tracking) {
        location.stopTracking();
      }
    };
  }, [location]);
  
  // Format location data for display
  const formatLocationData = () => {
    if (!location.locationData) return t('driver.no_location_data');
    
    const { coords, accuracy, timestamp } = location.locationData;
    
    if (!coords) return t('driver.approximate_location_only');
    
    return (
      <div className="space-y-1 text-sm">
        <div>
          <span className="font-medium">{t('driver.latitude')}:</span> {coords.latitude.toFixed(6)}
        </div>
        <div>
          <span className="font-medium">{t('driver.longitude')}:</span> {coords.longitude.toFixed(6)}
        </div>
        <div>
          <span className="font-medium">{t('driver.accuracy')}:</span> {coords.accuracy.toFixed(0)}m
        </div>
        <div>
          <span className="font-medium">{t('driver.confidence')}:</span> {accuracy}
        </div>
        <div>
          <span className="font-medium">{t('common.time')}:</span> {new Date(timestamp).toLocaleTimeString()}
        </div>
      </div>
    );
  };
  
  // Check if this device is already active
  const isCurrentDeviceActive = () => {
    if (!devices || !Array.isArray(devices.devices) || !location.deviceId) return false;
    
    return devices.devices.some(device => 
      device.deviceId === location.deviceId && 
      device.isLocationTrackingEnabled
    );
  };
  
  return (
    <div className="container py-6 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">{t('driver.location_tracking_setup')}</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {t('driver.tracking_configuration')}
            </CardTitle>
            <CardDescription>
              {t('driver.configure_how_location_tracking_works')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between space-x-4">
              <Label htmlFor="high-accuracy" className="flex flex-col space-y-1">
                <span>{t('driver.high_accuracy_mode')}</span>
                <span className="font-normal text-sm text-muted-foreground">
                  {t('driver.uses_more_battery')}
                </span>
              </Label>
              <Switch
                id="high-accuracy"
                checked={highAccuracy}
                onCheckedChange={setHighAccuracy}
              />
            </div>
            
            <div className="flex items-center justify-between space-x-4">
              <Label htmlFor="battery-saving" className="flex flex-col space-y-1">
                <span>{t('driver.battery_saving')}</span>
                <span className="font-normal text-sm text-muted-foreground">
                  {t('driver.reduces_tracking_frequency')}
                </span>
              </Label>
              <Switch
                id="battery-saving"
                checked={batterySaving}
                onCheckedChange={setBatterySaving}
              />
            </div>
            
            <div className="pt-4 space-y-2">
              <Label>
                {t('driver.update_interval')}: {trackingInterval} {t('common.seconds')}
              </Label>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setTrackingInterval(Math.max(10, trackingInterval - 10))}
                >
                  -10s
                </Button>
                <div className="h-2 flex-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary" 
                    style={{ width: `${Math.min(100, (trackingInterval / 300) * 100)}%` }}
                  />
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setTrackingInterval(Math.min(300, trackingInterval + 10))}
                >
                  +10s
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{t('driver.suggested_interval')}</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              onClick={() => activateTrackingMutation.mutate()}
              disabled={activateTrackingMutation.isPending || isCurrentDeviceActive()}
            >
              {activateTrackingMutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t('common.processing')}</>
              ) : isCurrentDeviceActive() ? (
                <><Shield className="mr-2 h-4 w-4" /> {t('driver.already_activated')}</>
              ) : (
                <><Zap className="mr-2 h-4 w-4" /> {t('driver.activate_tracking')}</>
              )}
            </Button>
          </CardFooter>
        </Card>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Battery className="h-5 w-5" />
                {t('driver.device_status')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('driver.battery_level')}</Label>
                <div className="flex items-center gap-2">
                  <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${location.batteryLevel && location.batteryLevel < 0.2 ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${location.batteryLevel ? location.batteryLevel * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">
                    {location.batteryLevel ? Math.round(location.batteryLevel * 100) : '--'}%
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>{t('driver.device_id')}</Label>
                <p className="text-sm font-mono border p-2 rounded bg-muted overflow-x-auto">
                  {location.deviceId || t('common.not_available')}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>{t('driver.tracking_status')}</Label>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${location.tracking ? 'bg-green-500' : 'bg-amber-500'}`} />
                  <span>{location.tracking ? t('driver.active') : t('driver.inactive')}</span>
                </div>
              </div>
              
              {location.error && (
                <div className="rounded border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-900/20">
                  <h4 className="font-medium text-red-800 dark:text-red-500">{t('common.error')}</h4>
                  <p className="text-sm text-red-700 dark:text-red-400">{location.error}</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5" />
                {t('driver.current_location')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {location.locationData ? (
                formatLocationData()
              ) : (
                <p className="text-muted-foreground">{t('driver.no_location_yet')}</p>
              )}
              
              {!location.tracking && (
                <p className="text-sm text-muted-foreground mt-2">
                  {t('driver.activate_to_see_location')}
                </p>
              )}
              
              <div className="mt-4">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={location.tracking ? location.getHighAccuracyLocation : location.getApproximateLocation}
                  disabled={!location.tracking}
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  {t('driver.get_current_location')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">{t('driver.registered_devices')}</h2>
        
        {isLoadingDevices ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : devices?.devices?.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {devices.devices.map((device: {
              id: number;
              deviceId: string;
              deviceName: string | null;
              deviceType: string | null;
              osName: string | null;
              browserName: string | null;
              isLocationTrackingEnabled: boolean;
              lastActiveAt: string | null;
            }) => (
              <Card key={device.id} className={!device.isLocationTrackingEnabled ? 'opacity-70' : ''}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{device.deviceName}</CardTitle>
                  <CardDescription>{device.deviceType} • {device.osName}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm pb-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('driver.last_active')}:</span>
                    <span>{new Date(device.lastActiveAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">{t('driver.browser')}:</span>
                    <span>{device.browserName || t('common.unknown')}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-muted-foreground">{t('driver.tracking_enabled')}:</span>
                    <div className={`px-2 py-0.5 rounded-full text-xs ${
                      device.isLocationTrackingEnabled 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {device.isLocationTrackingEnabled ? t('common.yes') : t('common.no')}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  {device.isLocationTrackingEnabled && device.deviceId !== location.deviceId && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => deactivateDeviceMutation.mutate(device.deviceId)}
                      disabled={deactivateDeviceMutation.isPending}
                    >
                      {deactivateDeviceMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        t('driver.deactivate_device')
                      )}
                    </Button>
                  )}
                  {device.deviceId === location.deviceId && (
                    <p className="text-xs text-muted-foreground text-center w-full">
                      {t('driver.current_device')}
                    </p>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                {t('driver.no_registered_devices')}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {t('driver.activate_tracking_to_register')}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}