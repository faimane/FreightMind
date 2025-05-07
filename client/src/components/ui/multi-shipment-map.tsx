"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader, MapPin, Route as RouteIcon, Filter } from 'lucide-react';
import { getShipmentRoute } from "@/lib/mapUtils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Import Google Maps types and utilities
import { Loader as GoogleMapsLoader } from '@googlemaps/js-api-loader';
import { fetchGoogleMapsApiKey } from '@/lib/googleMapsUtils';

interface ShipmentForMap {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
}

interface MultiShipmentMapProps {
  shipments: ShipmentForMap[];
  className?: string;
  title?: string;
}

export function MultiShipmentMap({ 
  shipments, 
  className = "",
  title = "Shipment Map"
}: MultiShipmentMapProps) {
  const [selectedShipments, setSelectedShipments] = useState<ShipmentForMap[]>([]);
  const [mapType, setMapType] = useState("roadmap");
  const [isLoading, setIsLoading] = useState(true);
  const [apiKey, setApiKey] = useState<string>('');
  const [mapError, setMapError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const mapRef = useRef<HTMLDivElement>(null);

  // Set first shipment as selected by default
  useEffect(() => {
    if (shipments.length > 0 && selectedShipments.length === 0) {
      setSelectedShipments([shipments[0]]);
    }
  }, [shipments]);

  // Fetch Google Maps API key from the server
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const response = await fetch('/api/maps/key', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch Google Maps API key');
        }
        
        const data = await response.json();
        if (!data.apiKey) {
          throw new Error('Google Maps API key is missing');
        }
        
        setApiKey(data.apiKey);
      } catch (error) {
        console.error('Error fetching Google Maps API key:', error);
        setMapError((error as Error).message);
        setIsLoading(false);
      }
    };
    
    fetchApiKey();
  }, []);

  // Initialize and update map when selected shipments change
  useEffect(() => {
    if (!apiKey || !mapRef.current || selectedShipments.length === 0) return;
    
    setIsLoading(true);
    
    // Use the GoogleMapsLoader to load the API
    const loader = new GoogleMapsLoader({
      apiKey: apiKey,
      version: "weekly",
      libraries: ["places", "geometry"],
    });
    
    // Load the Google Maps API
    loader.load()
      .then((google) => {
        initializeMap(google);
      })
      .catch(error => {
        console.error('Error loading Google Maps API:', error);
        setMapError('Failed to load Google Maps API');
        setIsLoading(false);
      });
    
    // Initialize map once API is loaded
    const initializeMap = (googleMaps: typeof google) => {
      try {
        if (!mapRef.current) return;
        
        // Clear previous map contents
        mapRef.current.innerHTML = '';
        
        // Set map type
        let mapTypeId;
        switch (mapType) {
          case 'satellite':
            mapTypeId = googleMaps.maps.MapTypeId.SATELLITE;
            break;
          case 'hybrid':
            mapTypeId = googleMaps.maps.MapTypeId.HYBRID;
            break;
          case 'terrain':
            mapTypeId = googleMaps.maps.MapTypeId.TERRAIN;
            break;
          default:
            mapTypeId = google.maps.MapTypeId.ROADMAP;
        }
        
        // Create a bounds object to fit all selected shipments
        const bounds = new google.maps.LatLngBounds();
        const markerColors = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899'];
        
        // Enhanced map options
        const mapOptions: google.maps.MapOptions = {
          zoom: 4,
          center: { lat: 39.8283, lng: -98.5795 }, // Center of US
          mapTypeId,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
          zoomControl: true,
          styles: [
            {
              featureType: "administrative.land_parcel",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            },
            {
              featureType: "poi",
              elementType: "labels.text",
              stylers: [{ visibility: "off" }]
            },
            {
              featureType: "road.local",
              elementType: "labels",
              stylers: [{ visibility: "simplified" }]
            },
            {
              featureType: "water",
              elementType: "all",
              stylers: [{ color: "#eff6ff" }]  // Light blue tint
            }
          ]
        };
        
        const map = new google.maps.Map(mapRef.current, mapOptions);
        
        // Add markers for each shipment
        selectedShipments.forEach((shipment, index) => {
          const route = getShipmentRoute(shipment.origin, shipment.destination);
          const colorIndex = index % markerColors.length;
          const markerColor = markerColors[colorIndex];
          
          if (route.origin && route.destination) {
            // Add origin marker
            const originMarker = new google.maps.Marker({
              position: { lat: route.origin.lat, lng: route.origin.lng },
              map,
              title: `${shipment.trackingNumber} - Origin: ${route.origin.name}`,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: markerColor,
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
              label: {
                text: (index + 1).toString(),
                color: 'white',
                fontSize: '10px',
                fontWeight: 'bold'
              }
            });
            
            // Add destination marker
            const destinationMarker = new google.maps.Marker({
              position: { lat: route.destination.lat, lng: route.destination.lng },
              map,
              title: `${shipment.trackingNumber} - Destination: ${route.destination.name}`,
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: markerColor,
                fillOpacity: 0.7,
                strokeColor: '#ffffff',
                strokeWeight: 2,
                scale: 7,
              },
              label: {
                text: (index + 1).toString(),
                color: 'white',
                fontSize: '10px',
                fontWeight: 'bold'
              }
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
        
        // Fit map to bounds if we have any markers
        if (!bounds.isEmpty()) {
          // Google Maps typings don't include padding in the fitBounds options
          // @ts-ignore - padding is supported but not in the type definitions
          map.fitBounds(bounds, { padding: 50 });
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('Error initializing map');
        setIsLoading(false);
      }
    };
    
    // We have our own map loading logic in this component, so we don't need to call loadGoogleMapsApi()
    // The loader.load() call above handles loading the Google Maps API
  }, [apiKey, selectedShipments, mapType]);

  // Filter shipments by status
  const filteredShipments = shipments.filter(shipment => {
    if (statusFilter === "all") return true;
    return shipment.status.toLowerCase() === statusFilter.toLowerCase();
  });

  // Toggle shipment selection
  const toggleShipment = (shipment: ShipmentForMap) => {
    setSelectedShipments(prev => {
      const isSelected = prev.some(s => s.id === shipment.id);
      if (isSelected) {
        // Don't allow deselecting if it's the only selected shipment
        if (prev.length === 1) return prev;
        return prev.filter(s => s.id !== shipment.id);
      } else {
        return [...prev, shipment];
      }
    });
  };

  // Select all shipments
  const selectAllShipments = () => {
    setSelectedShipments(filteredShipments);
  };

  // Clear all selections except first one
  const clearSelections = () => {
    if (filteredShipments.length > 0) {
      setSelectedShipments([filteredShipments[0]]);
    }
  };

  if (shipments.length === 0) {
    return (
      <div className={`h-[400px] ${className}`}>
        <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
          No shipments to display on the map
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-col items-center justify-center py-16">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600">Loading map...</p>
            <p className="text-xs text-gray-500 mt-1">Preparing shipment visualization</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state
  if (mapError) {
    return (
      <Card className={className}>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-col items-center justify-center p-6 bg-red-50">
            <p className="text-red-500 font-medium mb-2">Map Error</p>
            <p className="text-sm text-gray-600">{mapError}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-0 px-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-500" />
            {title}
            <Badge variant="outline" className="ml-2">
              {selectedShipments.length} selected
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  <Filter className="h-4 w-4 mr-1" />
                  Filter
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Filter Shipments</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <div className="mb-4">
                    <label className="text-sm font-medium">Status:</label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in transit">In Transit</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-between">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={clearSelections}
                    >
                      Clear Selection
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        selectAllShipments();
                        setFiltersOpen(false);
                      }}
                    >
                      Apply & Select All
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Tabs value={mapType} onValueChange={setMapType} className="w-auto">
              <TabsList className="grid grid-cols-2 h-8 w-32">
                <TabsTrigger value="roadmap" className="text-xs">Standard</TabsTrigger>
                <TabsTrigger value="satellite" className="text-xs">Satellite</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 pt-4">
        <div className="px-4 pb-4 max-h-40 overflow-y-auto flex flex-wrap gap-2">
          {filteredShipments.map((shipment, index) => {
            const isSelected = selectedShipments.some(s => s.id === shipment.id);
            return (
              <div 
                key={shipment.id} 
                className={`
                  p-2 border rounded-md cursor-pointer flex items-center transition-colors
                  ${isSelected ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'}
                `}
                onClick={() => toggleShipment(shipment)}
              >
                <Checkbox 
                  checked={isSelected} 
                  onCheckedChange={() => toggleShipment(shipment)}
                  className="mr-2"
                />
                <div>
                  <p className="text-xs font-medium">{shipment.trackingNumber}</p>
                  <p className="text-xs text-gray-500">
                    {shipment.origin.split(',')[0]} → {shipment.destination.split(',')[0]}
                  </p>
                  <Badge 
                    variant="outline" 
                    className={`mt-1 text-[10px] ${
                      shipment.status === 'delivered' ? 'bg-green-50 text-green-600' :
                      shipment.status === 'in transit' ? 'bg-blue-50 text-blue-600' :
                      shipment.status === 'delayed' ? 'bg-amber-50 text-amber-600' :
                      'bg-gray-50 text-gray-600'
                    }`}
                  >
                    {shipment.status}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
        
        <div ref={mapRef} className="h-[350px] w-full border-t"></div>
        
        <div className="p-3 border-t text-xs text-gray-500">
          Select multiple shipments to visualize them together on the map. Click on markers for details.
        </div>
      </CardContent>
    </Card>
  );
}

// Add Google Maps types
// Global types are defined in client/src/types/google-maps.d.ts