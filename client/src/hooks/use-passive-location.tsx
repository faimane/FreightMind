import { useState, useEffect, useCallback, useRef } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useWebSocket } from '@/hooks/use-websocket';

interface LocationOptions {
  highAccuracy?: boolean;
  interval?: number;
  maxCacheAge?: number;
  timeout?: number;
  batterySaving?: boolean;
}

// Device network info
interface NetworkInfo {
  type: string;
  strength?: number;
  connected: boolean;
}

// Motion data from device
interface MotionData {
  isMoving: boolean;
  lastMotionTimestamp: number;
  speed?: number;
}

// Location data with extended device context
export interface LocationData {
  // Primary location (may be approximate)
  coords?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  // Device context signals
  networkInfo?: NetworkInfo;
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
  motionData?: MotionData;
  timestamp: number;
  accuracy: 'high' | 'medium' | 'low';
}

export function usePassiveLocation(options: LocationOptions = {}) {
  const {
    highAccuracy = false,
    interval = 60000, // 1 minute by default
    maxCacheAge = 30000, // 30 seconds max cache age
    timeout = 15000, // 15 seconds timeout
    batterySaving = true,
  } = options;

  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [deviceInfo, setDeviceInfo] = useState<Record<string, any>>({});
  const websocket = useWebSocket();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const locationWatchId = useRef<number | null>(null);

  // Get device network information
  const getNetworkInfo = useCallback((): NetworkInfo => {
    try {
      const connection = (navigator as any).connection || 
                        (navigator as any).mozConnection || 
                        (navigator as any).webkitConnection;
      
      if (connection) {
        return {
          type: connection.effectiveType || connection.type || 'unknown',
          strength: connection.downlinkMax || null,
          connected: navigator.onLine
        };
      }
      
      return {
        type: 'unknown',
        connected: navigator.onLine
      };
    } catch (err) {
      console.error('Error getting network info:', err);
      return {
        type: 'unknown',
        connected: navigator.onLine
      };
    }
  }, []);

  // Generate unique device ID if not already stored
  const generateDeviceId = useCallback(() => {
    const storedId = localStorage.getItem('FreightMind_deviceId');
    if (storedId) {
      setDeviceId(storedId);
      return storedId;
    }

    const newId = 'FM-' + Math.random().toString(36).substring(2, 11) + 
                 '-' + Date.now().toString(36);
    localStorage.setItem('FreightMind_deviceId', newId);
    setDeviceId(newId);
    return newId;
  }, []);

  // Generate a motion data object based on recent device movement
  const getMotionData = useCallback((): MotionData | undefined => {
    const lastMovement = localStorage.getItem('FM_lastMovement');
    if (lastMovement) {
      try {
        const parsedData = JSON.parse(lastMovement);
        return {
          isMoving: Date.now() - parsedData.timestamp < 60000, // Consider moving if movement detected in last minute
          lastMotionTimestamp: parsedData.timestamp,
          speed: parsedData.speed || undefined
        };
      } catch (e) {
        // Ignore parse errors
      }
    }
    
    return undefined;
  }, []);

  // Send location update to server
  const sendLocationUpdate = useCallback(async (data: LocationData) => {
    if (!tracking || !deviceId) return;
    
    try {
      lastUpdateRef.current = Date.now();
      
      // If WebSocket is connected, send via WebSocket for real-time updates
      if (websocket.socket && websocket.socket.readyState === WebSocket.OPEN) {
        websocket.socket.send(JSON.stringify({
          type: 'location_update',
          data
        }));
      } else {
        // Fallback to REST API if WebSocket not available
        await apiRequest('POST', '/api/driver/location', {
          deviceId,
          locationData: data
        });
      }
      
      // Update local state with the latest data
      setLocationData(data);
    } catch (err) {
      console.error('Error sending location update:', err);
      // Cache failed updates locally to retry later
      const failedUpdates = JSON.parse(localStorage.getItem('FM_failedLocationUpdates') || '[]');
      failedUpdates.push({
        deviceId,
        locationData: data,
        timestamp: Date.now()
      });
      
      // Limit cache to 20 entries to prevent excessive storage usage
      if (failedUpdates.length > 20) {
        failedUpdates.shift();
      }
      
      localStorage.setItem('FM_failedLocationUpdates', JSON.stringify(failedUpdates));
    }
  }, [tracking, deviceId, websocket]);

  // Get high-accuracy GPS location
  const getHighAccuracyLocation = useCallback(() => {
    if (!tracking) return;
    
    if (navigator.geolocation) {
      const geolocationOptions = {
        enableHighAccuracy: true,
        timeout,
        maximumAge: maxCacheAge
      };
      
      navigator.geolocation.getCurrentPosition(
        position => {
          const data: LocationData = {
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            networkInfo: getNetworkInfo(),
            motionData: getMotionData(),
            timestamp: position.timestamp,
            accuracy: 'high'
          };
          
          sendLocationUpdate(data);
        },
        err => {
          console.warn('Error getting high accuracy location:', err);
          // Fall back to low accuracy if high accuracy fails
          getApproximateLocation();
        },
        geolocationOptions
      );
    } else {
      setError('Geolocation is not supported by this browser');
      getApproximateLocation();
    }
  }, [tracking, timeout, maxCacheAge, getNetworkInfo, getMotionData, sendLocationUpdate]);

  // Get location through device metadata for lower power consumption
  const getApproximateLocation = useCallback(() => {
    if (!tracking) return;
    
    // Create location data from network/device context
    const contextData: LocationData = {
      networkInfo: getNetworkInfo(),
      motionData: getMotionData(),
      timestamp: Date.now(),
      accuracy: 'low'
    };
    
    // Add any available network info for possible triangulation on server
    // In a real implementation, you would collect cell tower or wifi info here

    sendLocationUpdate(contextData);
  }, [tracking, getNetworkInfo, getMotionData, sendLocationUpdate]);

  // Schedule periodic location updates
  const scheduleNextUpdate = useCallback(() => {
    if (!tracking) return;
    
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Adjust interval based on battery level when battery saving mode is enabled
    let adjustedInterval = interval;
    if (batterySaving && batteryLevel !== null) {
      if (batteryLevel <= 0.2) {
        // Battery level below 20%, reduce frequency significantly
        adjustedInterval = interval * 5;
      } else if (batteryLevel <= 0.5) {
        // Battery level below 50%, reduce frequency moderately
        adjustedInterval = interval * 2;
      }
    }
    
    timerRef.current = setTimeout(() => {
      // Use high-accuracy GPS if requested and battery is not critically low
      const shouldUseHighAccuracy = highAccuracy && (!batterySaving || batteryLevel === null || batteryLevel > 0.1);
      
      if (shouldUseHighAccuracy) {
        getHighAccuracyLocation();
      } else {
        getApproximateLocation();
      }
      
      // Schedule next update
      scheduleNextUpdate();
    }, adjustedInterval);
  }, [tracking, interval, batterySaving, batteryLevel, highAccuracy, getHighAccuracyLocation, getApproximateLocation]);

  // Extract battery information if available
  const setupBatteryMonitoring = useCallback(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        // Update initial state
        setBatteryLevel(battery.level);
        
        // Listen for changes
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(battery.level);
        });
      });
    }
  }, []);

  // Setup motion detection
  const setupMotionDetection = useCallback(() => {
    const handleMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.acceleration;
      if (!acceleration) return;
      
      // Detect significant movement
      const magnitude = Math.sqrt(
        (acceleration.x || 0) ** 2 + 
        (acceleration.y || 0) ** 2 + 
        (acceleration.z || 0) ** 2
      );
      
      if (magnitude > 5) { // Threshold for significant movement
        localStorage.setItem('FM_lastMovement', JSON.stringify({
          timestamp: Date.now(),
          magnitude
        }));
      }
    };
    
    window.addEventListener('devicemotion', handleMotion);
    
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, []);

  // Collect detailed device information
  const collectDeviceInfo = useCallback(() => {
    const info: Record<string, any> = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      deviceMemory: (navigator as any).deviceMemory,
      hardwareConcurrency: navigator.hardwareConcurrency,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      pixelRatio: window.devicePixelRatio,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      connection: (navigator as any).connection ? {
        type: (navigator as any).connection.type,
        effectiveType: (navigator as any).connection.effectiveType,
        downlink: (navigator as any).connection.downlink,
        rtt: (navigator as any).connection.rtt
      } : undefined
    };
    
    setDeviceInfo(info);
    return info;
  }, []);

  // Activate location tracking on server (with device verification)
  const activateLocationTracking = useCallback(async () => {
    if (!deviceId) return;
    
    try {
      const deviceData = collectDeviceInfo();
      
      const activation = await apiRequest('POST', '/api/driver/activate-tracking', {
        deviceId,
        deviceName: deviceData.platform || 'Unknown Device',
        deviceType: (/mobile|tablet|android|iphone|ipad/i.test(deviceData.userAgent)) ? 'mobile' : 'desktop',
        browserName: detectBrowser(deviceData.userAgent),
        osName: detectOS(deviceData.userAgent)
      });
      
      toast({
        title: "Location Tracking Activated",
        description: "You will receive an activation email shortly.",
      });
      
      return activation;
    } catch (err) {
      console.error('Error activating location tracking:', err);
      setError('Failed to activate location tracking');
      return false;
    }
  }, [deviceId, collectDeviceInfo, toast]);

  // Start tracking location
  const startTracking = useCallback(async () => {
    if (tracking) return;
    
    try {
      const myDeviceId = deviceId || generateDeviceId();
      
      // Request permission for location tracking
      if (navigator.permissions) {
        const permissionStatus = await navigator.permissions.query({ name: 'geolocation' as any });
        
        if (permissionStatus.state === 'denied') {
          setError('Location permission denied. Please enable location services for this site.');
          return false;
        }
        
        if (permissionStatus.state === 'prompt') {
          // Force a permission prompt
          navigator.geolocation.getCurrentPosition(() => {}, () => {});
        }
      }
      
      // Activate tracking on server
      await activateLocationTracking();
      
      // Start continuous background tracking if supported
      if (navigator.geolocation && highAccuracy) {
        const watchId = navigator.geolocation.watchPosition(
          position => {
            // Convert GeolocationPosition to our LocationData format
            const data: LocationData = {
              coords: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy
              },
              networkInfo: getNetworkInfo(),
              motionData: getMotionData(),
              timestamp: position.timestamp,
              accuracy: 'high'
            };
            
            sendLocationUpdate(data);
          },
          error => {
            console.warn('Watch position error:', error);
          },
          {
            enableHighAccuracy: true,
            timeout,
            maximumAge: maxCacheAge
          }
        );
        
        locationWatchId.current = watchId;
      }
      
      // Send initial location update
      getHighAccuracyLocation();
      
      // Schedule periodic updates
      scheduleNextUpdate();
      
      setTracking(true);
      return true;
    } catch (err) {
      console.error('Error starting tracking:', err);
      setError('Failed to start location tracking');
      return false;
    }
  }, [
    tracking, deviceId, generateDeviceId, highAccuracy, timeout, maxCacheAge,
    activateLocationTracking, getHighAccuracyLocation, scheduleNextUpdate,
    getNetworkInfo, getMotionData, sendLocationUpdate
  ]);

  // Stop tracking location
  const stopTracking = useCallback(() => {
    if (!tracking) return;
    
    // Clear scheduled update
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    
    // Clear location watch
    if (locationWatchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(locationWatchId.current);
      locationWatchId.current = null;
    }
    
    setTracking(false);
  }, [tracking]);

  // Setup tracking on mount
  useEffect(() => {
    generateDeviceId();
    setupBatteryMonitoring();
    const cleanupMotion = setupMotionDetection();
    collectDeviceInfo();
    
    // Retry sending failed updates
    const retryFailedUpdates = () => {
      const failedUpdates = JSON.parse(localStorage.getItem('FM_failedLocationUpdates') || '[]');
      if (failedUpdates.length === 0) return;
      
      // Process failed updates
      Promise.all(
        failedUpdates.map(async (update: any) => {
          try {
            await apiRequest('POST', '/api/driver/location', {
              deviceId: update.deviceId,
              locationData: update.locationData
            });
            return true; // Success
          } catch (err) {
            console.error('Failed to retry location update:', err);
            // If older than 1 day, consider it expired
            return Date.now() - update.timestamp > 86400000;
          }
        })
      ).then(results => {
        // Filter out successfully sent or expired updates
        const remainingUpdates = failedUpdates.filter((_: any, index: number) => !results[index]);
        localStorage.setItem('FM_failedLocationUpdates', JSON.stringify(remainingUpdates));
      });
    };
    
    // Retry on component mount and periodically
    retryFailedUpdates();
    const retryInterval = setInterval(retryFailedUpdates, 30 * 60 * 1000); // Every 30 minutes
    
    return () => {
      stopTracking();
      cleanupMotion();
      clearInterval(retryInterval);
    };
  }, [
    generateDeviceId, setupBatteryMonitoring, setupMotionDetection,
    collectDeviceInfo, stopTracking
  ]);

  // Return the location tracking hook API
  return {
    locationData,
    deviceId,
    tracking,
    batteryLevel,
    deviceInfo,
    error,
    startTracking,
    stopTracking,
    getHighAccuracyLocation,
    getApproximateLocation
  };
}

// Helper to detect browser name from user agent
function detectBrowser(userAgent: string): string {
  const browsers = [
    { name: 'Chrome', pattern: /chrome|chromium|crios/i },
    { name: 'Firefox', pattern: /firefox|fxios/i },
    { name: 'Safari', pattern: /safari/i },
    { name: 'Edge', pattern: /edg/i },
    { name: 'Opera', pattern: /opera|opr/i },
    { name: 'Samsung Browser', pattern: /samsungbrowser/i },
  ];
  
  for (const browser of browsers) {
    if (browser.pattern.test(userAgent)) {
      return browser.name;
    }
  }
  
  return 'Unknown';
}

// Helper to detect OS from user agent
function detectOS(userAgent: string): string {
  const operatingSystems = [
    { name: 'Android', pattern: /android/i },
    { name: 'iOS', pattern: /iphone|ipad|ipod/i },
    { name: 'macOS', pattern: /macintosh|mac os x/i },
    { name: 'Windows', pattern: /windows nt/i },
    { name: 'Linux', pattern: /linux/i },
  ];
  
  for (const os of operatingSystems) {
    if (os.pattern.test(userAgent)) {
      return os.name;
    }
  }
  
  return 'Unknown';
}