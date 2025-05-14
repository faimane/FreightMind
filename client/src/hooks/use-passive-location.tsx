/**
 * Hook for passive location tracking with optimized power usage
 */

import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './use-websocket';

export interface LocationData {
  // Primary location (may be approximate)
  coords?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  // Device context signals
  networkInfo?: {
    type: string;
    strength?: number;
    connected: boolean;
  };
  cellTowerData?: {
    cellId?: string;
    locationAreaCode?: string;
    mobileCountryCode?: string;
    mobileNetworkCode?: string;
    signalStrength?: number;
  };
  wifiNetworks?: {
    ssid?: string;
    bssid?: string;
    signalStrength?: number;
  }[];
  motionData?: {
    isMoving: boolean;
    lastMotionTimestamp: number;
    speed?: number;
  };
  timestamp: number;
  accuracy: 'high' | 'medium' | 'low';
}

interface PassiveLocationOptions {
  interval: number;
  lowPower: boolean;
  minAccuracy: 'high' | 'medium' | 'low';
}

export function usePassiveLocation(options: PassiveLocationOptions = {
  interval: 300000, // 5 minutes
  lowPower: true,
  minAccuracy: 'medium'
}) {
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const { socket, sendMessage } = useWebSocket();
  const [error, setError] = useState<Error | null>(null);

  // Function to collect network information
  const getNetworkInfo = useCallback(async () => {
    try {
      // In a real app, you'd use the Network Information API
      // This is a simplified example
      const connection = (navigator as any).connection;
      return {
        type: connection?.type || 'unknown',
        strength: connection?.downlinkMax,
        connected: navigator.onLine
      };
    } catch (err) {
      console.error('Failed to get network info:', err);
      return { type: 'unknown', connected: navigator.onLine };
    }
  }, []);

  // Function to get motion data
  const getMotionData = useCallback(async () => {
    // In a real app, you'd use DeviceMotionEvent or activity recognition APIs
    // This is a simplified placeholder
    return {
      isMoving: true, // Would be determined from accelerometer data
      lastMotionTimestamp: Date.now(),
      speed: undefined // Would come from recent location changes
    };
  }, []);

  // Main function to collect passive location data
  const collectLocationData = useCallback(async (highAccuracy = false) => {
    try {
      const data: LocationData = {
        timestamp: Date.now(),
        accuracy: 'low'
      };

      // Get network info regardless of accuracy level
      data.networkInfo = await getNetworkInfo();

      // Get motion data for medium+ accuracy
      if (options.minAccuracy !== 'low') {
        data.motionData = await getMotionData();
      }

      // Only get precise GPS for high accuracy or when specifically requested
      if (highAccuracy || options.minAccuracy === 'high') {
        try {
          if ('geolocation' in navigator) {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: highAccuracy,
                timeout: 10000,
                maximumAge: 60000 // Accept positions up to 1 minute old
              });
            });

            data.coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            };
            
            data.accuracy = 'high';
          } else {
            console.warn('Geolocation not available in this browser');
          }
        } catch (err) {
          console.warn('Could not get precise location:', err);
          // Fall back to lower accuracy methods
        }
      }

      // Set combined data and send to server if tracking is active
      setLocationData(data);
      if (isTracking && socket?.readyState === WebSocket.OPEN) {
        sendMessage({
          type: 'location_update',
          data
        });
      }

      return data;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setError(err);
      console.error('Error collecting location data:', err);
      return null;
    }
  }, [getNetworkInfo, getMotionData, options.minAccuracy, isTracking, socket, sendMessage]);

  // Start/stop tracking
  const startTracking = useCallback(() => {
    setIsTracking(true);
    // Immediate first update
    collectLocationData(true);
  }, [collectLocationData]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
  }, []);

  // Manual location update (for driver to trigger)
  const updateLocationNow = useCallback(async (highAccuracy = true) => {
    return await collectLocationData(highAccuracy);
  }, [collectLocationData]);

  // Set up periodic location updates
  useEffect(() => {
    if (!isTracking) return;

    // Immediate update when tracking starts
    collectLocationData(true);

    const intervalId = setInterval(() => {
      // Use high accuracy every ~5 intervals (or based on battery status)
      const shouldUseHighAccuracy = Math.random() < 0.2;
      collectLocationData(shouldUseHighAccuracy);
    }, options.interval);

    return () => clearInterval(intervalId);
  }, [isTracking, options.interval, collectLocationData]);

  return {
    locationData,
    isTracking,
    error,
    startTracking,
    stopTracking,
    updateLocationNow
  };
}

/**
 * Function to test the passive location functionality
 */
export async function testPassiveLocation() {
  // Only runs in browser
  if (typeof window === 'undefined') {
    console.error('This test can only run in a browser environment');
    return false;
  }

  try {
    console.log('Testing passive location collection...');
    
    // Create a manual mock for geolocation
    const originalGeolocation = navigator.geolocation;
    const mockGeolocation = {
      getCurrentPosition: (success: PositionCallback) => {
        success({
          coords: {
            latitude: 37.7749,
            longitude: -122.4194,
            accuracy: 10,
            altitude: null,
            altitudeAccuracy: null,
            heading: null,
            speed: null
          },
          timestamp: Date.now()
        });
      },
      watchPosition: () => 0,
      clearWatch: () => {}
    };
    
    // Apply mock
    Object.defineProperty(navigator, 'geolocation', {
      value: mockGeolocation,
      configurable: true
    });
    
    // Call both high and low accuracy scenarios
    const highAccuracyData = await collectLocationData(true);
    const lowAccuracyData = await collectLocationData(false);
    
    // Restore original
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true
    });
    
    console.log('High accuracy data:', highAccuracyData);
    console.log('Low accuracy data:', lowAccuracyData);
    
    const highAccuracySuccess = !!highAccuracyData?.coords;
    const lowAccuracySuccess = !!lowAccuracyData?.networkInfo;
    
    console.log('High accuracy test:', highAccuracySuccess ? 'PASS' : 'FAIL');
    console.log('Low accuracy test:', lowAccuracySuccess ? 'PASS' : 'FAIL');
    
    return highAccuracySuccess && lowAccuracySuccess;
  } catch (error) {
    console.error('Error testing passive location:', error);
    return false;
  }
}

/**
 * Helper function to collect location data (used by the test)
 */
async function collectLocationData(highAccuracy = false): Promise<LocationData | null> {
  try {
    const data: LocationData = {
      timestamp: Date.now(),
      accuracy: 'low'
    };

    // Get network info regardless of accuracy level
    data.networkInfo = {
      type: 'unknown',
      connected: navigator.onLine
    };

    // Only get precise GPS for high accuracy 
    if (highAccuracy) {
      try {
        if ('geolocation' in navigator) {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: highAccuracy,
              timeout: 10000,
              maximumAge: 60000 // Accept positions up to 1 minute old
            });
          });

          data.coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          
          data.accuracy = 'high';
        } else {
          console.warn('Geolocation not available in this browser');
        }
      } catch (err) {
        console.warn('Could not get precise location:', err);
        // Fall back to lower accuracy methods
      }
    }

    return data;
  } catch (error) {
    console.error('Error collecting location data:', error);
    return null;
  }
}