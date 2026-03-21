import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Truck, Phone, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getGeoErrorMessage, GEO_OPTIONS } from '@/lib/mobileDownload';

export default function DriverMobileApp() {
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    heading?: number;
    speed?: number;
  } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const { toast } = useToast();

  // Get user's current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Location Not Supported',
        description: 'Geolocation is not supported by this browser.',
        variant: 'destructive',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined
        };
        setCurrentLocation(location);
        sendLocationUpdate(location);
      },
      (error) => {
        console.error('Error getting location:', error);
        toast({
          title: 'Location Error',
          description: getGeoErrorMessage(error),
          variant: 'destructive',
        });
      },
      GEO_OPTIONS
    );
  };

  // Send location update to server
  const sendLocationUpdate = async (location: any) => {
    try {
      const response = await fetch('/api/driver/update-location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'sessionToken': 'demo-session-token' // Demo token for testing
        },
        body: JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          speed: location.speed,
          heading: location.heading,
          altitude: location.altitude || null,
          batteryLevel: null // Battery API not widely supported
        })
      });

      if (response.ok) {
        setLastUpdate(new Date());
        console.log('Location updated successfully');
      } else {
        const errorData = await response.json();
        console.error('Failed to update location:', errorData.message || 'Unknown error');
      }
    } catch (error) {
      console.error('Error sending location:', error);
    }
  };

  // Start continuous tracking
  const startTracking = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Location Not Supported',
        description: 'Geolocation is not supported by this browser.',
        variant: 'destructive',
      });
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined
        };
        setCurrentLocation(location);
        sendLocationUpdate(location);
      },
      (error) => {
        console.error('Error tracking location:', error);
        toast({
          title: 'Tracking Error',
          description: getGeoErrorMessage(error),
          variant: 'destructive',
        });
      },
      { ...GEO_OPTIONS, maximumAge: 30000 }
    );

    setWatchId(id);
    setIsTracking(true);
  };

  // Stop tracking
  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
  };

  // Simulate movement for demo (NYC area)
  const simulateMovement = () => {
    const nycLocations = [
      { lat: 40.7829, lng: -73.9654, name: "Upper East Side" },
      { lat: 40.7614, lng: -73.9776, name: "Times Square" },
      { lat: 40.7505, lng: -73.9934, name: "Chelsea" },
      { lat: 40.7282, lng: -74.0776, name: "Greenwich Village" },
      { lat: 40.7128, lng: -74.0060, name: "Financial District" }
    ];

    let currentIndex = 0;
    
    const simulateInterval = setInterval(async () => {
      if (currentIndex >= nycLocations.length) {
        clearInterval(simulateInterval);
        return;
      }

      const location = nycLocations[currentIndex];
      const simulatedLocation = {
        latitude: location.lat + (Math.random() - 0.5) * 0.001, // Small random variation
        longitude: location.lng + (Math.random() - 0.5) * 0.001,
        accuracy: Math.random() * 10 + 5,
        heading: Math.random() * 360,
        speed: Math.random() * 50 + 20
      };

      setCurrentLocation(simulatedLocation);
      await sendLocationUpdate(simulatedLocation);
      
      currentIndex++;
    }, 3000); // Update every 3 seconds

    setIsTracking(true);
    
    // Stop simulation after 30 seconds
    setTimeout(() => {
      clearInterval(simulateInterval);
      setIsTracking(false);
    }, 30000);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <GlassCard className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-neon-primary to-neon-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <Truck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Driver App</h1>
          <p className="text-gray-600 dark:text-gray-300">Location Tracking Interface</p>
        </GlassCard>

        {/* Status Card */}
        <GlassCard>
          <div className="flex items-center space-x-2 mb-6">
            <MapPin className="w-5 h-5 text-neon-primary" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Tracking Status</h2>
          </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                <Badge variant={isTracking ? 'active' : 'default'}>
                  {isTracking ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              
              {lastUpdate && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Update</span>
                  <span className="text-sm text-gray-900">
                    {lastUpdate.toLocaleTimeString()}
                  </span>
                </div>
              )}

              {currentLocation && (
                <div className="bg-gray-50 p-3 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Latitude</span>
                    <span className="text-xs font-mono">
                      {currentLocation.latitude.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Longitude</span>
                    <span className="text-xs font-mono">
                      {currentLocation.longitude.toFixed(6)}
                    </span>
                  </div>
                  {currentLocation.speed && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Speed</span>
                      <span className="text-xs text-gray-900">
                        {Math.round(currentLocation.speed)} mph
                      </span>
                    </div>
                  )}
                  {currentLocation.accuracy && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Accuracy</span>
                      <span className="text-xs text-gray-900">
                        ±{Math.round(currentLocation.accuracy)}m
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
        </GlassCard>

        {/* Controls */}
        <GlassCard>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Location Controls</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your location sharing and tracking
            </p>
          </div>
          <div className="space-y-4">
            <GradientButton 
              onClick={getCurrentLocation}
              variant="secondary"
              className="w-full"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Get Current Location
            </GradientButton>

            <div className="grid grid-cols-2 gap-3">
              <GradientButton 
                onClick={startTracking}
                disabled={isTracking}
                className="w-full"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Start Tracking
              </GradientButton>

              <GradientButton 
                onClick={stopTracking}
                disabled={!isTracking}
                variant="secondary"
                className="w-full"
              >
                Stop Tracking
              </GradientButton>
            </div>

            <div className="border-t pt-4">
              <GradientButton 
                onClick={simulateMovement}
                variant="secondary"
                className="w-full"
              >
                <Truck className="w-4 h-4 mr-2" />
                Demo: Simulate NYC Route
              </GradientButton>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                Simulates movement through NYC for testing
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Info Card */}
        <GlassCard>
          <div className="flex items-center space-x-3">
            <Phone className="w-5 h-5 text-neon-primary" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Mobile-Optimized Interface
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                This interface works on mobile devices for real driver tracking
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}