import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, MapPin } from 'lucide-react';

// No dependency on database
// Uses direct test locations for demo purposes
export default function DirectMap({ className = "", title = "Shipment Map" }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Test data
  const testShipments = [
    {
      id: 1,
      trackingNumber: "SH-123456",
      origin: "New York, NY",
      destination: "Los Angeles, CA",
      status: "In Transit"
    },
    {
      id: 2,
      trackingNumber: "SH-234567",
      origin: "Chicago, IL",
      destination: "Houston, TX",
      status: "Pending"
    },
    {
      id: 3,
      trackingNumber: "SH-345678",
      origin: "Seattle, WA",
      destination: "Miami, FL",
      status: "Delivered"
    }
  ];
  
  // City coordinates (hardcoded for key cities)
  const cityCoordinates: Record<string, { lat: number; lng: number; name: string }> = {
    'New York': { lat: 40.7128, lng: -74.0060, name: 'New York' },
    'Los Angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles' },
    'Chicago': { lat: 41.8781, lng: -87.6298, name: 'Chicago' },
    'Houston': { lat: 29.7604, lng: -95.3698, name: 'Houston' },
    'Seattle': { lat: 47.6062, lng: -122.3321, name: 'Seattle' },
    'Miami': { lat: 25.7617, lng: -80.1918, name: 'Miami' },
  };
  
  // Find coordinates for a city
  const getCoordinates = (cityName: string) => {
    for (const key in cityCoordinates) {
      if (cityName.includes(key)) {
        return cityCoordinates[key];
      }
    }
    return { lat: 39.8283, lng: -98.5795, name: cityName }; // Default US center
  };
  
  useEffect(() => {
    if (!mapRef.current) {
      setLoading(false);
      return;
    }
    
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key');
        if (!response.ok) {
          throw new Error('Failed to fetch API key');
        }
        
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('API key is missing');
        }
        
        console.log("Successfully fetched API key, loading map...");
        loadMap(data.apiKey);
      } catch (err) {
        console.error("Error fetching API key:", err);
        setError('Failed to load map API key');
        setLoading(false);
      }
    };
    
    const loadMap = (apiKey: string) => {
      // Log to ensure we have the API key
      console.log("Starting map load with API key:", apiKey.slice(0, 5) + "...");
      
      // Create script element
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
      script.async = true;
      
      // Handle successful load
      script.onload = () => {
        console.log("Google Maps API loaded successfully!");
        try {
          // Create map
          // @ts-ignore
          const map = new google.maps.Map(mapRef.current, {
            center: { lat: 39.8283, lng: -98.5795 }, // Center of US
            zoom: 4,
            mapTypeId: 'roadmap',
            fullscreenControl: false,
            mapTypeControl: false,
            streetViewControl: false,
            zoomControl: true,
          });
          
          // Bounds to fit all markers
          // @ts-ignore
          const bounds = new google.maps.LatLngBounds();
          
          // Create markers for shipments
          testShipments.forEach(shipment => {
            const origin = getCoordinates(shipment.origin);
            const destination = getCoordinates(shipment.destination);
            
            console.log(`Adding markers for shipment ${shipment.trackingNumber}: Origin(${origin.lat},${origin.lng}), Dest(${destination.lat},${destination.lng})`);
            
            // Origin marker
            // @ts-ignore
            const originMarker = new google.maps.Marker({
              position: { lat: origin.lat, lng: origin.lng },
              map,
              title: `Origin: ${origin.name}`,
              // @ts-ignore
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: '#3b82f6', // Blue
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
            });
            
            // Destination marker
            // @ts-ignore
            const destinationMarker = new google.maps.Marker({
              position: { lat: destination.lat, lng: destination.lng },
              map,
              title: `Destination: ${destination.name}`,
              // @ts-ignore
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: '#ef4444', // Red
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
            });
            
            // Info windows
            // @ts-ignore
            const originInfo = new google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                  <p style="margin: 0; font-size: 12px;">Origin: ${origin.name}</p>
                  <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                </div>
              `
            });
            
            // @ts-ignore
            const destinationInfo = new google.maps.InfoWindow({
              content: `
                <div style="padding: 8px; max-width: 200px;">
                  <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                  <p style="margin: 0; font-size: 12px;">Destination: ${destination.name}</p>
                  <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                </div>
              `
            });
            
            // Add click events
            originMarker.addListener('click', () => {
              originInfo.open(map, originMarker);
            });
            
            destinationMarker.addListener('click', () => {
              destinationInfo.open(map, destinationMarker);
            });
            
            // Add to bounds
            bounds.extend({ lat: origin.lat, lng: origin.lng });
            bounds.extend({ lat: destination.lat, lng: destination.lng });
          });
          
          // Fit to bounds
          if (!bounds.isEmpty()) {
            map.fitBounds(bounds);
            // @ts-ignore
            google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
              const zoom = map.getZoom();
              if (zoom && zoom > 2) map.setZoom(zoom - 1);
            });
          }
          
          setLoading(false);
          console.log("Map initialization complete!");
        } catch (err) {
          console.error("Error initializing map:", err);
          setError('Failed to initialize map: ' + (err as Error).message);
          setLoading(false);
        }
      };
      
      // Handle load error
      script.onerror = () => {
        console.error("Google Maps API failed to load");
        setError('Failed to load Google Maps API');
        setLoading(false);
      };
      
      // Add to document
      document.head.appendChild(script);
    };
    
    // Start the process
    fetchApiKey();
    
    // Cleanup
    return () => {
      const script = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
      if (script) {
        script.remove();
      }
    };
  }, []);
  
  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[350px] flex flex-col items-center justify-center">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600">Loading map...</p>
            <p className="text-xs text-gray-500 mt-1">This may take a moment</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[350px] flex flex-col items-center justify-center p-6 bg-red-50">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{error}</p>
            <p className="text-xs text-gray-500 mt-4">Check browser console for details</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-blue-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div ref={mapRef} className="h-[350px] w-full border-t"></div>
        <div className="p-3 text-xs text-gray-500 border-t">
          <p>Map shows demo shipment data. Blue markers indicate origin points, red markers show destinations.</p>
          <p className="mt-1">Click on markers for more details about each shipment.</p>
        </div>
      </CardContent>
    </Card>
  );
}