import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from 'lucide-react';

interface StaticMapProps {
  className?: string;
  title?: string;
}

// A completely static map component that doesn't require any API keys or JavaScript
export default function StaticMap({ className = "", title = "Shipment Map View" }: StaticMapProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-blue-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative w-full h-[350px] overflow-hidden border-t">
          {/* US Map with location dots */}
          <div className="absolute inset-0 bg-slate-100">
            {/* Basic US map outline */}
            <svg width="100%" height="100%" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
              {/* Light blue background for water */}
              <rect x="0" y="0" width="1000" height="600" fill="#e6f2ff" />
              
              {/* Simplified US outline */}
              <path 
                d="M 200,150 L 220,120 L 380,140 L 450,130 L 520,150 L 580,120 L 750,160 L 800,250 L 780,300 L 800,350 L 770,400 L 700,420 L 630,450 L 500,430 L 450,440 L 400,420 L 350,430 L 300,380 L 250,390 L 200,350 L 170,290 L 180,200 Z" 
                fill="#f0f0f0" 
                stroke="#cccccc" 
                strokeWidth="2"
              />
              
              {/* Location markers */}
              {/* New York */}
              <circle cx="730" cy="220" r="8" fill="#3b82f6" />
              <text x="730" y="250" fontSize="12" textAnchor="middle" fill="#333">New York</text>
              
              {/* Los Angeles */}
              <circle cx="220" cy="300" r="8" fill="#3b82f6" />
              <text x="220" y="330" fontSize="12" textAnchor="middle" fill="#333">Los Angeles</text>
              
              {/* Chicago */}
              <circle cx="600" cy="200" r="8" fill="#3b82f6" />
              <text x="600" y="230" fontSize="12" textAnchor="middle" fill="#333">Chicago</text>
              
              {/* Houston */}
              <circle cx="450" cy="380" r="8" fill="#3b82f6" />
              <text x="450" y="410" fontSize="12" textAnchor="middle" fill="#333">Houston</text>
              
              {/* Miami */}
              <circle cx="680" cy="420" r="8" fill="#ef4444" />
              <text x="680" y="450" fontSize="12" textAnchor="middle" fill="#333">Miami</text>
              
              {/* Seattle */}
              <circle cx="200" cy="150" r="8" fill="#ef4444" />
              <text x="200" y="180" fontSize="12" textAnchor="middle" fill="#333">Seattle</text>
              
              {/* Denver */}
              <circle cx="400" cy="270" r="8" fill="#ef4444" />
              <text x="400" y="300" fontSize="12" textAnchor="middle" fill="#333">Denver</text>
              
              {/* Lines connecting shipment routes */}
              <line x1="730" y1="220" x2="680" y2="420" stroke="#3b82f6" strokeWidth="2" opacity="0.6" />
              <line x1="600" y1="200" x2="200" y2="150" stroke="#3b82f6" strokeWidth="2" opacity="0.6" />
              <line x1="220" y1="300" x2="400" y2="270" stroke="#3b82f6" strokeWidth="2" opacity="0.6" />
              <line x1="450" y1="380" x2="400" y2="270" stroke="#3b82f6" strokeWidth="2" opacity="0.6" />
              
              {/* Legend */}
              <circle cx="850" cy="520" r="6" fill="#3b82f6" />
              <text x="870" y="525" fontSize="12" fill="#333">Origin</text>
              
              <circle cx="850" cy="550" r="6" fill="#ef4444" />
              <text x="870" y="555" fontSize="12" fill="#333">Destination</text>
            </svg>
          </div>
        </div>
        <div className="p-3 text-xs text-gray-500 border-t">
          <p>Map shows shipment routes between major US cities.</p>
          <p className="mt-1">Blue markers indicate origin points, red markers show destinations.</p>
        </div>
      </CardContent>
    </Card>
  );
}