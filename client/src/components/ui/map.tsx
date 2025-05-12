"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleMapComponent } from '@/components/ui/google-map';
import { getShipmentRoute } from "@/lib/mapUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [selectedShipmentIndex, setSelectedShipmentIndex] = useState(0);
  const [mapView, setMapView] = useState("standard"); // "standard" or "satellite"
  
  if (shipments.length === 0) {
    return (
      <div className={`h-[400px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }

  // Use the selected shipment for the map
  const shipment = shipments[selectedShipmentIndex];
  const route = getShipmentRoute(shipment.origin, shipment.destination);

  // Use the GoogleMapComponent to display the map
  return (
    <Card className={className}>
      <CardContent className="p-0 overflow-hidden">
        <div className="p-4 pb-2">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Shipment Route</h3>
              <p className="text-sm text-muted-foreground">
                Tracking #{shipment.trackingNumber} • Status: {shipment.status}
              </p>
            </div>
            {shipments.length > 1 && (
              <div className="flex items-center space-x-2">
                <label className="text-sm text-muted-foreground">Shipment:</label>
                <select 
                  className="text-sm border rounded px-2 py-1"
                  value={selectedShipmentIndex}
                  onChange={(e) => setSelectedShipmentIndex(Number(e.target.value))}
                >
                  {shipments.map((s, index) => (
                    <option key={s.trackingNumber} value={index}>
                      {s.trackingNumber}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <Tabs value={mapView} onValueChange={setMapView} className="mt-2">
            <TabsList className="grid w-full max-w-[200px] grid-cols-2">
              <TabsTrigger value="standard">Standard</TabsTrigger>
              <TabsTrigger value="satellite">Satellite</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {/* Debug output */}
        <GoogleMapComponent 
          origin={route.origin} 
          destination={route.destination}
          waypoints={route.waypoints}
          height="350px"
          className="border-t"
          mapType={mapView === "satellite" ? "satellite" : "roadmap"}
        />
        
        <div className="p-3 border-t">
          <div className="flex justify-between">
            <div>
              <p className="text-xs text-gray-500">From:</p>
              <p className="text-sm font-medium">{shipment.origin}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">To:</p>
              <p className="text-sm font-medium">{shipment.destination}</p>
            </div>
          </div>
        </div>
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
  
  // Debug the route data
  console.log("SimplifiedShipmentMap route data:", route);
  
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
          waypoints={route.waypoints}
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
