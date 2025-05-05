"use client";

import React, { useState, useCallback } from 'react';
import { Card } from "@/components/ui/card";
import { GoogleMapComponent } from '@/components/ui/google-map';
import { getShipmentRoute } from "@/lib/mapUtils";

interface ShipmentForMap {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
}

interface ShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
}

export function ShipmentMap({ shipments, className = "" }: ShipmentMapProps) {
  if (shipments.length === 0) {
    return (
      <div className={`h-[400px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }

  // Use the first shipment for the map
  const shipment = shipments[0];
  const route = getShipmentRoute(shipment.origin, shipment.destination);

  return (
    <div className={`${className}`}>
      <GoogleMapComponent
        origin={route.origin}
        destination={route.destination}
        height="400px"
        className="rounded-md overflow-hidden"
      />
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex flex-col bg-muted/30 p-3 rounded-md">
          <span className="text-xs text-muted-foreground">Origin</span>
          <span className="font-medium">{shipment.origin}</span>
        </div>
        <div className="flex flex-col bg-muted/30 p-3 rounded-md">
          <span className="text-xs text-muted-foreground">Destination</span>
          <span className="font-medium">{shipment.destination}</span>
        </div>
      </div>
    </div>
  );
}

// Simplified map for use in dashboard
interface SimplifiedShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
}

export function SimplifiedShipmentMap({ shipments, className = "" }: SimplifiedShipmentMapProps) {
  if (shipments.length === 0) {
    return (
      <div className={`h-[230px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }

  // Use the first shipment for the map
  const shipment = shipments[0];
  const route = getShipmentRoute(shipment.origin, shipment.destination);

  return (
    <div className={`${className}`}>
      <GoogleMapComponent
        origin={route.origin}
        destination={route.destination}
        height="230px"
        className="rounded-md overflow-hidden"
      />
      <div className="mt-2 text-xs text-center text-muted-foreground">
        <span className="font-medium">{shipment.trackingNumber}</span>: {shipment.origin} → {shipment.destination}
      </div>
    </div>
  );
}
