import React, { useEffect, useRef, useState } from 'react';

interface ShipmentMapProps {
  shipment: {
    id: number;
    trackingNumber: string;
    originAddress?: string;
    destinationAddress?: string;
    status: string;
    currentLocation?: {
      lat: number;
      lng: number;
    };
  };
  driverLocation?: {
    lat: number;
    lng: number;
    heading?: number;
    speed?: number;
  };
  className?: string;
}

export function ShipmentMap({ shipment, driverLocation, className = "" }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }

      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        setError('Google Maps API key not configured');
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        initializeMap();
      };
      
      script.onerror = () => {
        setError('Failed to load Google Maps');
      };

      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      try {
        const map = new google.maps.Map(mapRef.current, {
          zoom: 12,
          center: { lat: 40.7128, lng: -74.0060 },
          mapTypeId: google.maps.MapTypeId.ROADMAP,
        });

        mapInstanceRef.current = map;
        setMapLoaded(true);
        
        // Add initial markers
        addMarkers(map);
        
      } catch (err) {
        console.error('Map initialization error:', err);
        setError('Failed to initialize map');
      }
    };

    const addMarkers = (map: google.maps.Map) => {
      // Clear existing markers
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];

      // Origin marker
      const originMarker = new google.maps.Marker({
        position: { lat: 40.7831, lng: -73.9712 },
        map: map,
        title: 'Origin: ' + (shipment.originAddress || 'New York, NY'),
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#10B981',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        }
      });
      markersRef.current.push(originMarker);

      // Destination marker
      const destMarker = new google.maps.Marker({
        position: { lat: 40.7589, lng: -73.9851 },
        map: map,
        title: 'Destination: ' + (shipment.destinationAddress || 'Los Angeles, CA'),
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#EF4444',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        }
      });
      markersRef.current.push(destMarker);

      // Driver location marker if available
      if (driverLocation) {
        const driverMarker = new google.maps.Marker({
          position: { lat: driverLocation.lat, lng: driverLocation.lng },
          map: map,
          title: `Driver - Speed: ${driverLocation.speed || 0} mph`,
          icon: {
            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 6,
            fillColor: '#3B82F6',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            rotation: driverLocation.heading || 0,
          }
        });
        markersRef.current.push(driverMarker);

        // Center on driver
        map.setCenter({ lat: driverLocation.lat, lng: driverLocation.lng });
        map.setZoom(14);
      }

      // Draw route
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#3B82F6',
          strokeWeight: 3,
          strokeOpacity: 0.8
        }
      });
      
      directionsRenderer.setMap(map);
      
      directionsService.route({
        origin: { lat: 40.7831, lng: -73.9712 },
        destination: { lat: 40.7589, lng: -73.9851 },
        travelMode: google.maps.TravelMode.DRIVING,
      }, (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
        }
      });
    };

    loadGoogleMaps();
  }, []);

  // Update markers when driver location changes
  useEffect(() => {
    if (mapLoaded && mapInstanceRef.current) {
      const map = mapInstanceRef.current;
      
      // Clear existing markers
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];

      // Re-add all markers with updated driver location
      const addMarkersWithDriver = () => {
        // Origin marker
        const originMarker = new google.maps.Marker({
          position: { lat: 40.7831, lng: -73.9712 },
          map: map,
          title: 'Origin: ' + (shipment.originAddress || 'New York, NY'),
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#10B981',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          }
        });
        markersRef.current.push(originMarker);

        // Destination marker
        const destMarker = new google.maps.Marker({
          position: { lat: 40.7589, lng: -73.9851 },
          map: map,
          title: 'Destination: ' + (shipment.destinationAddress || 'Los Angeles, CA'),
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#EF4444',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          }
        });
        markersRef.current.push(destMarker);

        // Driver location marker if available
        if (driverLocation) {
          const driverMarker = new google.maps.Marker({
            position: { lat: driverLocation.lat, lng: driverLocation.lng },
            map: map,
            title: `Driver - Speed: ${driverLocation.speed || 0} mph`,
            icon: {
              path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
              scale: 6,
              fillColor: '#3B82F6',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              rotation: driverLocation.heading || 0,
            }
          });
          markersRef.current.push(driverMarker);

          // Update map center
          map.setCenter({ lat: driverLocation.lat, lng: driverLocation.lng });
        }
      };

      addMarkersWithDriver();
    }
  }, [driverLocation, mapLoaded, shipment]);

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Map Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10 rounded-lg">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
      <div 
        ref={mapRef} 
        className="w-full h-full min-h-[400px] rounded-lg"
        style={{ minHeight: '400px' }}
      />
      {driverLocation && mapLoaded && (
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 z-10">
          <h4 className="font-semibold text-sm text-gray-900 mb-1">Live Tracking</h4>
          <p className="text-xs text-gray-600">
            Speed: {Math.round(driverLocation.speed || 0)} mph
          </p>
          <p className="text-xs text-gray-600">
            Coords: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}
          </p>
        </div>
      )}
    </div>
  );
}