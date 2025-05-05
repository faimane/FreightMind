"use client";

import React, { useState, useCallback } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

  // Use the GoogleMapComponent to display the map
  return (
    <Card className={className}>
      <CardContent className="p-0 overflow-hidden">
        <div className="p-4 pb-2">
          <h3 className="text-lg font-medium">Shipment Route</h3>
          <p className="text-sm text-muted-foreground">
            Tracking #{shipment.trackingNumber} • Status: {shipment.status}
          </p>
        </div>
        <GoogleMapComponent 
          origin={route.origin} 
          destination={route.destination}
          height="350px"
          className="border-t"
        />
      </CardContent>
    </Card>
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

  // Use the GoogleMapComponent with simplified height for dashboard
  return (
    <Card className={className}>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Shipment Route</h3>
          <Badge variant="outline" className="text-xs">
            {shipment.status}
          </Badge>
        </div>
        <GoogleMapComponent 
          origin={route.origin} 
          destination={route.destination}
          height="180px"
          className="rounded-md border"
        />
        <div className="mt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="bg-blue-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">{shipment.origin}</span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div className="bg-green-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">{shipment.destination}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
