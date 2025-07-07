import { VehicleLocation, ShipmentInfo } from './vehicle-location-export';
import { getGoogleMapsApiKey } from '../config';

/**
 * Enhanced KML export with driver and shipment information
 */
export function generateEnhancedKMLExport(locations: VehicleLocation[]): string {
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
              ${s.priority ? `Priority: ${s.priority}` : ''}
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
 * Enhanced HTML map export with driver and shipment information
 */
export async function generateEnhancedHTMLMapExport(locations: VehicleLocation[]): Promise<string> {
  // Get Google Maps API key from configuration
  const googleMapsApiKey = await getGoogleMapsApiKey();
  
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
              ${shipment.priority ? `<strong>Priority:</strong> ${shipment.priority}` : ''}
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