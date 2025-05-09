import { db } from '../../db';
import { sql } from 'drizzle-orm';
import { locations } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

// Types for vehicle location data
export interface VehicleLocation {
  vehicleId: number;
  vehicleLicensePlate: string;
  vehicleType: string;
  vehicleModel: string;
  currentLocationId?: number;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  formattedAddress?: string;
  lastUpdated?: Date;
  speed?: number;
  heading?: number;
  carrierName?: string;
  driverId?: number; 
  driverName?: string;
  shipments?: ShipmentInfo[];
}

// Associated shipment information
export interface ShipmentInfo {
  shipmentId: number;
  trackingNumber: string;
  status: string;
  origin: string;
  destination: string;
  estimatedDelivery?: Date;
  priority?: string;
}

// Function to get the location data for a specific vehicle
export async function getVehicleLocationData(vehicleId: number): Promise<VehicleLocation | null> {
  try {
    // Get the vehicle details with driver info
    const vehicle = await db.execute(sql`
      SELECT 
        cv.id as vehicle_id, 
        cv.license_plate, 
        cv.type, 
        cv.model, 
        cv.current_location_id,
        cv.last_location_update_time,
        cv.driver_id,
        c.name as carrier_name,
        l.name as location_name,
        l.lat as latitude,
        l.lng as longitude,
        l.formatted_address,
        u.id as driver_user_id,
        u.full_name as driver_name
      FROM 
        carrier_vehicles cv
      LEFT JOIN 
        carriers c ON cv.carrier_id = c.id
      LEFT JOIN 
        locations l ON cv.current_location_id = l.id
      LEFT JOIN
        users u ON cv.driver_id = u.id
      WHERE 
        cv.id = ${vehicleId}
    `);

    if (!vehicle.rows.length) {
      return null;
    }

    const data = vehicle.rows[0] as any;
    
    // Get shipments assigned to this vehicle that are active
    const shipments = await db.execute(sql`
      SELECT 
        s.id as shipment_id,
        s.tracking_number,
        s.status,
        s.origin,
        s.destination,
        s.estimated_delivery,
        s.priority
      FROM 
        shipments s
      JOIN 
        shipment_vehicle_assignments sva ON s.id = sva.shipment_id
      WHERE 
        sva.vehicle_id = ${vehicleId}
        AND sva.status = 'active'
    `);

    const shipmentData = shipments.rows.map((s: any) => ({
      shipmentId: s.shipment_id as number,
      trackingNumber: s.tracking_number as string,
      status: s.status as string,
      origin: s.origin as string,
      destination: s.destination as string,
      estimatedDelivery: s.estimated_delivery as Date | undefined,
      priority: s.priority as string | undefined
    }));

    return {
      vehicleId: data.vehicle_id as number,
      vehicleLicensePlate: data.license_plate as string,
      vehicleType: data.type as string,
      vehicleModel: data.model as string,
      currentLocationId: data.current_location_id as number | undefined,
      locationName: data.location_name as string | undefined,
      latitude: data.latitude as number | undefined,
      longitude: data.longitude as number | undefined,
      formattedAddress: data.formatted_address as string | undefined,
      lastUpdated: data.last_location_update_time as Date | undefined,
      carrierName: data.carrier_name as string | undefined,
      driverId: data.driver_user_id as number | undefined,
      driverName: data.driver_name as string | undefined,
      shipments: shipmentData
    };
  } catch (error) {
    console.error('Error fetching vehicle location data:', error);
    throw new Error('Failed to get vehicle location data');
  }
}

// Function to get all vehicle locations for a carrier
export async function getAllVehicleLocations(carrierId?: number): Promise<VehicleLocation[]> {
  try {
    // First query to get all vehicles with their driver info
    const query = carrierId 
      ? sql`
        SELECT 
          cv.id as vehicle_id, 
          cv.license_plate, 
          cv.type, 
          cv.model, 
          cv.current_location_id,
          cv.last_location_update_time,
          cv.driver_id,
          c.name as carrier_name,
          l.name as location_name,
          l.lat as latitude,
          l.lng as longitude,
          l.formatted_address,
          u.id as driver_user_id,
          u.full_name as driver_name
        FROM 
          carrier_vehicles cv
        LEFT JOIN 
          carriers c ON cv.carrier_id = c.id
        LEFT JOIN 
          locations l ON cv.current_location_id = l.id
        LEFT JOIN
          users u ON cv.driver_id = u.id
        WHERE 
          cv.carrier_id = ${carrierId}
      `
      : sql`
        SELECT 
          cv.id as vehicle_id, 
          cv.license_plate, 
          cv.type, 
          cv.model, 
          cv.current_location_id,
          cv.last_location_update_time,
          cv.driver_id,
          c.name as carrier_name,
          l.name as location_name,
          l.lat as latitude,
          l.lng as longitude,
          l.formatted_address,
          u.id as driver_user_id,
          u.full_name as driver_name
        FROM 
          carrier_vehicles cv
        LEFT JOIN 
          carriers c ON cv.carrier_id = c.id
        LEFT JOIN 
          locations l ON cv.current_location_id = l.id
        LEFT JOIN
          users u ON cv.driver_id = u.id
      `;

    const vehicles = await db.execute(query);
    
    // Create basic vehicle info objects
    const vehicleLocations = vehicles.rows.map((v: any) => ({
      vehicleId: v.vehicle_id as number,
      vehicleLicensePlate: v.license_plate as string,
      vehicleType: v.type as string,
      vehicleModel: v.model as string,
      currentLocationId: v.current_location_id as number | undefined,
      locationName: v.location_name as string | undefined,
      latitude: v.latitude as number | undefined,
      longitude: v.longitude as number | undefined,
      formattedAddress: v.formatted_address as string | undefined,
      lastUpdated: v.last_location_update_time as Date | undefined,
      carrierName: v.carrier_name as string | undefined,
      driverId: v.driver_user_id as number | undefined,
      driverName: v.driver_name as string | undefined,
      shipments: [] as ShipmentInfo[]
    }));
    
    // If we have vehicles, get the shipments for each one
    if (vehicleLocations.length > 0) {
      // Construct the vehicle IDs list for our query
      const vehicleIds = vehicleLocations.map(v => v.vehicleId);
      
      // Get all active shipments for these vehicles in a single query
      const shipments = await db.execute(sql`
        SELECT 
          s.id as shipment_id,
          s.tracking_number,
          s.status,
          s.origin,
          s.destination,
          s.estimated_delivery,
          s.priority,
          sva.vehicle_id
        FROM 
          shipments s
        JOIN 
          shipment_vehicle_assignments sva ON s.id = sva.shipment_id
        WHERE 
          sva.vehicle_id IN (${vehicleIds.join(',')})
          AND sva.status = 'active'
      `);
      
      // Create a map of vehicle ID to shipments
      const shipmentsByVehicle: Record<number, ShipmentInfo[]> = {};
      
      // Process shipment data and organize by vehicle
      for (const s of shipments.rows) {
        const vehicleId = s.vehicle_id as number;
        if (!shipmentsByVehicle[vehicleId]) {
          shipmentsByVehicle[vehicleId] = [];
        }
        
        shipmentsByVehicle[vehicleId].push({
          shipmentId: s.shipment_id as number,
          trackingNumber: s.tracking_number as string,
          status: s.status as string,
          origin: s.origin as string,
          destination: s.destination as string,
          estimatedDelivery: s.estimated_delivery as Date | undefined,
          priority: s.priority as string | undefined
        });
      }
      
      // Assign shipments to each vehicle
      vehicleLocations.forEach(vehicle => {
        if (shipmentsByVehicle[vehicle.vehicleId]) {
          vehicle.shipments = shipmentsByVehicle[vehicle.vehicleId];
        }
      });
    }

    return vehicleLocations;
  } catch (error) {
    console.error('Error fetching all vehicle locations:', error);
    throw new Error('Failed to get vehicle locations');
  }
}

// Generate file exports in different formats
export function generateCSVExport(locations: VehicleLocation[]): string {
  const headers = [
    'Vehicle ID', 
    'License Plate', 
    'Type', 
    'Model', 
    'Carrier',
    'Driver ID',
    'Driver Name', 
    'Location', 
    'Latitude', 
    'Longitude', 
    'Address', 
    'Last Updated',
    'Active Shipments'
  ].join(',');

  const rows = locations.map(loc => {
    // Format shipments info for CSV
    const shipmentsInfo = loc.shipments && loc.shipments.length 
      ? `"${loc.shipments.map(s => `${s.trackingNumber} (${s.status})`).join('; ')}"`
      : 'None';
    
    return [
      loc.vehicleId,
      loc.vehicleLicensePlate,
      loc.vehicleType,
      loc.vehicleModel,
      loc.carrierName || 'N/A',
      loc.driverId || 'N/A',
      loc.driverName || 'N/A',
      loc.locationName || 'N/A',
      loc.latitude || 'N/A',
      loc.longitude || 'N/A',
      loc.formattedAddress ? `"${loc.formattedAddress.replace(/"/g, '""')}"` : 'N/A',
      loc.lastUpdated ? new Date(loc.lastUpdated).toISOString() : 'N/A',
      shipmentsInfo
    ].join(',');
  });

  return [headers, ...rows].join('\n');
}

export function generateJSONExport(locations: VehicleLocation[]): string {
  return JSON.stringify(locations, null, 2);
}

export function generateKMLExport(locations: VehicleLocation[]): string {
  let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>LogiTrack Vehicle Locations</name>
  <description>Vehicle location data exported from LogiTrack</description>`;

  // Define styles for different vehicle types
  kml += `
  <Style id="truckIcon">
    <IconStyle>
      <scale>1.0</scale>
      <Icon>
        <href>http://maps.google.com/mapfiles/kml/shapes/truck.png</href>
      </Icon>
    </IconStyle>
  </Style>
  <Style id="carIcon">
    <IconStyle>
      <scale>1.0</scale>
      <Icon>
        <href>http://maps.google.com/mapfiles/kml/shapes/cabs.png</href>
      </Icon>
    </IconStyle>
  </Style>
  <Style id="vanIcon">
    <IconStyle>
      <scale>1.0</scale>
      <Icon>
        <href>http://maps.google.com/mapfiles/kml/shapes/truck_small.png</href>
      </Icon>
    </IconStyle>
  </Style>
  <Style id="defaultIcon">
    <IconStyle>
      <scale>1.0</scale>
      <Icon>
        <href>http://maps.google.com/mapfiles/kml/pushpin/ylw-pushpin.png</href>
      </Icon>
    </IconStyle>
  </Style>`;

  // Add placemarks for each vehicle
  locations.forEach(loc => {
    if (loc.latitude && loc.longitude) {
      // Determine the style based on vehicle type
      let styleUrl;
      switch (loc.vehicleType?.toLowerCase()) {
        case 'truck':
          styleUrl = '#truckIcon';
          break;
        case 'car':
          styleUrl = '#carIcon';
          break;
        case 'van':
          styleUrl = '#vanIcon';
          break;
        default:
          styleUrl = '#defaultIcon';
      }

      kml += `
  <Placemark>
    <name>${loc.vehicleLicensePlate || `Vehicle ${loc.vehicleId}`}</name>
    <description><![CDATA[
      <strong>Vehicle ID:</strong> ${loc.vehicleId}<br/>
      <strong>License Plate:</strong> ${loc.vehicleLicensePlate || 'N/A'}<br/>
      <strong>Type:</strong> ${loc.vehicleType || 'N/A'}<br/>
      <strong>Model:</strong> ${loc.vehicleModel || 'N/A'}<br/>
      <strong>Carrier:</strong> ${loc.carrierName || 'N/A'}<br/>
      <strong>Location:</strong> ${loc.locationName || 'N/A'}<br/>
      <strong>Address:</strong> ${loc.formattedAddress || 'N/A'}<br/>
      <strong>Last Updated:</strong> ${loc.lastUpdated ? new Date(loc.lastUpdated).toLocaleString() : 'N/A'}<br/>
    ]]></description>
    <styleUrl>${styleUrl}</styleUrl>
    <Point>
      <coordinates>${loc.longitude},${loc.latitude},0</coordinates>
    </Point>
  </Placemark>`;
    }
  });

  kml += `
</Document>
</kml>`;

  return kml;
}

// Generate an HTML file with an interactive map
export function generateHTMLMapExport(locations: VehicleLocation[]): string {
  // Filter out locations without coordinates
  const validLocations = locations.filter(loc => loc.latitude && loc.longitude);
  
  if (validLocations.length === 0) {
    return `<html>
      <head>
        <title>Vehicle Locations - No Data</title>
      </head>
      <body>
        <h1>No location data available for the vehicles</h1>
      </body>
    </html>`;
  }

  // Calculate the center of the map (average of all coordinates)
  const center = validLocations.reduce(
    (acc, loc) => {
      acc.lat += loc.latitude || 0;
      acc.lng += loc.longitude || 0;
      return acc;
    },
    { lat: 0, lng: 0 }
  );
  
  center.lat /= validLocations.length;
  center.lng /= validLocations.length;

  // Generate the HTML with embedded Google Maps
  return `<!DOCTYPE html>
<html>
<head>
  <title>LogiTrack Vehicle Locations</title>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
    #map { height: 500px; width: 100%; }
    .info-container { padding: 20px; }
    table { border-collapse: collapse; width: 100%; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
    tr:nth-child(even) { background-color: #f9f9f9; }
    .header { background-color: #4a5568; color: white; padding: 15px 20px; }
    h1 { margin: 0; font-size: 24px; }
    .export-date { font-size: 14px; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>LogiTrack Vehicle Locations</h1>
    <div class="export-date">Exported on: ${new Date().toLocaleString()}</div>
  </div>

  <div id="map"></div>
  
  <div class="info-container">
    <h2>Vehicle Details</h2>
    <table>
      <thead>
        <tr>
          <th>Vehicle ID</th>
          <th>License Plate</th>
          <th>Type</th>
          <th>Model</th>
          <th>Carrier</th>
          <th>Address</th>
          <th>Last Updated</th>
        </tr>
      </thead>
      <tbody>
        ${validLocations.map(loc => `
          <tr>
            <td>${loc.vehicleId}</td>
            <td>${loc.vehicleLicensePlate || 'N/A'}</td>
            <td>${loc.vehicleType || 'N/A'}</td>
            <td>${loc.vehicleModel || 'N/A'}</td>
            <td>${loc.carrierName || 'N/A'}</td>
            <td>${loc.formattedAddress || 'N/A'}</td>
            <td>${loc.lastUpdated ? new Date(loc.lastUpdated).toLocaleString() : 'N/A'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <script>
    function initMap() {
      const center = { lat: ${center.lat}, lng: ${center.lng} };
      const map = new google.maps.Map(document.getElementById('map'), {
        zoom: 5,
        center: center
      });

      const vehicles = ${JSON.stringify(validLocations)};
      const infoWindow = new google.maps.InfoWindow();
      
      vehicles.forEach(vehicle => {
        if (vehicle.latitude && vehicle.longitude) {
          const position = { lat: vehicle.latitude, lng: vehicle.longitude };
          
          // Customize icon based on vehicle type
          let icon = {
            url: 'http://maps.google.com/mapfiles/kml/pushpin/ylw-pushpin.png',
            scaledSize: new google.maps.Size(32, 32)
          };
          
          if (vehicle.vehicleType) {
            const type = vehicle.vehicleType.toLowerCase();
            if (type.includes('truck')) {
              icon.url = 'http://maps.google.com/mapfiles/kml/shapes/truck.png';
            } else if (type.includes('car')) {
              icon.url = 'http://maps.google.com/mapfiles/kml/shapes/cabs.png';
            } else if (type.includes('van')) {
              icon.url = 'http://maps.google.com/mapfiles/kml/shapes/truck_small.png';
            }
          }
          
          const marker = new google.maps.Marker({
            position: position,
            map: map,
            title: vehicle.vehicleLicensePlate || \`Vehicle \${vehicle.vehicleId}\`,
            icon: icon
          });
          
          marker.addListener('click', () => {
            const content = \`
              <div style="padding: 10px;">
                <h3>\${vehicle.vehicleLicensePlate || \`Vehicle \${vehicle.vehicleId}\`}</h3>
                <p><strong>Type:</strong> \${vehicle.vehicleType || 'N/A'}</p>
                <p><strong>Model:</strong> \${vehicle.vehicleModel || 'N/A'}</p>
                <p><strong>Carrier:</strong> \${vehicle.carrierName || 'N/A'}</p>
                <p><strong>Location:</strong> \${vehicle.locationName || 'N/A'}</p>
                <p><strong>Address:</strong> \${vehicle.formattedAddress || 'N/A'}</p>
                <p><strong>Last Updated:</strong> \${vehicle.lastUpdated ? new Date(vehicle.lastUpdated).toLocaleString() : 'N/A'}</p>
              </div>
            \`;
            
            infoWindow.setContent(content);
            infoWindow.open(map, marker);
          });
        }
      });
    }
  </script>
  
  <!-- Replace YOUR_API_KEY with an actual API key as parameter to the script -->
  <script async defer src="https://maps.googleapis.com/maps/api/js?callback=initMap"></script>
</body>
</html>`;
}