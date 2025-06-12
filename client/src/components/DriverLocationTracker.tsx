import React, { useEffect, useState, useCallback } from 'react';
import { ShipmentMap } from './ShipmentMap';

interface DriverLocation {
  id: number;
  driverId: number;
  shipmentId: number;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  accuracy?: number;
  timestamp: string;
  driverName?: string;
  vehicleInfo?: string;
}

interface DriverLocationTrackerProps {
  shipmentId: number;
  shipment: any;
  refreshInterval?: number;
}

export function DriverLocationTracker({ 
  shipmentId, 
  shipment, 
  refreshInterval = 30000 
}: DriverLocationTrackerProps) {
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDriverLocation = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/shipments/${shipmentId}/driver-location`, {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        // API returns array of locations, get the most recent one
        if (Array.isArray(data) && data.length > 0) {
          const latestLocation = data[0]; // First item is most recent due to DESC ordering
          setDriverLocation({
            id: latestLocation.id,
            driverId: latestLocation.userId,
            shipmentId: shipmentId,
            latitude: latestLocation.latitude,
            longitude: latestLocation.longitude,
            heading: latestLocation.heading,
            speed: latestLocation.speed,
            accuracy: latestLocation.accuracy,
            timestamp: latestLocation.timestamp,
            driverName: 'Driver', // Default name
            vehicleInfo: 'Vehicle Info'
          });
          setLastUpdate(new Date());
          setIsTracking(true);
        } else {
          setIsTracking(false);
        }
      } else if (response.status === 404) {
        setIsTracking(false);
        setDriverLocation(null);
      } else {
        throw new Error('Failed to fetch driver location');
      }
    } catch (err) {
      console.error('Error fetching driver location:', err);
      setError('Unable to fetch driver location');
      setIsTracking(false);
    }
  }, [shipmentId]);

  useEffect(() => {
    fetchDriverLocation();
    
    const interval = setInterval(fetchDriverLocation, refreshInterval);
    
    return () => clearInterval(interval);
  }, [fetchDriverLocation, refreshInterval]);

  const requestLocationShare = async () => {
    try {
      const response = await fetch(`/api/shipments/${shipmentId}/request-location`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        // Show success message or handle response
        await fetchDriverLocation();
      }
    } catch (err) {
      console.error('Error requesting location share:', err);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes === 1) return '1 minute ago';
    if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    return date.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Tracking Status */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
            }`}></div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {isTracking ? 'Live Tracking Active' : 'Tracking Unavailable'}
              </h3>
              {lastUpdate && (
                <p className="text-sm text-gray-600">
                  Last updated: {formatTimestamp(lastUpdate.toISOString())}
                </p>
              )}
            </div>
          </div>
          
          {!isTracking && (
            <button
              onClick={requestLocationShare}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              Request Location
            </button>
          )}
        </div>

        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
      </div>

      {/* Driver Info */}
      {driverLocation && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Driver Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Driver</p>
              <p className="font-medium">{driverLocation.driverName || 'Unknown Driver'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Vehicle</p>
              <p className="font-medium">{driverLocation.vehicleInfo || 'Not specified'}</p>
            </div>
            {driverLocation.speed !== undefined && (
              <div>
                <p className="text-sm text-gray-600">Current Speed</p>
                <p className="font-medium">{Math.round(driverLocation.speed)} mph</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Location Accuracy</p>
              <p className="font-medium">
                {driverLocation.accuracy ? `±${Math.round(driverLocation.accuracy)}m` : 'Unknown'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h4 className="font-semibold text-gray-900 mb-4">Route & Location</h4>
        <ShipmentMap
          shipment={shipment}
          driverLocation={driverLocation ? {
            lat: driverLocation.latitude,
            lng: driverLocation.longitude,
            heading: driverLocation.heading,
            speed: driverLocation.speed
          } : undefined}
          className="h-96"
        />
      </div>

      {/* Location History */}
      {isTracking && (
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h4 className="font-semibold text-gray-900 mb-4">Recent Updates</h4>
          <div className="space-y-2">
            {driverLocation && (
              <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Current Location</p>
                  <p className="text-xs text-gray-600">
                    {formatTimestamp(driverLocation.timestamp)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    {driverLocation.latitude.toFixed(6)}, {driverLocation.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}