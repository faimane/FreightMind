import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { apiRequest } from '../lib/queryClient';
import { isUnauthorizedError } from '../lib/authUtils';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

export default function LiveTracking() {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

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

  // Check geolocation permission on mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setPermissionStatus(result.state);
      }).catch(() => {
        setPermissionStatus('unknown');
      });
    }
  }, []);

  // GPS update mutation
  const updateLocationMutation = useMutation({
    mutationFn: (locationData: LocationData) => 
      apiRequest('/api/gps/update', {
        method: 'POST',
        body: JSON.stringify({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          accuracy: locationData.accuracy,
          speed: locationData.speed,
          heading: locationData.heading,
        }),
      }),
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
      console.error('Failed to update GPS location:', error);
    },
  });

  const startTracking = () => {
    if (!('geolocation' in navigator)) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    const successCallback = (position: GeolocationPosition) => {
      const locationData: LocationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        speed: position.coords.speed || undefined,
        heading: position.coords.heading || undefined,
        timestamp: position.timestamp
      };

      setCurrentLocation(locationData);
      updateLocationMutation.mutate(locationData);
    };

    const errorCallback = (error: GeolocationPositionError) => {
      let message = 'Failed to get location';
      switch (error.code) {
        case error.PERMISSION_DENIED:
          message = 'Location access denied by user';
          setPermissionStatus('denied');
          break;
        case error.POSITION_UNAVAILABLE:
          message = 'Location information is unavailable';
          break;
        case error.TIMEOUT:
          message = 'Location request timed out';
          break;
      }
      
      toast({
        title: "Location Error",
        description: message,
        variant: "destructive",
      });
      
      setIsTracking(false);
    };

    const id = navigator.geolocation.watchPosition(successCallback, errorCallback, options);
    setWatchId(id);
    setIsTracking(true);
    
    toast({
      title: "Tracking Started",
      description: "GPS tracking is now active. Your location will be updated every few seconds.",
      variant: "success",
    });
  };

  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
    
    toast({
      title: "Tracking Stopped",
      description: "GPS tracking has been disabled.",
      variant: "default",
    });
  };

  const requestPermission = async () => {
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });
      
      setPermissionStatus('granted');
      toast({
        title: "Permission Granted",
        description: "Location access has been granted. You can now start tracking.",
        variant: "success",
      });
    } catch (error) {
      setPermissionStatus('denied');
      toast({
        title: "Permission Denied",
        description: "Location access is required for GPS tracking to work.",
        variant: "destructive",
      });
    }
  };

  const formatCoordinate = (coord: number) => {
    return coord.toFixed(6);
  };

  const formatSpeed = (speed: number | undefined) => {
    if (!speed) return 'Unknown';
    return `${(speed * 3.6).toFixed(1)} km/h`; // Convert m/s to km/h
  };

  const formatAccuracy = (accuracy: number) => {
    return `±${accuracy.toFixed(0)}m`;
  };

  if (authLoading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Live GPS Tracking</h1>
          <p className="text-gray-600">
            Monitor your real-time location and share it with the dispatch team.
          </p>
        </div>

        {/* Tracking Status */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Tracking Status</span>
              <div className={`flex items-center space-x-2 ${isTracking ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-3 h-3 rounded-full ${isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                <span className="text-sm font-medium">
                  {isTracking ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {permissionStatus === 'denied' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <h3 className="font-medium text-red-800">Location Permission Required</h3>
                      <p className="text-sm text-red-600">
                        Please allow location access to enable GPS tracking.
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={requestPermission}
                    className="mt-3"
                    size="sm"
                  >
                    Request Permission
                  </Button>
                </div>
              )}

              {permissionStatus === 'granted' && (
                <div className="flex space-x-4">
                  {!isTracking ? (
                    <Button
                      onClick={startTracking}
                      className="flex items-center space-x-2"
                    >
                      <span>📍</span>
                      <span>Start Tracking</span>
                    </Button>
                  ) : (
                    <Button
                      onClick={stopTracking}
                      variant="danger"
                      className="flex items-center space-x-2"
                    >
                      <span>⏹️</span>
                      <span>Stop Tracking</span>
                    </Button>
                  )}
                </div>
              )}

              {permissionStatus === 'unknown' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">ℹ️</span>
                    <div>
                      <h3 className="font-medium text-yellow-800">Location Access Needed</h3>
                      <p className="text-sm text-yellow-600">
                        Click "Start Tracking" to request location permissions.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Current Location */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Current Location</CardTitle>
          </CardHeader>
          <CardContent>
            {currentLocation ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Coordinates</p>
                  <p className="text-lg font-mono">
                    {formatCoordinate(currentLocation.latitude)}, {formatCoordinate(currentLocation.longitude)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Accuracy</p>
                  <p className="text-lg">{formatAccuracy(currentLocation.accuracy)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Speed</p>
                  <p className="text-lg">{formatSpeed(currentLocation.speed)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Last Updated</p>
                  <p className="text-lg">
                    {new Date(currentLocation.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📍</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No location data</h3>
                <p className="text-gray-600">
                  Start tracking to see your current location information.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tracking Info */}
        <Card>
          <CardHeader>
            <CardTitle>How GPS Tracking Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔒</span>
                <div>
                  <h3 className="font-medium text-gray-900">Privacy & Security</h3>
                  <p className="text-sm text-gray-600">
                    Your location data is securely transmitted and used only for delivery tracking purposes.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <h3 className="font-medium text-gray-900">Real-time Updates</h3>
                  <p className="text-sm text-gray-600">
                    Location updates are sent automatically every few seconds while tracking is active.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔋</span>
                <div>
                  <h3 className="font-medium text-gray-900">Battery Usage</h3>
                  <p className="text-sm text-gray-600">
                    GPS tracking may impact battery life. Consider keeping your device plugged in during long trips.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <span className="text-2xl">📶</span>
                <div>
                  <h3 className="font-medium text-gray-900">Network Requirements</h3>
                  <p className="text-sm text-gray-600">
                    An active internet connection is required to send location updates to the server.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
