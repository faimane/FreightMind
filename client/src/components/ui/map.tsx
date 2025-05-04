"use client";

import { useEffect, useRef } from 'react';
import { Card } from "@/components/ui/card";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getCoordinates, calculatePath } from "@/lib/mapUtils";

// Ensure leaflet's assets have proper paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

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
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || shipments.length === 0) return;

    // If map already initialized, clean it up
    if (leafletMap.current) {
      leafletMap.current.remove();
      leafletMap.current = null;
    }

    // Initialize map
    const map = L.map(mapRef.current, {
      center: [39.8283, -98.5795], // Center of the US
      zoom: 4,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Add shipment markers
    shipments.forEach(shipment => {
      const originCoord = getCoordinates(shipment.origin);
      const destCoord = getCoordinates(shipment.destination);

      // Origin marker
      const originMarker = L.marker([originCoord.lat, originCoord.lng])
        .addTo(map)
        .bindPopup(`<b>Origin:</b> ${shipment.origin}<br><b>Tracking:</b> ${shipment.trackingNumber}`);

      // Destination marker
      const destMarker = L.marker([destCoord.lat, destCoord.lng])
        .addTo(map)
        .bindPopup(`<b>Destination:</b> ${shipment.destination}<br><b>Tracking:</b> ${shipment.trackingNumber}`);

      // Connect with a line
      const pathColor = shipment.status === 'delayed' ? '#fbbc04' : '#1a73e8';
      L.polyline([[originCoord.lat, originCoord.lng], [destCoord.lat, destCoord.lng]], {
        color: pathColor,
        weight: 3,
        opacity: 0.7,
        dashArray: shipment.status === 'delayed' ? '5, 10' : '',
      }).addTo(map);
    });

    // Fit bounds to show all markers
    if (shipments.length > 0) {
      const bounds = shipments.flatMap(shipment => {
        const origin = getCoordinates(shipment.origin);
        const dest = getCoordinates(shipment.destination);
        return [[origin.lat, origin.lng], [dest.lat, dest.lng]];
      });
      map.fitBounds(bounds as L.LatLngBoundsExpression);
    }

    leafletMap.current = map;

    // Cleanup on unmount
    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, [shipments]);

  return (
    <div className={`map-container ${className}`} ref={mapRef}>
      {shipments.length === 0 && (
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      )}
    </div>
  );
}

// Simplified map for use in dashboard without leaflet
interface SimplifiedShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
}

export function SimplifiedShipmentMap({ shipments, className = "" }: SimplifiedShipmentMapProps) {
  return (
    <div className={`map-container ${className} bg-cover bg-center`} 
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80')" }}>
      {shipments.map((shipment, index) => {
        // Generate a pseudo-random position for each shipment dot
        // In a real app, this would be based on real coordinates
        const top = 30 + (index * 10) % 40;
        const left = 25 + (index * 15) % 50;
        
        const nextIndex = (index + 1) % shipments.length;
        const nextTop = 30 + (nextIndex * 10) % 40;
        const nextLeft = 25 + (nextIndex * 15) % 50;
        
        const pathWidth = Math.abs(nextLeft - left);
        const angle = Math.atan2(nextTop - top, nextLeft - left) * (180 / Math.PI);
        
        return (
          <div key={shipment.trackingNumber}>
            <div 
              className="shipment-dot" 
              style={{ top: `${top}%`, left: `${left}%` }}
              title={`Shipment #${shipment.trackingNumber}: ${shipment.origin} to ${shipment.destination}`}
            ></div>
            
            {/* Only add path if we have more than one shipment */}
            {shipments.length > 1 && (
              <div 
                className="shipment-path" 
                style={{ 
                  top: `${top + 2}%`, 
                  left: `${left}%`, 
                  width: `${pathWidth}%`,
                  transform: `rotate(${angle}deg)`
                }}
              ></div>
            )}
          </div>
        );
      })}
      
      {shipments.length === 0 && (
        <div className="h-full flex items-center justify-center bg-gray-100 bg-opacity-70 rounded-lg text-gray-700 font-medium">
          No active shipments to display
        </div>
      )}
    </div>
  );
}
