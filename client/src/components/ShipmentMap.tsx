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

    const bounds: [number, number][] = [];
    if (driverLocation) bounds.push([driverLocation.lat, driverLocation.lng]);
    shipmentCoords.forEach(coords => bounds.push([coords.lat, coords.lng]));
    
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

    // Clear previous route line
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
    
    // Clear previous waypoint markers
    waypointMarkersRef.current.forEach(marker => marker.remove());
    waypointMarkersRef.current = [];

    if (optimizedRoute && driverLocation && selectedShipment) {
      // Priority: use actual road coordinates from HERE API, fall back to waypoints
      let routePoints: [number, number][] = [];
      
      // Helper to validate coordinates are in valid lat/lng range
      const isValidCoord = (lat: number, lng: number): boolean => {
        return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
      };
      
      if (optimizedRoute.routeCoordinates && optimizedRoute.routeCoordinates.length > 0) {
        // Validate first coordinate - if invalid, skip route coordinates entirely
        const firstCoord = optimizedRoute.routeCoordinates[0];
        if (isValidCoord(firstCoord.lat, firstCoord.lng)) {
          // Use actual road path from HERE API (real roads, not bird's flight)
          routePoints = optimizedRoute.routeCoordinates
            .filter(coord => isValidCoord(coord.lat, coord.lng))
            .map(coord => [coord.lat, coord.lng] as [number, number]);
          console.log(`Drawing actual road path with ${routePoints.length} valid points`);
        } else {
          console.log(`Invalid route coordinates detected (${firstCoord.lat}, ${firstCoord.lng}), using waypoints instead`);
        }
      }
      
      // Fall back to waypoints if no valid route coordinates
      if (routePoints.length < 2 && optimizedRoute.waypoints && optimizedRoute.waypoints.length > 0) {
        // Fall back to waypoints (straight lines between points)
        optimizedRoute.waypoints.forEach(wp => {
          if (wp.lat && wp.lng && !(wp.lat === 0 && wp.lng === 0) && isValidCoord(wp.lat, wp.lng)) {
            routePoints.push([wp.lat, wp.lng]);
          }
        });
        console.log(`Drawing waypoint path with ${routePoints.length} points`);
      }
      
      // Final fallback to geocoded shipment coordinates
      if (routePoints.length < 2) {
        const selectedCoords = shipmentCoords.get(selectedShipment.id);
        if (selectedCoords && isValidCoord(selectedCoords.lat, selectedCoords.lng)) {
          routePoints = [
            [driverLocation.lat, driverLocation.lng],
            [selectedCoords.lat, selectedCoords.lng],
          ];
          console.log(`Drawing fallback straight line between driver and destination`);
        }
      }

      if (routePoints.length >= 2) {
        console.log(`Drawing route polyline with ${routePoints.length} points, first: ${routePoints[0]}, last: ${routePoints[routePoints.length - 1]}`);
        
        // Draw the route as a prominent solid line (actual road path)
        routeLineRef.current = L.polyline(routePoints, {
          color: '#22C55E', // Bright green
          weight: 6,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(mapRef.current);
        
        // Add a shadow/outline for better visibility
        L.polyline(routePoints, {
          color: '#166534', // Dark green outline
          weight: 10,
          opacity: 0.4,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(mapRef.current).bringToBack();

        // Add markers for each waypoint with labels
        optimizedRoute.waypoints.forEach((wp, index) => {
          if (!wp.lat || !wp.lng || (wp.lat === 0 && wp.lng === 0)) return;
          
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
              font-size: 16px;
              color: white;
              font-weight: bold;
            ">1</div>`;
            popupText = `<b>Start</b><br>Your Location`;
          } else if (index === optimizedRoute.waypoints.length - 1) {
            // Destination point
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
              font-size: 16px;
              color: white;
              font-weight: bold;
            ">${index + 1}</div>`;
            popupText = `<b>Destination</b><br>${wp.name}<br><small>ETA: ${wp.estimatedArrival}</small>`;
          } else {
            // Pickup/intermediate point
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
              font-size: 16px;
              color: white;
              font-weight: bold;
            ">${index + 1}</div>`;
            popupText = `<b>Pickup</b><br>${wp.name}<br><small>ETA: ${wp.estimatedArrival}</small>`;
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

        // Add truck icon on the route
        if (routePoints.length >= 3) {
          const truckIndex = Math.floor((routePoints.length - 1) * 0.5);
          const truckPoint = routePoints[truckIndex];
          
          const truckIcon = L.divIcon({
            className: 'truck-icon',
            html: `<div style="
              width: 32px;
              height: 32px;
              background: white;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 3px 10px rgba(0,0,0,0.4);
              font-size: 18px;
            ">🚚</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          });
          
          const truckMarker = L.marker(truckPoint, { icon: truckIcon }).addTo(mapRef.current);
          waypointMarkersRef.current.push(truckMarker);
        }

        // Fit map bounds to show the entire route
        console.log('Fitting bounds to route points');
        mapRef.current.fitBounds(routePoints, { padding: [80, 80], maxZoom: 14 });
      }
    }
  }, [optimizedRoute, driverLocation, selectedShipment, shipmentCoords]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full rounded-lg" style={{ minHeight: '350px' }} />
      
      <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur rounded-lg shadow-lg p-3 text-xs z-[1000]">
        <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Route Legend</div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 border-2 border-white shadow flex items-center justify-center text-[9px] text-white font-bold">1</div>
          <span className="text-gray-600 dark:text-gray-300">Start (Your Location)</span>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 border-2 border-white shadow flex items-center justify-center text-[9px] text-white font-bold">2</div>
          <span className="text-gray-600 dark:text-gray-300">Pickup Point</span>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-red-600 border-2 border-white shadow flex items-center justify-center text-[9px] text-white font-bold">3</div>
          <span className="text-gray-600 dark:text-gray-300">Destination</span>
        </div>
        {optimizedRoute && (
          <div className="flex items-center gap-2 border-t pt-1.5 mt-1.5">
            <div className="w-5 h-0.5 bg-green-500" style={{ borderTop: '3px dashed #10B981' }}></div>
            <span className="text-gray-600 dark:text-gray-300">Route</span>
          </div>
        )}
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
