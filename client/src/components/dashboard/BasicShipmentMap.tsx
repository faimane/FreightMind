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
        
        <div className="h-[200px] bg-blue-50 rounded-md border relative overflow-hidden">
          {/* Map-like background with gradient*/}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-100 to-blue-50"></div>
          
          {/* Map background with continents */}
          <div className="absolute inset-0">
            <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
              {/* Simplified continent shapes */}
              <path d="M 50,80 C 60,70 80,60 100,65 C 120,70 130,90 150,85 C 170,80 180,70 190,75 C 200,80 210,90 220,85 C 230,80 240,75 250,80 C 260,85 270,90 280,85 C 290,80 300,75 310,80 C 320,85 330,90 340,85" 
                fill="#d1d5db" stroke="#9ca3af" strokeWidth="0.5" />
              <path d="M 30,110 C 40,105 50,100 60,105 C 70,110 80,115 90,110 C 100,105 110,100 120,105 C 130,110 140,115 150,110 C 160,105 170,100 180,105 C 190,110 200,115 210,110 C 220,105 230,100 240,105 C 250,110 260,115 270,110 C 280,105 290,100 300,105 C 310,110 320,115 330,110 C 340,105 350,100 360,105" 
                fill="#d1d5db" stroke="#9ca3af" strokeWidth="0.5" />
            </svg>
          </div>
          
          {/* Grid lines to simulate a map grid */}
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-4">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="border border-blue-100/40"></div>
            ))}
          </div>
          
          {/* Curved path between origin and destination */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
              {/* Route path with major waypoints */}
              <path 
                d="M 100,100 C 140,80 160,110 180,95 C 200,80 220,115 250,100 C 270,90 280,105 300,100" 
                fill="none" 
                stroke="#3b82f6" 
                strokeWidth="3"
                strokeDasharray={activeShipment.status === 'in_transit' ? "10,5" : ""}
              />
              
              {/* Waypoint markers along the route */}
              <circle cx="180" cy="95" r="3" fill="white" stroke="#3b82f6" strokeWidth="1" />
              <circle cx="250" cy="100" r="3" fill="white" stroke="#3b82f6" strokeWidth="1" />
              
              {/* Arrow marker */}
              <polygon 
                points="300,100 290,95 295,100 290,105" 
                fill="#3b82f6" 
                transform="rotate(0 300 100)"
              />
              
              {/* Route progress indicator */}
              {activeShipment.status === 'in_transit' && (
                <>
                  {/* Progress circle - positioned about 60% along the route */}
                  <circle cx="230" cy="97" r="6" fill="#3b82f6" stroke="white" strokeWidth="2" />
                  
                  {/* Vehicle icon */}
                  <g transform="translate(230, 97) scale(0.04)">
                    <rect x="-30" y="-15" width="60" height="30" fill="#4f46e5" rx="5" />
                    <rect x="30" y="-10" width="30" height="25" fill="#4f46e5" rx="5" />
                    <circle cx="-10" cy="20" r="10" fill="#27272a" />
                    <circle cx="40" cy="20" r="10" fill="#27272a" />
                  </g>
                </>
              )}
              
              {/* Progress indication for delivered shipments */}
              {activeShipment.status === 'delivered' && (
                <circle cx="300" cy="100" r="6" fill="#10b981" stroke="white" strokeWidth="2" />
              )}
              
              {/* Warning indicator for delayed shipments */}
              {activeShipment.status === 'delayed' && (
                <>
                  {/* Position the delay about 40% along the route */}
                  <circle cx="180" cy="95" r="8" fill="#fbbf24" stroke="white" strokeWidth="2" />
                  <text x="180" y="99" fontSize="10" fontWeight="bold" fill="white" textAnchor="middle">!</text>
                  
                  {/* Truck with issue */}
                  <g transform="translate(180, 95) scale(0.035)">
                    <rect x="-40" y="-35" width="60" height="30" fill="#f43f5e" rx="5" />
                    <rect x="20" y="-30" width="30" height="25" fill="#f43f5e" rx="5" />
                    <circle cx="-20" cy="-5" r="10" fill="#27272a" />
                    <circle cx="30" cy="-5" r="10" fill="#27272a" />
                  </g>
                  
                  {/* Dotted line to show remaining route */}
                  <path 
                    d="M 180,95 C 200,80 220,115 250,100 C 270,90 280,105 300,100" 
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth="2"
                    strokeDasharray="4,3"
                  />
                </>
              )}
            </svg>
          </div>
          
          {/* Origin marker */}
          <div className="absolute top-1/2 left-[20%] transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-10 h-10 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
              <span className="text-white font-bold">A</span>
            </div>
            <div className="mt-1 px-2 py-1 bg-white/80 rounded text-xs font-medium shadow text-center max-w-[100px] truncate" title={activeShipment.origin}>
              {activeShipment.origin}
            </div>
          </div>
          
          {/* Destination marker */}
          <div className="absolute top-1/2 right-[20%] transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-10 h-10 bg-green-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
              <span className="text-white font-bold">B</span>
            </div>
            <div className="mt-1 px-2 py-1 bg-white/80 rounded text-xs font-medium shadow text-center max-w-[100px] truncate" title={activeShipment.destination}>
              {activeShipment.destination}
            </div>
          </div>
          
          {/* Route information */}
          <div className="absolute bottom-2 left-0 right-0 px-2">
            <div className="flex justify-between items-center gap-2">
              {/* Distance */}
              <div className="bg-white/90 px-2 py-1 rounded text-xs font-medium shadow-sm border border-gray-200">
                <div className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
                  </svg>
                  <span>1,254 miles</span>
                </div>
              </div>
              
              {/* Status */}
              <div className={`px-3 py-1 rounded-full text-xs font-medium shadow 
                ${activeShipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800' : 
                  activeShipment.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                  activeShipment.status === 'delayed' ? 'bg-amber-100 text-amber-800' : 
                  'bg-gray-100 text-gray-800'}`}>
                {activeShipment.status === 'in_transit' && '🚚 In Transit'}
                {activeShipment.status === 'delivered' && '✅ Delivered'}
                {activeShipment.status === 'delayed' && '⚠️ Delayed'}
                {!['in_transit', 'delivered', 'delayed'].includes(activeShipment.status) && activeShipment.status}
              </div>
              
              {/* Time */}
              <div className="bg-white/90 px-2 py-1 rounded text-xs font-medium shadow-sm border border-gray-200">
                <div className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>
                    {activeShipment.status === 'delivered' ? 'Arrived' : 
                     activeShipment.status === 'delayed' ? '2 days delayed' : 
                     '2 days remaining'}
                  </span>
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