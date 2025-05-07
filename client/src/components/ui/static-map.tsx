import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MapPin, Loader2, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getCoordinates, Coordinate } from '@/lib/mapUtils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface StaticMapProps {
  className?: string;
  title?: string;
}

interface Location {
  name: string;
  lat: number;
  lng: number;
  isOrigin: boolean;
  trackingNumber: string;
  status: string;
}

type ShipmentLocation = {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
};

// Map component that shows real shipment data from the database
export default function StaticMap({ className = "", title = "Shipment Map View" }: StaticMapProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  
  // Fetch shipments data
  const { data: shipmentsData, isLoading, error } = useQuery({
    queryKey: ['/api/shipments?limit=20'],
  });
  // Map constants for placing markers in the US map
  const mapWidth = 1000;
  const mapHeight = 600;

  // Transform latitude and longitude to SVG coordinates
  const transformCoordinates = (lat: number, lng: number): [number, number] => {
    // Maps latitude and longitude to SVG coordinates
    // This is a simplified approach - for real-world use, use a proper map projection
    const x = ((lng + 130) / 65) * mapWidth; // scale longitude [-130, -65] to [0, 1000]
    const y = ((50 - lat) / 30) * mapHeight;  // scale latitude [20, 50] to [600, 0]
    return [Math.max(50, Math.min(950, x)), Math.max(50, Math.min(550, y))];
  };

  // Process shipment data when it loads
  useEffect(() => {
    if (shipmentsData?.shipments) {
      const shipmentLocations: Location[] = [];
      
      shipmentsData.shipments.forEach((shipment: ShipmentLocation) => {
        try {
          // Get origin coordinates
          const originCoords = getCoordinates(shipment.origin);
          shipmentLocations.push({
            name: originCoords.name,
            lat: originCoords.lat,
            lng: originCoords.lng,
            isOrigin: true,
            trackingNumber: shipment.trackingNumber,
            status: shipment.status
          });
          
          // Get destination coordinates
          const destCoords = getCoordinates(shipment.destination);
          shipmentLocations.push({
            name: destCoords.name,
            lat: destCoords.lat,
            lng: destCoords.lng,
            isOrigin: false,
            trackingNumber: shipment.trackingNumber,
            status: shipment.status
          });
        } catch (error) {
          console.error(`Error processing shipment ${shipment.id}:`, error);
        }
      });
      
      setLocations(shipmentLocations);
    }
  }, [shipmentsData]);
  
  // Get unique shipment pairs for drawing routes
  const getShipmentRoutes = () => {
    const routes: { origin: Location; destination: Location }[] = [];
    const pairs = new Set<string>();
    
    // Group locations by tracking number
    const locationsByTracking: Record<string, Location[]> = {};
    locations.forEach(loc => {
      if (!locationsByTracking[loc.trackingNumber]) {
        locationsByTracking[loc.trackingNumber] = [];
      }
      locationsByTracking[loc.trackingNumber].push(loc);
    });
    
    // Create route pairs
    Object.values(locationsByTracking).forEach(locs => {
      const origins = locs.filter(l => l.isOrigin);
      const destinations = locs.filter(l => !l.isOrigin);
      
      origins.forEach(origin => {
        destinations.forEach(destination => {
          const pairKey = `${origin.name}-${destination.name}`;
          if (!pairs.has(pairKey)) {
            pairs.add(pairKey);
            routes.push({ origin, destination });
          }
        });
      });
    });
    
    return routes;
  };

  // Create SVG elements for the shipment routes
  const renderRoutes = () => {
    const routes = getShipmentRoutes();
    return routes.map((route, index) => {
      const [x1, y1] = transformCoordinates(route.origin.lat, route.origin.lng);
      const [x2, y2] = transformCoordinates(route.destination.lat, route.destination.lng);
      
      return (
        <line 
          key={`route-${index}`}
          x1={x1} 
          y1={y1} 
          x2={x2} 
          y2={y2} 
          stroke="#3b82f6" 
          strokeWidth="2" 
          opacity="0.6" 
        />
      );
    });
  };

  // Create SVG elements for the shipment locations
  const renderLocationMarkers = () => {
    return locations.map((location, index) => {
      const [x, y] = transformCoordinates(location.lat, location.lng);
      
      // Determine marker color based on origin/destination status
      const fillColor = location.isOrigin ? "#3b82f6" : "#ef4444";
      
      // Determine status color
      const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
          case 'delivered': return "#10b981"; // Green
          case 'in_transit': return "#3b82f6"; // Blue
          case 'delayed': return "#f59e0b"; // Amber
          case 'cancelled': return "#ef4444"; // Red
          default: return "#6b7280"; // Gray
        }
      };
      
      const statusColor = getStatusColor(location.status);
      
      // Special styles for selected marker
      const isSelected = selectedLocation && 
        selectedLocation.name === location.name && 
        selectedLocation.trackingNumber === location.trackingNumber;
      
      return (
        <g key={`location-${index}`} onClick={() => setSelectedLocation(location)}>
          {/* Pulse animation for selected location */}
          {isSelected && (
            <circle 
              cx={x} 
              cy={y} 
              r="12"
              fill={fillColor}
              opacity="0.3"
              className="animate-ping"
            />
          )}
          
          {/* Location marker */}
          <circle 
            cx={x} 
            cy={y} 
            r={isSelected ? "9" : "7"} 
            fill={fillColor}
            stroke={isSelected ? "#ffffff" : "none"}
            strokeWidth="2"
            className="cursor-pointer hover:r-9 transition-all"
          />
          
          {/* Status indicator */}
          <circle 
            cx={x + 7} 
            cy={y - 7} 
            r="4" 
            fill={statusColor}
            stroke="#ffffff"
            strokeWidth="1"
          />
          
          {/* City name label */}
          <text 
            x={x} 
            y={y + 20} 
            fontSize="11" 
            textAnchor="middle" 
            fill="#333"
            fontWeight={isSelected ? "bold" : "normal"}
          >
            {location.name}
          </text>
        </g>
      );
    });
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-blue-500" />
          {title}
        </CardTitle>
        {selectedLocation && (
          <CardDescription>
            Selected: {selectedLocation.name} - Tracking #{selectedLocation.trackingNumber} 
            ({selectedLocation.isOrigin ? 'Origin' : 'Destination'})
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative w-full h-[350px] overflow-hidden border-t">
          {isLoading && (
            <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center z-10">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <span className="ml-2">Loading shipment data...</span>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 bg-red-50 flex flex-col items-center justify-center z-10 p-4">
              <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
              <h3 className="font-medium text-red-800">Failed to load shipment data</h3>
              <p className="text-sm text-red-600 text-center mt-1">
                Please check your connection and try again.
              </p>
            </div>
          )}
          
          {/* US Map with location dots */}
          <div className="absolute inset-0 bg-slate-100">
            <svg 
              width="100%" 
              height="100%" 
              viewBox={`0 0 ${mapWidth} ${mapHeight}`} 
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Light blue background for water */}
              <rect x="0" y="0" width={mapWidth} height={mapHeight} fill="#e6f2ff" />
              
              {/* Simplified US outline */}
              <path 
                d="M 200,150 L 220,120 L 380,140 L 450,130 L 520,150 L 580,120 L 750,160 L 800,250 L 780,300 L 800,350 L 770,400 L 700,420 L 630,450 L 500,430 L 450,440 L 400,420 L 350,430 L 300,380 L 250,390 L 200,350 L 170,290 L 180,200 Z" 
                fill="#f0f0f0" 
                stroke="#cccccc" 
                strokeWidth="2"
              />
              
              {/* Draw shipment routes */}
              {locations.length > 0 && renderRoutes()}
              
              {/* Draw location markers */}
              {locations.length > 0 && renderLocationMarkers()}
              
              {/* Legend */}
              <circle cx="850" cy="520" r="6" fill="#3b82f6" />
              <text x="870" y="525" fontSize="12" fill="#333">Origin</text>
              
              <circle cx="850" cy="550" r="6" fill="#ef4444" />
              <text x="870" y="555" fontSize="12" fill="#333">Destination</text>
              
              {/* Status legend */}
              <circle cx="850" cy="450" r="4" fill="#10b981" />
              <text x="870" y="453" fontSize="11" fill="#333">Delivered</text>
              
              <circle cx="850" cy="470" r="4" fill="#3b82f6" />
              <text x="870" y="473" fontSize="11" fill="#333">In Transit</text>
              
              <circle cx="850" cy="490" r="4" fill="#f59e0b" />
              <text x="870" y="493" fontSize="11" fill="#333">Delayed</text>
            </svg>
          </div>
        </div>
        
        {/* Selected shipment details */}
        {selectedLocation && (
          <div className="border-t p-3 bg-gray-50">
            <h4 className="font-medium text-sm mb-1">Shipment Details (#{selectedLocation.trackingNumber})</h4>
            <div className="flex items-center text-xs text-gray-700">
              <div className={`w-2 h-2 rounded-full mr-1 ${
                selectedLocation.status === 'delivered' ? 'bg-green-500' : 
                selectedLocation.status === 'in_transit' ? 'bg-blue-500' :
                selectedLocation.status === 'delayed' ? 'bg-amber-500' :
                selectedLocation.status === 'cancelled' ? 'bg-red-500' : 'bg-gray-500'
              }`}></div>
              <span className="capitalize">{selectedLocation.status.replace('_', ' ')}</span>
              <span className="mx-2">•</span>
              <span>{selectedLocation.isOrigin ? 'Origin' : 'Destination'}: {selectedLocation.name}</span>
              <button 
                className="ml-auto text-xs text-blue-500 hover:underline"
                onClick={() => setSelectedLocation(null)}
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}
        
        {!selectedLocation && (
          <div className="p-3 text-xs text-gray-500 border-t">
            <p>Map shows active shipment routes. {locations.length / 2} shipments displayed.</p>
            <p className="mt-1">Click any marker to see shipment details.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}