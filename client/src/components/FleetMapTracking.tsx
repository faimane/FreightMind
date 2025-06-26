import React from 'react';
import TrackingDisabledNotice from './TrackingDisabledNotice';

interface VehicleLocation {
  id: number;
  vehicleId: string;
  licensePlate: string;
  status: 'active' | 'maintenance' | 'idle' | 'offline';
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  lastUpdate: string;
  driverName?: string;
  currentRoute?: string;
  nextDestination?: string;
  fuelLevel?: number;
  engineStatus: 'running' | 'idle' | 'off';
}

interface TrackingRoute {
  id: number;
  vehicleId: string;
  startLocation: { lat: number; lng: number };
  endLocation: { lat: number; lng: number };
  waypoints: Array<{ lat: number; lng: number }>;
  estimatedDuration: number;
  distance: number;
}

export function FleetMapTracking() {
  // Return tracking disabled notice instead of full tracking interface
  return (
    <div className="space-y-6">
      <TrackingDisabledNotice 
        title="Fleet Tracking Temporarily Unavailable"
        description="Real-time GPS tracking and map features are undergoing maintenance. Vehicle management and fleet analytics remain fully operational."
      />
    </div>
  );
}

export default FleetMapTracking;