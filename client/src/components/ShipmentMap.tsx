import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'delayed';
  customerName: string;
  createdAt: string;
  estimatedDelivery: string;
  driverLat?: string | number | null;
  driverLng?: string | number | null;
  driverLastSeen?: string | null;
}

interface SingleShipmentMapProps {
  shipment: {
    id: number;
    trackingNumber: string;
    originAddress?: string;
    destinationAddress?: string;
    status: string;
    currentLocation?: { lat: number; lng: number };
  };
  driverLocation?: { lat: number; lng: number; heading?: number; speed?: number };
  className?: string;
}

interface MultiShipmentMapProps {
  driverLocation: { lat: number; lng: number } | null;
  shipments: Shipment[];
  selectedShipment: Shipment | null;
  optimizedRoute: {
    totalDistance: number;
    totalDuration: number;
    waypoints: Array<{ name: string; lat: number; lng: number; estimatedArrival?: string }>;
    routeCoordinates?: Array<{lat: number; lng: number}>; // Actual road path
  } | null;
  onShipmentSelect?: (shipment: Shipment) => void;
  className?: string;
}

export function ShipmentMap({ shipment, driverLocation, className = "" }: SingleShipmentMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const center: [number, number] = driverLocation 
      ? [driverLocation.lat, driverLocation.lng] 
      : [40.7128, -74.006];

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 12,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapRef.current);

    if (driverLocation) {
      L.marker([driverLocation.lat, driverLocation.lng])
        .addTo(mapRef.current)
        .bindPopup(`<b>Driver Location</b><br>Speed: ${driverLocation.speed || 0} mph`);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [driverLocation]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full min-h-[400px] rounded-lg" />
    </div>
  );
}

export function RouteOptimizationMap({
  driverLocation,
  shipments,
  selectedShipment,
  optimizedRoute,
  onShipmentSelect,
  className = "",
}: MultiShipmentMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const [shipmentCoords, setShipmentCoords] = useState<Map<number, { lat: number; lng: number }>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [geocodingAttempted, setGeocodingAttempted] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const defaultCenter: [number, number] = driverLocation 
      ? [driverLocation.lat, driverLocation.lng] 
      : [48.8566, 2.3522];

    mapRef.current = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 6,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
      try {
        // Use Google Maps Geocoding API
        const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
        if (googleApiKey) {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${googleApiKey}`
          );
          const data = await response.json();
          if (data.status === 'OK' && data.results?.[0]?.geometry?.location) {
            const location = data.results[0].geometry.location;
            return { lat: location.lat, lng: location.lng };
          }
        }
        // Fallback to Nominatim if Google API fails
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
          { headers: { 'User-Agent': 'FreightMind/1.0' } }
        );
        const data = await response.json();
        if (data && data.length > 0) {
          return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
      } catch (error) {
        console.error('Geocoding error:', error);
      }
      return null;
    };

    const geocodeShipments = async () => {
      if (shipments.length === 0) {
        setGeocodingAttempted(true);
        return;
      }
      
      setIsLoading(true);
      const newCoords = new Map<number, { lat: number; lng: number }>();
      
      for (const shipment of shipments) {
        if (!shipmentCoords.has(shipment.id)) {
          const coords = await geocodeAddress(shipment.destination);
          if (coords) {
            newCoords.set(shipment.id, coords);
          }
          await new Promise(resolve => setTimeout(resolve, 300));
        } else {
          const existing = shipmentCoords.get(shipment.id);
          if (existing) newCoords.set(shipment.id, existing);
        }
      }
      
      setShipmentCoords(newCoords);
      setIsLoading(false);
      setGeocodingAttempted(true);
    };

    geocodeShipments();
  }, [shipments]);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    if (driverLocation) {
      const driverIcon = L.divIcon({
        className: 'driver-marker',
        html: `<div style="
          width: 30px; 
          height: 30px; 
          background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); 
          border: 3px solid white; 
          border-radius: 50%; 
          box-shadow: 0 3px 10px rgba(59,130,246,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const driverMarker = L.marker([driverLocation.lat, driverLocation.lng], { icon: driverIcon })
        .addTo(mapRef.current)
        .bindPopup('<b>📍 Your Location</b><br>Current GPS position');
      markersRef.current.push(driverMarker);
    }

    shipmentCoords.forEach((coords, shipmentId) => {
      const shipment = shipments.find(s => s.id === shipmentId);
      if (!shipment || !mapRef.current) return;

      const isSelected = selectedShipment?.id === shipmentId;
      
      const shipmentIcon = L.divIcon({
        className: 'shipment-marker',
        html: `<div style="
          width: ${isSelected ? '36px' : '28px'}; 
          height: ${isSelected ? '36px' : '28px'}; 
          background: ${isSelected ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)'}; 
          border: 3px solid white; 
          border-radius: 8px; 
          box-shadow: 0 3px 10px ${isSelected ? 'rgba(239,68,68,0.5)' : 'rgba(16,185,129,0.4)'};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: ${isSelected ? '16px' : '14px'};
          ${isSelected ? 'animation: pulse 1.5s infinite;' : ''}
        ">📦</div>`,
        iconSize: [isSelected ? 36 : 28, isSelected ? 36 : 28],
        iconAnchor: [isSelected ? 18 : 14, isSelected ? 18 : 14],
      });
      
      const marker = L.marker([coords.lat, coords.lng], { icon: shipmentIcon })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="min-width: 180px; padding: 4px;">
            <div style="font-weight: bold; color: #1f2937; margin-bottom: 6px;">${shipment.trackingNumber}</div>
            <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">
              <strong>From:</strong> ${shipment.origin}
            </div>
            <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px;">
              <strong>To:</strong> ${shipment.destination}
            </div>
            <span style="
              display: inline-block; 
              padding: 3px 10px; 
              background: ${shipment.status === 'delivered' ? '#10B981' : shipment.status === 'in_transit' ? '#3B82F6' : '#6B7280'}; 
              color: white; 
              border-radius: 12px; 
              font-size: 11px;
              font-weight: 500;
            ">${shipment.status.replace('_', ' ').toUpperCase()}</span>
          </div>
        `);
      
      if (onShipmentSelect) {
        marker.on('click', () => onShipmentSelect(shipment));
      }
      
      markersRef.current.push(marker);
    });

    // ── Driver GPS pins — one per shipment that has live location ──────────
    shipments.forEach((shipment) => {
      if (!shipment.driverLat || !shipment.driverLng || !mapRef.current) return;
      const lat = parseFloat(String(shipment.driverLat));
      const lng = parseFloat(String(shipment.driverLng));
      if (isNaN(lat) || isNaN(lng)) return;

      const lastSeenLabel = shipment.driverLastSeen
        ? `${Math.round((Date.now() - new Date(shipment.driverLastSeen).getTime()) / 60000)}m ago`
        : 'Active';

      const truckIcon = L.divIcon({
        className: 'driver-truck-marker',
        html: `<div style="
          width: 36px;
          height: 36px;
          background: #00C9B1;
          border: 3px solid #0B1629;
          border-radius: 50%;
          box-shadow: 0 0 0 3px rgba(0,201,177,0.35), 0 3px 10px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          animation: pulse 2s infinite;
        ">🚛</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const truckMarker = L.marker([lat, lng], { icon: truckIcon })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="min-width:160px;padding:4px">
            <div style="font-weight:bold;color:#0B1629;margin-bottom:4px">🚛 ${shipment.trackingNumber}</div>
            <div style="font-size:12px;color:#6b7280">Driver is en route</div>
            <div style="font-size:11px;color:#00C9B1;margin-top:4px;font-weight:600">Last seen: ${lastSeenLabel}</div>
          </div>
        `);
      markersRef.current.push(truckMarker);
    });

    const bounds: [number, number][] = [];
    if (driverLocation) bounds.push([driverLocation.lat, driverLocation.lng]);
    shipmentCoords.forEach(coords => bounds.push([coords.lat, coords.lng]));
    // Also include driver GPS pins in bounds
    shipments.forEach(s => {
      if (s.driverLat && s.driverLng) {
        const lat = parseFloat(String(s.driverLat));
        const lng = parseFloat(String(s.driverLng));
        if (!isNaN(lat) && !isNaN(lng)) bounds.push([lat, lng]);
      }
    });
    
    if (bounds.length > 1 && mapRef.current) {
      mapRef.current.fitBounds(bounds, { padding: [40, 40] });
    } else if (bounds.length === 1 && mapRef.current) {
      mapRef.current.setView(bounds[0], 10);
    }
  }, [driverLocation, shipments, shipmentCoords, selectedShipment, onShipmentSelect]);

  // Store waypoint markers for cleanup
  const waypointMarkersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current) {
      console.log('Map not initialized yet');
      return;
    }

    // Clear previous route line (no longer drawing routes)
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
    
    // Clear previous waypoint markers
    waypointMarkersRef.current.forEach(marker => marker.remove());
    waypointMarkersRef.current = [];

    if (optimizedRoute && driverLocation && selectedShipment) {
      // Helper to validate coordinates are in valid lat/lng range
      const isValidCoord = (lat: number, lng: number): boolean => {
        return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
      };

      // Collect bounds for fitting map
      const boundsPoints: [number, number][] = [];

      // Add markers for each waypoint (NO route line - just markers)
      optimizedRoute.waypoints.forEach((wp, index) => {
        // Check for valid coordinates - allow 0 as valid lat/lng but not both being 0 (invalid default)
        const hasValidLat = typeof wp.lat === 'number' && !isNaN(wp.lat);
        const hasValidLng = typeof wp.lng === 'number' && !isNaN(wp.lng);
        const isBothZero = wp.lat === 0 && wp.lng === 0;
        
        if (!hasValidLat || !hasValidLng || isBothZero || !isValidCoord(wp.lat, wp.lng)) {
          console.warn(`Skipping waypoint ${index} - invalid coordinates:`, wp);
          return;
        }
        
        boundsPoints.push([wp.lat, wp.lng]);
        
        let iconHtml = '';
        let popupText = '';
        
        if (index === 0) {
          // Start point (driver location)
          iconHtml = `<div style="
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%);
            border: 4px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(59,130,246,0.6);
            font-size: 14px;
          ">📍</div>`;
          popupText = `<b>Your Location</b><br>Start Point`;
        } else if (index === optimizedRoute.waypoints.length - 1) {
          // Destination point - show customer name
          iconHtml = `<div style="
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            border: 4px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(239,68,68,0.6);
            font-size: 14px;
          ">🏁</div>`;
          popupText = `<b>Destination</b><br>${wp.name}<br><small>${selectedShipment.customerName}</small><br><small>ETA: ${wp.estimatedArrival}</small>`;
        } else {
          // Pickup point - show customer name
          iconHtml = `<div style="
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
            border: 4px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(245,158,11,0.6);
            font-size: 14px;
          ">📦</div>`;
          popupText = `<b>Pickup</b><br>${wp.name}<br><small>${selectedShipment.customerName}</small><br><small>ETA: ${wp.estimatedArrival}</small>`;
        }
        
        const icon = L.divIcon({
          className: `waypoint-marker-${index}`,
          html: iconHtml,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        
        const marker = L.marker([wp.lat, wp.lng], { icon })
          .addTo(mapRef.current!)
          .bindPopup(popupText);
        waypointMarkersRef.current.push(marker);
      });

      // Fit map bounds to show all markers
      if (boundsPoints.length > 0) {
        console.log(`Showing ${boundsPoints.length} waypoint markers on map`);
        mapRef.current.fitBounds(boundsPoints, { padding: [80, 80], maxZoom: 14 });
      }
    }
  }, [optimizedRoute, driverLocation, selectedShipment, shipmentCoords]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full rounded-lg" style={{ minHeight: '350px' }} />
      
      <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur rounded-lg shadow-lg p-3 text-xs z-[1000]">
        <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Map Legend</div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 border-2 border-white shadow flex items-center justify-center text-[10px]">📍</div>
          <span className="text-gray-600 dark:text-gray-300">Your Location</span>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 border-2 border-white shadow flex items-center justify-center text-[10px]">📦</div>
          <span className="text-gray-600 dark:text-gray-300">Pickup Point</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-red-600 border-2 border-white shadow flex items-center justify-center text-[10px]">🏁</div>
          <span className="text-gray-600 dark:text-gray-300">Destination</span>
        </div>
      </div>

      {optimizedRoute && selectedShipment && (
        <div className="absolute top-3 right-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur rounded-lg shadow-lg p-3 z-[1000] max-w-[180px]">
          <div className="font-semibold text-green-700 dark:text-green-400 text-sm mb-2 flex items-center gap-1">
            <span>✅</span> Route Ready
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
            <div><strong>{optimizedRoute.totalDistance}</strong> km</div>
            <div><strong>{optimizedRoute.totalDuration}</strong> min</div>
          </div>
        </div>
      )}

      {(isLoading || (!geocodingAttempted && shipments.length > 0)) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-gray-900/70 rounded-lg z-[1000]">
          <div className="text-center bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Loading map...</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Geocoding shipment locations</p>
          </div>
        </div>
      )}

      {!driverLocation && shipments.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 dark:bg-gray-900/80 rounded-lg z-[1000]">
          <div className="text-center p-6">
            <div className="text-4xl mb-3">🗺️</div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No data to display</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Share your location and add shipments</p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 3px 10px rgba(239,68,68,0.5); }
          50% { transform: scale(1.1); box-shadow: 0 5px 15px rgba(239,68,68,0.7); }
        }
      `}</style>
    </div>
  );
}
