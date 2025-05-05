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
      <div className="bg-slate-100 p-6 rounded-lg" style={{ height: "400px" }}>
        <h3 className="text-lg font-medium mb-4">Shipment Route</h3>
        
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="mt-1 bg-blue-500 rounded-full w-4 h-4 flex-shrink-0"></div>
            <div>
              <p className="font-medium">Origin</p>
              <p className="text-sm text-gray-600">{shipment.origin}</p>
              {route.origin && (
                <p className="text-xs text-gray-500">
                  Lat: {route.origin.lat.toFixed(4)}, Lng: {route.origin.lng.toFixed(4)}
                </p>
              )}
            </div>
          </div>
          
          <div className="pl-7 py-2">
            <div className="border-l-2 border-dashed border-blue-400 h-6"></div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="mt-1 bg-green-500 rounded-full w-4 h-4 flex-shrink-0"></div>
            <div>
              <p className="font-medium">Destination</p>
              <p className="text-sm text-gray-600">{shipment.destination}</p>
              {route.destination && (
                <p className="text-xs text-gray-500">
                  Lat: {route.destination.lat.toFixed(4)}, Lng: {route.destination.lng.toFixed(4)}
                </p>
              )}
            </div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-md">
          <p className="text-sm font-medium">Shipping Status: {shipment.status}</p>
          <p className="text-xs text-gray-600">Tracking #: {shipment.trackingNumber}</p>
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
      <div className="bg-slate-100 p-4 rounded-lg" style={{ height: "230px" }}>
        <h3 className="text-sm font-medium mb-2">Shipment Route</h3>
        
        <div className="space-y-3">
          <div className="flex items-start space-x-2">
            <div className="mt-1 bg-blue-500 rounded-full w-3 h-3 flex-shrink-0"></div>
            <div>
              <p className="text-xs font-medium">From: <span className="font-normal">{shipment.origin}</span></p>
            </div>
          </div>
          
          <div className="pl-6 py-1">
            <div className="border-l-2 border-dashed border-blue-400 h-4"></div>
          </div>
          
          <div className="flex items-start space-x-2">
            <div className="mt-1 bg-green-500 rounded-full w-3 h-3 flex-shrink-0"></div>
            <div>
              <p className="text-xs font-medium">To: <span className="font-normal">{shipment.destination}</span></p>
            </div>
          </div>
        </div>
        
        <div className="mt-3 py-2 px-3 bg-blue-50 rounded-md">
          <p className="text-xs">
            <span className="font-medium">{shipment.trackingNumber}</span> • {shipment.status}
          </p>
        </div>
      </div>
    </div>
  );
}
