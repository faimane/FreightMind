"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, MapPin } from 'lucide-react';
import { getShipmentRoute } from "@/lib/mapUtils";

interface SimpleMapProps {
  shipments: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
  }[];
  className?: string;
  title?: string;
}

export function SimpleMap({ shipments, className = "", title = "Shipment Map" }: SimpleMapProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Don't attempt to load the map if there are no shipments
    if (shipments.length === 0 || !mapRef.current) {
      setIsLoading(false);
      return;
    }

    // First get the API key
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key');
        
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('Google Maps API key is missing');
        }
        
        // Now load the map with the API key
        loadMap(data.apiKey);
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        setError((error as Error).message);
        setIsLoading(false);
      }
    };

    // Load the Google Maps script
    const loadMap = (apiKey: string) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
      script.async = true;
      script.defer = true;
      
      // Define the callback function
      window.initMap = function() {
        try {
          // Create a map
          const map = new google.maps.Map(mapRef.current!, {
            zoom: 4,
            center: { lat: 39.8283, lng: -98.5795 }, // Center of US
            mapTypeId: google.maps.MapTypeId.ROADMAP,
            fullscreenControl: false,
            mapTypeControl: false,
            streetViewControl: false,
            zoomControl: true,
          });
          
          // Create bounds to contain all markers
          const bounds = new google.maps.LatLngBounds();
          
          // Add markers for each shipment
          shipments.forEach((shipment, index) => {
            const route = getShipmentRoute(shipment.origin, shipment.destination);
            
            if (route.origin && route.destination) {
              // Origin marker
              const originMarker = new google.maps.Marker({
                position: { lat: route.origin.lat, lng: route.origin.lng },
                map,
                title: `Origin: ${route.origin.name}`,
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
              const destinationMarker = new google.maps.Marker({
                position: { lat: route.destination.lat, lng: route.destination.lng },
                map,
                title: `Destination: ${route.destination.name}`,
                icon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  fillColor: '#ef4444', // Red
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 7,
                },
              });
              
              // Add info windows
              const originInfo = new google.maps.InfoWindow({
                content: `
                  <div style="padding: 8px; max-width: 200px;">
                    <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                    <p style="margin: 0; font-size: 12px;">Origin: ${route.origin.name}</p>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                  </div>
                `
              });
              
              const destinationInfo = new google.maps.InfoWindow({
                content: `
                  <div style="padding: 8px; max-width: 200px;">
                    <p style="margin: 0 0 4px 0; font-weight: 600;">${shipment.trackingNumber}</p>
                    <p style="margin: 0; font-size: 12px;">Destination: ${route.destination.name}</p>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">Status: ${shipment.status}</p>
                  </div>
                `
              });
              
              // Add click listeners
              originMarker.addListener('click', () => {
                originInfo.open(map, originMarker);
              });
              
              destinationMarker.addListener('click', () => {
                destinationInfo.open(map, destinationMarker);
              });
              
              // Extend bounds to include both markers
              bounds.extend({ lat: route.origin.lat, lng: route.origin.lng });
              bounds.extend({ lat: route.destination.lat, lng: route.destination.lng });
            }
          });
          
          // Fit the map to the bounds
          if (!bounds.isEmpty()) {
            map.fitBounds(bounds);
            
            // Zoom out slightly to give room around markers
            google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
              const zoom = map.getZoom();
              if (zoom && zoom > 2) map.setZoom(zoom - 1);
            });
          }
          
          setIsLoading(false);
        } catch (err) {
          console.error('Error initializing map:', err);
          setError('Error initializing map');
          setIsLoading(false);
        }
      };
      
      // Handle script loading errors
      script.onerror = () => {
        setError('Failed to load Google Maps API');
        setIsLoading(false);
      };
      
      document.head.appendChild(script);
    };
    
    fetchApiKey();
    
    // Cleanup
    return () => {
      // @ts-ignore - Ignore the type error when cleaning up
      window.initMap = undefined;
      const script = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
      if (script) {
        script.remove();
      }
    };
  }, [shipments]);

  if (shipments.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
            No shipments to display on the map
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] flex flex-col items-center justify-center">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600">Loading map...</p>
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
          <div className="h-[300px] flex flex-col items-center justify-center p-6 bg-red-50">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{error}</p>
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
      </CardContent>
    </Card>
  );
}

// Define Google Maps types for TypeScript
// @ts-ignore - Necessary to suppress TypeScript errors with Google Maps typings
declare global {
  interface Window {
    // Using any type to avoid complex Google Maps typing
    google: any;
    initMap: () => void;
  }
}