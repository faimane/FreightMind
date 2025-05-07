import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getShipmentRoute } from "@/lib/mapUtils";
import { Loader } from 'lucide-react';

// Simple map component using images instead of Google Maps
interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
}

interface BasicShipmentMapProps {
  shipments: Shipment[];
  className?: string;
}

export default function BasicShipmentMap({ shipments, className = "" }: BasicShipmentMapProps) {
  // If no shipments, show empty state
  if (shipments.length === 0) {
    return (
      <div className={`h-[230px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display
        </div>
      </div>
    );
  }
  
  // Get active shipment for display
  const activeShipment = shipments.find(s => s.status === 'in_transit') || shipments[0];
  
  // Show the simplified map representation
  return (
    <Card className={className}>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Shipment Route</h3>
          <Badge variant="outline" className="text-xs">
            {activeShipment.status}
          </Badge>
        </div>
        
        <div className="h-[200px] bg-gray-50 rounded-md border flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[250px]">
            {/* Simple map representation */}
            <div className="h-[100px] bg-blue-50 rounded-lg border border-gray-200 flex items-center justify-between px-6">
              {/* Origin */}
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs mb-1">A</div>
                <div className="text-xs text-gray-700 text-center max-w-[80px] truncate" title={activeShipment.origin}>
                  {activeShipment.origin}
                </div>
              </div>
              
              {/* Connection line */}
              <div className="h-[2px] bg-blue-400 flex-grow mx-2 relative">
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 whitespace-nowrap">
                  {activeShipment.status === 'in_transit' && '🚚 In Transit'}
                  {activeShipment.status === 'delivered' && '✓ Delivered'}
                  {activeShipment.status === 'delayed' && '⚠️ Delayed'}
                </div>
              </div>
              
              {/* Destination */}
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xs mb-1">B</div>
                <div className="text-xs text-gray-700 text-center max-w-[80px] truncate" title={activeShipment.destination}>
                  {activeShipment.destination}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="bg-blue-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">From: {activeShipment.origin}</span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div className="bg-green-500 rounded-full w-2 h-2"></div>
            <span className="font-medium">To: {activeShipment.destination}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}