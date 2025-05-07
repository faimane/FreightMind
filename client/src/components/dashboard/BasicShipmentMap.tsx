import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Simple map component using SVG instead of Google Maps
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
  showAllShipments?: boolean;
}

export default function BasicShipmentMap({ shipments, className = "", showAllShipments = false }: BasicShipmentMapProps) {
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
  
  // Simple function to get a pseudo-random position for origins/destinations
  // This is just to spread things out on the map
  const getPositionForCity = (cityName: string, index: number, isOrigin: boolean) => {
    // Use string hash to generate a consistent position for each city
    const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Adjust based on whether it's an origin or destination
    const baseX = isOrigin ? 70 + (hash % 40) : 290 + (hash % 40);
    const baseY = 40 + (hash % 120);
    
    return { x: baseX, y: baseY };
  };
  
  // Show the multi-shipment map
  return (
    <Card className={className}>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Shipment Routes Map</h3>
          <Badge variant="outline" className="text-xs">
            {shipments.length} Active Shipments
          </Badge>
        </div>
        
        <div className="h-[300px] bg-blue-50 rounded-md border relative overflow-hidden">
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
          <div className="absolute inset-0 grid grid-cols-8 grid-rows-6">
            {Array.from({ length: 48 }).map((_, i) => (
              <div key={i} className="border border-blue-100/40"></div>
            ))}
          </div>
          
          {/* All shipment routes */}
          <div className="absolute inset-0">
            <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
              {/* Map all shipments */}
              {shipments.map((shipment, index) => {
                // Get positions for origin and destination
                const origin = getPositionForCity(shipment.origin, index, true);
                const destination = getPositionForCity(shipment.destination, index, false);
                
                // Calculate control points for the curved path
                const ctrl1X = origin.x + (destination.x - origin.x) * 0.3;
                const ctrl1Y = origin.y - 25;
                const ctrl2X = origin.x + (destination.x - origin.x) * 0.7;
                const ctrl2Y = destination.y - 25;
                
                // Calculate midpoint for vehicle or warning icon
                const midX = origin.x + (destination.x - origin.x) * 0.6;
                const midY = origin.y + (destination.y - origin.y) * 0.5 - 10;
                
                // Set colors based on status
                const routeColor = 
                  shipment.status === 'in_transit' ? '#3b82f6' : 
                  shipment.status === 'delivered' ? '#10b981' : 
                  shipment.status === 'delayed' ? '#f59e0b' : 
                  '#9ca3af';
                
                return (
                  <g key={shipment.id}>
                    {/* Route path */}
                    <path 
                      d={`M ${origin.x},${origin.y} C ${ctrl1X},${ctrl1Y} ${ctrl2X},${ctrl2Y} ${destination.x},${destination.y}`}
                      fill="none" 
                      stroke={routeColor}
                      strokeWidth="2"
                      strokeDasharray={shipment.status === 'in_transit' ? "8,4" : ""}
                    />
                    
                    {/* Origin marker */}
                    <circle cx={origin.x} cy={origin.y} r="5" fill="#3b82f6" stroke="white" strokeWidth="1.5" />
                    
                    {/* Destination marker */}
                    <circle cx={destination.x} cy={destination.y} r="5" fill="#10b981" stroke="white" strokeWidth="1.5" />
                    
                    {/* Status indicators */}
                    {shipment.status === 'in_transit' && (
                      <g transform={`translate(${midX}, ${midY}) scale(0.03)`}>
                        <rect x="-30" y="-15" width="60" height="30" fill="#4f46e5" rx="5" />
                        <rect x="30" y="-10" width="30" height="25" fill="#4f46e5" rx="5" />
                        <circle cx="-10" cy="20" r="10" fill="#27272a" />
                        <circle cx="40" cy="20" r="10" fill="#27272a" />
                      </g>
                    )}
                    
                    {shipment.status === 'delayed' && (
                      <>
                        <circle cx={midX} cy={midY} r="6" fill="#fbbf24" stroke="white" strokeWidth="1.5" />
                        <text x={midX} y={midY + 3} fontSize="8" fontWeight="bold" fill="white" textAnchor="middle">!</text>
                      </>
                    )}
                    
                    {/* Small labels for origin/destination */}
                    <text x={origin.x} y={origin.y - 8} fontSize="6" fill="#1e3a8a" textAnchor="middle">{shipment.origin.split(',')[0]}</text>
                    <text x={destination.x} y={destination.y - 8} fontSize="6" fill="#065f46" textAnchor="middle">{shipment.destination.split(',')[0]}</text>
                    
                    {/* Distance and time info */}
                    <text x={(origin.x + destination.x) / 2} y={(origin.y + destination.y) / 2 + 15} fontSize="5" fill="#1f2937" textAnchor="middle">
                      {Math.floor(100 + Math.random() * 900)} miles
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          
          {/* Legend */}
          <div className="absolute bottom-2 left-0 right-0 px-2">
            <div className="bg-white/80 rounded p-1 shadow-sm text-xs flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span>Origin</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span>Destination</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <div className="h-1 w-6 bg-blue-500"></div>
                  <span>In Transit</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-1 w-6 bg-amber-500"></div>
                  <span>Delayed</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-1 w-6 bg-green-500"></div>
                  <span>Delivered</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Hover instructions */}
          <div className="absolute top-2 right-2">
            <div className="bg-white/70 px-2 py-1 rounded text-xs text-gray-600">
              {shipments.length} shipments shown
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}