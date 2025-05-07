import React from 'react';
import { useAuth } from '../lib/auth';
import ReactGoogleMap from '../components/ui/react-google-map';
import SimpleGoogleMap from '../components/ui/simple-google-map';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import GoogleMaps from '../components/ui/google-maps';

// Example data for demonstration
const exampleMarkers = [
  {
    position: { lat: 37.7749, lng: -122.4194 },
    title: 'San Francisco',
    label: 'SF'
  },
  {
    position: { lat: 34.0522, lng: -118.2437 },
    title: 'Los Angeles',
    label: 'LA'
  },
  {
    position: { lat: 40.7128, lng: -74.0060 },
    title: 'New York',
    label: 'NY'
  }
];

const exampleRoutes = [
  {
    origin: { lat: 37.7749, lng: -122.4194 },
    destination: { lat: 34.0522, lng: -118.2437 },
    status: 'in_transit'
  },
  {
    origin: { lat: 34.0522, lng: -118.2437 },
    destination: { lat: 40.7128, lng: -74.0060 },
    status: 'pending'
  }
];

export default function MapsExample() {
  const { user } = useAuth();
  
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Google Maps Examples</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>@react-google-maps/api Implementation</CardTitle>
            <CardDescription>
              Using the @react-google-maps/api library for React integration
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[500px]">
            <ReactGoogleMap 
              markers={exampleMarkers}
              routes={exampleRoutes}
              center={{ lat: 39.8283, lng: -98.5795 }} // Center of USA
              zoom={3}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Current Implementation</CardTitle>
            <CardDescription>
              Using our custom Google Maps wrapper with manual loading
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[500px]">
            <GoogleMaps 
              markers={exampleMarkers}
              routes={exampleRoutes}
              center={{ lat: 39.8283, lng: -98.5795 }} // Center of USA
              zoom={3}
            />
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Simple Map Example</CardTitle>
            <CardDescription>
              Basic map with just a center marker using ReactGoogleMap
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ReactGoogleMap 
              markers={[{
                position: { lat: 39.8283, lng: -98.5795 },
                title: 'Center of USA'
              }]}
              center={{ lat: 39.8283, lng: -98.5795 }}
              zoom={4}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Simple Google Map Component</CardTitle>
            <CardDescription>
              Example from your code snippet with minimal wrapper
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <SimpleGoogleMap 
              center={{ lat: -3.745, lng: -38.523 }}
              zoom={10}
              markers={[
                { position: { lat: -3.745, lng: -38.523 }, title: 'Fortaleza, Brazil' }
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}