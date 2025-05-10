import { db } from '../../db';
import { eq, desc, and } from 'drizzle-orm';
import { 
  shipmentLocationUpdates, 
  carrierVehicles, 
  carriers, 
  users, 
  shipments, 
  locations 
} from '@shared/schema';
import { getGoogleMapsApiKey } from '../config';

export interface ShipmentInfo {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  shipmentType?: string;
  estimatedDelivery?: string | null;
}

export interface VehicleLocation {
  vehicleId: number;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  formattedAddress: string | null;
  lastUpdated: Date | null;
  vehicleLicensePlate: string | null;
  vehicleType: string | null;
  vehicleModel: string | null;
  vehicleCapacity: number | null;
  driverId: number | null;
  driverName: string | null;
  driverPhone: string | null;
  carrierId: number | null;
  carrierName: string | null;
  shipments?: ShipmentInfo[];
}

/**
 * Retrieves location data for all vehicles, optionally filtered by carrier
 * 
 * @param carrierId Optional carrier ID to filter by
 * @returns Array of vehicle location data
 */
export async function getAllVehicleLocations(carrierId?: number): Promise<VehicleLocation[]> {
  try {
    // Get all vehicles
    let vehiclesQuery = db.select({
      id: carrierVehicles.id,
      carrierId: carrierVehicles.carrierId,
      type: carrierVehicles.type,
      model: carrierVehicles.model,
      licensePlate: carrierVehicles.licensePlate,
      capacity: carrierVehicles.capacity,
      adminUserId: carrierVehicles.adminUserId,
      lastLocationUpdateTime: carrierVehicles.lastLocationUpdateTime,
      currentLocationId: carrierVehicles.currentLocationId
    })
    .from(carrierVehicles)
    .where(carrierId ? eq(carrierVehicles.carrierId, carrierId) : undefined);
    
    const vehiclesData = await vehiclesQuery;
    
    if (!vehiclesData || vehiclesData.length === 0) {
      return [];
    }
    
    // Get detailed location data for each vehicle
    const promises = vehiclesData.map(vehicle => getVehicleLocationData(vehicle.id));
    const locations = await Promise.all(promises);
    
    return locations.filter(Boolean) as VehicleLocation[];
  } catch (error) {
    console.error('Error fetching all vehicle locations:', error);
    return [];
  }
}

/**
 * Gets detailed location data for a specific vehicle
 * 
 * @param vehicleId The ID of the vehicle
 * @returns Vehicle location data or null if not found
 */
export async function getVehicleLocationData(vehicleId: number): Promise<VehicleLocation | null> {
  try {
    // Get vehicle data
    const [vehicleData] = await db.select({
      id: carrierVehicles.id,
      type: carrierVehicles.type,
      model: carrierVehicles.model,
      licensePlate: carrierVehicles.licensePlate,
      capacity: carrierVehicles.capacity,
      carrierId: carrierVehicles.carrierId,
      adminUserId: carrierVehicles.adminUserId,
      lastLocationUpdateTime: carrierVehicles.lastLocationUpdateTime,
      currentLocationId: carrierVehicles.currentLocationId
    })
    .from(carrierVehicles)
    .where(eq(carrierVehicles.id, vehicleId));
    
    if (!vehicleData) {
      return null;
    }
    
    // Get the most recent location data from shipment location updates
    const [locationUpdate] = await db.select({
      latitude: shipmentLocationUpdates.latitude,
      longitude: shipmentLocationUpdates.longitude,
      timestamp: shipmentLocationUpdates.timestamp,
      userId: shipmentLocationUpdates.userId
    })
    .from(shipmentLocationUpdates)
    .where(eq(shipmentLocationUpdates.vehicleId, vehicleId))
    .orderBy(desc(shipmentLocationUpdates.timestamp))
    .limit(1);
    
    // Get location data from locations table if available
    let locationData = null;
    if (vehicleData.currentLocationId) {
      const [location] = await db.select({
        name: locations.name,
        formattedAddress: locations.address
      })
      .from(locations)
      .where(eq(locations.id, vehicleData.currentLocationId));
      
      locationData = location;
    }
    
    // Get carrier data if available
    let carrierData = null;
    if (vehicleData.carrierId) {
      const [carrier] = await db.select({
        id: carriers.id,
        name: carriers.name
      })
      .from(carriers)
      .where(eq(carriers.id, vehicleData.carrierId));
      
      carrierData = carrier;
    }
    
    // Get driver data if available (using admin user as driver)
    let driverData = null;
    if (vehicleData.adminUserId) {
      const [driver] = await db.select({
        id: users.id,
        username: users.username,
        fullName: users.fullName
      })
      .from(users)
      .where(eq(users.id, vehicleData.adminUserId));
      
      driverData = driver;
    }
    
    // Check if there are any shipments actively associated with this vehicle
    // This query would need to be adjusted based on how shipments are associated with vehicles
    // For now, we'll just fetch recent shipments as an example
    const activeShipments = await db.select({
      id: shipments.id,
      trackingNumber: shipments.trackingNumber,
      origin: shipments.origin,
      destination: shipments.destination,
      status: shipments.status,
      shipmentType: shipments.shipmentType,
      estimatedDelivery: shipments.estimatedDelivery
    })
    .from(shipments)
    .where(
      eq(shipments.isDeleted, false)
    )
    .limit(3);
    
    // Get latitude and longitude either from location update or from the current location
    let latitude = null;
    let longitude = null;
    let lastUpdated = null;
    
    if (locationUpdate) {
      latitude = locationUpdate.latitude;
      longitude = locationUpdate.longitude;
      lastUpdated = locationUpdate.timestamp;
    }
    
    // Combine all the data
    return {
      vehicleId: vehicleData.id,
      latitude: latitude,
      longitude: longitude,
      locationName: locationData?.name || null,
      formattedAddress: locationData?.formattedAddress || null,
      lastUpdated: lastUpdated || vehicleData.lastLocationUpdateTime || null,
      vehicleLicensePlate: vehicleData.licensePlate || null,
      vehicleType: vehicleData.type || null,
      vehicleModel: vehicleData.model || null,
      vehicleCapacity: vehicleData.capacity || null,
      driverId: vehicleData.adminUserId || null,
      driverName: driverData ? driverData.fullName : null,
      driverPhone: null, // phone not available in users table
      carrierId: vehicleData.carrierId || null,
      carrierName: carrierData ? carrierData.name : null,
      shipments: activeShipments.length > 0 ? activeShipments : undefined
    };
  } catch (error) {
    console.error(`Error fetching location data for vehicle ${vehicleId}:`, error);
    return null;
  }
}

/**
 * Generates a CSV export of vehicle location data
 * 
 * @param locations Array of vehicle location data to export
 * @returns CSV formatted string
 */
export function generateCSVExport(locations: VehicleLocation[]): string {
  // Define CSV headers
  const headers = [
    'Vehicle ID',
    'License Plate',
    'Type',
    'Model',
    'Carrier',
    'Driver',
    'Latitude',
    'Longitude',
    'Location',
    'Address',
    'Last Updated',
    'Active Shipments'
  ];
  
  // Format the CSV rows
  const rows = locations.map(loc => {
    // Format the shipments information
    const shipmentInfo = loc.shipments && loc.shipments.length > 0
      ? loc.shipments.map(s => `${s.trackingNumber} (${s.origin} -> ${s.destination})`).join('; ')
      : 'None';
    
    return [
      loc.vehicleId,
      loc.vehicleLicensePlate || 'N/A',
      loc.vehicleType || 'N/A',
      loc.vehicleModel || 'N/A',
      loc.carrierName || 'N/A',
      loc.driverName || 'Not assigned',
      loc.latitude || 'N/A',
      loc.longitude || 'N/A',
      loc.locationName || 'N/A',
      loc.formattedAddress || 'N/A',
      loc.lastUpdated ? new Date(loc.lastUpdated).toISOString() : 'N/A',
      shipmentInfo
    ];
  });
  
  // Combine headers and rows
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
}

/**
 * Generates a JSON export of vehicle location data
 * 
 * @param locations Array of vehicle location data to export
 * @returns JSON string
 */
export function generateJSONExport(locations: VehicleLocation[]): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    application: 'FreightMind',
    vehicleLocations: locations.map(loc => ({
      vehicleId: loc.vehicleId,
      vehicleInfo: {
        licensePlate: loc.vehicleLicensePlate || null,
        type: loc.vehicleType || null,
        model: loc.vehicleModel || null,
        capacity: loc.vehicleCapacity || null
      },
      carrier: loc.carrierName || null,
      driver: loc.driverName ? {
        name: loc.driverName,
        phone: loc.driverPhone || null,
        id: loc.driverId
      } : null,
      location: {
        latitude: loc.latitude,
        longitude: loc.longitude,
        name: loc.locationName || null,
        address: loc.formattedAddress || null,
        lastUpdated: loc.lastUpdated ? new Date(loc.lastUpdated).toISOString() : null
      },
      shipments: loc.shipments || []
    }))
  };
  
  return JSON.stringify(exportData, null, 2);
}

/**
 * Generates a KML export of vehicle location data
 * 
 * @param locations Array of vehicle location data to export
 * @returns KML formatted string
 */
export function generateKMLExport(locations: VehicleLocation[]): string {
  let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>FreightMind Vehicle Locations</name>
  <description>Vehicle location data exported from FreightMind</description>`;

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

      // Format shipments for KML description
      let shipmentsHtml = '';
      if (loc.shipments && loc.shipments.length > 0) {
        shipmentsHtml = `
        <strong>Active Shipments:</strong><br/>
        <ul>
          ${loc.shipments.map(s => `
            <li>
              <strong>${s.trackingNumber}</strong> (${s.status})<br/>
              From: ${s.origin}<br/>
              To: ${s.destination}<br/>
              ${s.estimatedDelivery ? `Est. Delivery: ${new Date(s.estimatedDelivery).toLocaleString()}<br/>` : ''}
              ${s.shipmentType ? `Type: ${s.shipmentType}` : ''}
            </li>
          `).join('')}
        </ul>`;
      } else {
        shipmentsHtml = '<strong>Active Shipments:</strong> None<br/>';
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
      <strong>Driver:</strong> ${loc.driverName || 'Not assigned'}<br/>
      <strong>Location:</strong> ${loc.locationName || 'N/A'}<br/>
      <strong>Address:</strong> ${loc.formattedAddress || 'N/A'}<br/>
      <strong>Last Updated:</strong> ${loc.lastUpdated ? new Date(loc.lastUpdated).toLocaleString() : 'N/A'}<br/>
      ${shipmentsHtml}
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

/**
 * Generates an HTML map export of vehicle location data
 * 
 * @param locations Array of vehicle location data to export
 * @returns HTML document as string
 */
export async function generateHTMLMapExport(locations: VehicleLocation[]): Promise<string> {
  // Get Google Maps API key from configuration
  const googleMapsApiKey = await getGoogleMapsApiKey();
  
  // Filter out locations without coordinates
  const validLocations = locations.filter(loc => loc.latitude && loc.longitude);
  
  if (validLocations.length === 0) {
    return `<html>
      <head>
        <title>FreightMind - No Location Data</title>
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
  <title>FreightMind Vehicle Locations</title>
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
    .shipment-list { margin-top: 10px; }
    .shipment-item { background-color: #f8f9fa; border-left: 3px solid #4299e1; padding: 8px; margin-bottom: 5px; }
    .driver-info { color: #2c7a7b; font-weight: bold; }
    .freightmind-logo { font-weight: bold; background: linear-gradient(to right, #4a5568, #2d3748); -webkit-background-clip: text; color: transparent; }
  </style>
</head>
<body>
  <div class="header">
    <h1><span class="freightmind-logo">FreightMind</span> Vehicle Locations</h1>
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
          <th>Driver</th>
          <th>Location</th>
          <th>Shipments</th>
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
            <td>${loc.driverName || 'Not assigned'}</td>
            <td>${loc.formattedAddress || 'N/A'}</td>
            <td>${loc.shipments && loc.shipments.length 
              ? `${loc.shipments.length} shipment(s)` 
              : 'None'}</td>
            <td>${loc.lastUpdated ? new Date(loc.lastUpdated).toLocaleString() : 'N/A'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    ${validLocations.some(loc => loc.shipments && loc.shipments.length > 0) ? `
    <h2>Active Shipments</h2>
    <div class="shipment-list">
      ${validLocations.filter(loc => loc.shipments && loc.shipments.length > 0).map(loc => `
        <div class="vehicle-shipments">
          <h3>Vehicle: ${loc.vehicleLicensePlate || `ID: ${loc.vehicleId}`} 
          ${loc.driverName ? `<span class="driver-info">(Driver: ${loc.driverName})</span>` : ''}</h3>
          ${loc.shipments?.map(shipment => `
            <div class="shipment-item">
              <strong>Tracking #: ${shipment.trackingNumber}</strong> (${shipment.status})<br>
              <strong>Route:</strong> ${shipment.origin} → ${shipment.destination}<br>
              ${shipment.estimatedDelivery ? `<strong>Est. Delivery:</strong> ${new Date(shipment.estimatedDelivery).toLocaleString()}<br>` : ''}
              ${shipment.shipmentType ? `<strong>Type:</strong> ${shipment.shipmentType}` : ''}
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
    ` : ''}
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
          
          // Build shipment info for info window
          let shipmentInfo = '';
          if (vehicle.shipments && vehicle.shipments.length > 0) {
            shipmentInfo = '<strong>Active Shipments:</strong><ul>';
            vehicle.shipments.forEach(shipment => {
              shipmentInfo += \`
                <li>
                  <strong>\${shipment.trackingNumber}</strong> (\${shipment.status})<br>
                  \${shipment.origin} → \${shipment.destination}
                </li>
              \`;
            });
            shipmentInfo += '</ul>';
          } else {
            shipmentInfo = '<strong>Active Shipments:</strong> None';
          }
          
          marker.addListener('click', () => {
            const content = \`
              <div style="padding: 10px; max-width: 300px;">
                <h3>\${vehicle.vehicleLicensePlate || \`Vehicle \${vehicle.vehicleId}\`}</h3>
                <p><strong>Type:</strong> \${vehicle.vehicleType || 'N/A'}</p>
                <p><strong>Model:</strong> \${vehicle.vehicleModel || 'N/A'}</p>
                <p><strong>Carrier:</strong> \${vehicle.carrierName || 'N/A'}</p>
                <p><strong>Driver:</strong> \${vehicle.driverName || 'Not assigned'}</p>
                <p><strong>Location:</strong> \${vehicle.locationName || 'N/A'}</p>
                <p><strong>Address:</strong> \${vehicle.formattedAddress || 'N/A'}</p>
                <p><strong>Last Updated:</strong> \${vehicle.lastUpdated ? new Date(vehicle.lastUpdated).toLocaleString() : 'N/A'}</p>
                <div>\${shipmentInfo}</div>
              </div>
            \`;
            
            infoWindow.setContent(content);
            infoWindow.open(map, marker);
          });
        }
      });
    }
  </script>
  
  <script async defer src="https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&callback=initMap"></script>
</body>
</html>`;
}