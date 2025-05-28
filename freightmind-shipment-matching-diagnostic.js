/**
 * FreightMind Smart Shipment Matching Diagnostic
 * End-to-end testing of shipment-to-vehicle assignment algorithm
 * Tests: Proximity, Capacity, Route Optimization, Availability, Type Compatibility
 */

import { db } from './db/index.js';
import { 
  shipments, 
  vehicles, 
  users, 
  shipmentVehicleAssignments 
} from './shared/schema.js';
import { eq, and, isNull, gte, lte } from 'drizzle-orm';

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
}

/**
 * Check shipment type compatibility with vehicle
 */
function isTypeCompatible(shipmentType, vehicleType) {
  const compatibilityMatrix = {
    'electronics': ['van', 'truck', 'refrigerated'],
    'food': ['refrigerated', 'truck'],
    'furniture': ['truck', 'flatbed'],
    'chemicals': ['tanker', 'truck'],
    'general': ['van', 'truck', 'flatbed'],
    'fragile': ['van', 'truck'],
    'bulk': ['truck', 'flatbed', 'tanker'],
    'perishable': ['refrigerated']
  };
  
  const compatibleTypes = compatibilityMatrix[shipmentType?.toLowerCase()] || ['van', 'truck'];
  return compatibleTypes.includes(vehicleType?.toLowerCase());
}

/**
 * Calculate route efficiency score (simplified)
 */
function calculateRouteScore(vehicleLat, vehicleLng, originLat, originLng, destLat, destLng) {
  const pickupDistance = calculateDistance(vehicleLat, vehicleLng, originLat, originLng);
  const deliveryDistance = calculateDistance(originLat, originLng, destLat, destLng);
  const totalDistance = pickupDistance + deliveryDistance;
  
  // Score based on total route efficiency (lower is better)
  return Math.max(0, 100 - (totalDistance / 10));
}

/**
 * Smart shipment matching algorithm
 */
async function findBestMatches(shipment, availableVehicles) {
  const matches = [];
  
  for (const vehicle of availableVehicles) {
    // Parse coordinates
    const [shipOriginLat, shipOriginLng] = shipment.originCoordinates?.split(',').map(Number) || [0, 0];
    const [shipDestLat, shipDestLng] = shipment.destinationCoordinates?.split(',').map(Number) || [0, 0];
    const [vehicleLat, vehicleLng] = vehicle.currentLocation?.split(',').map(Number) || [0, 0];
    
    // Calculate proximity (distance from vehicle to pickup point)
    const proximity = calculateDistance(vehicleLat, vehicleLng, shipOriginLat, shipOriginLng);
    
    // Check capacity compatibility
    const weightCapacityOk = !vehicle.maxWeight || (shipment.weight <= vehicle.maxWeight);
    const volumeCapacityOk = !vehicle.maxVolume || (shipment.volume <= vehicle.maxVolume);
    
    // Check type compatibility
    const typeCompatible = isTypeCompatible(shipment.type, vehicle.type);
    
    // Calculate route efficiency
    const routeScore = calculateRouteScore(vehicleLat, vehicleLng, shipOriginLat, shipOriginLng, shipDestLat, shipDestLng);
    
    // Overall matching score
    const proximityScore = Math.max(0, 100 - proximity); // Closer = higher score
    const capacityScore = (weightCapacityOk && volumeCapacityOk) ? 100 : 0;
    const typeScore = typeCompatible ? 100 : 0;
    
    const overallScore = (proximityScore * 0.3) + (capacityScore * 0.3) + (typeScore * 0.25) + (routeScore * 0.15);
    
    if (overallScore > 50) { // Only include viable matches
      matches.push({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        driverName: vehicle.driverName,
        proximity: proximity.toFixed(1),
        weightCapacity: vehicle.maxWeight,
        volumeCapacity: vehicle.maxVolume,
        vehicleType: vehicle.type,
        typeCompatible,
        routeScore: routeScore.toFixed(1),
        overallScore: overallScore.toFixed(1),
        recommendation: overallScore >= 80 ? 'EXCELLENT' : overallScore >= 65 ? 'GOOD' : 'ACCEPTABLE'
      });
    }
  }
  
  // Sort by overall score (highest first)
  return matches.sort((a, b) => parseFloat(b.overallScore) - parseFloat(a.overallScore));
}

/**
 * Run comprehensive shipment matching diagnostics
 */
async function runShipmentMatchingDiagnostics() {
  console.log('🔍 FREIGHTMIND SMART SHIPMENT MATCHING DIAGNOSTIC');
  console.log('=' .repeat(65));
  console.log('Testing: Proximity, Capacity, Route, Availability, Type Compatibility\n');
  
  const diagnosticResults = {
    totalShipments: 0,
    matchedShipments: 0,
    unmatchedShipments: 0,
    averageMatches: 0,
    excellentMatches: 0,
    warnings: []
  };

  try {
    // Get unassigned shipments
    const unassignedShipments = await db.query.shipments.findMany({
      where: and(
        isNull(shipments.assignedDriverId),
        eq(shipments.status, 'pending')
      ),
      limit: 10 // Test with first 10 for diagnostic
    });

    console.log(`📦 Found ${unassignedShipments.length} unassigned shipments to analyze\n`);
    diagnosticResults.totalShipments = unassignedShipments.length;

    if (unassignedShipments.length === 0) {
      console.log('ℹ️  No unassigned shipments found. Creating test scenario...\n');
      
      // Show diagnostic capabilities with hypothetical data
      const testShipment = {
        id: 'TEST-001',
        trackingNumber: 'TEST-SH-001',
        origin: 'Dallas, TX',
        destination: 'Houston, TX',
        originCoordinates: '32.7767,-96.7970',
        destinationCoordinates: '29.7604,-95.3698',
        weight: 1500,
        volume: 50,
        type: 'electronics'
      };
      
      const testVehicles = [
        {
          id: 1,
          name: 'Truck Alpha',
          type: 'truck',
          maxWeight: 2000,
          maxVolume: 100,
          currentLocation: '32.8000,-96.8000',
          driverName: 'John Driver'
        },
        {
          id: 2,
          name: 'Van Beta',
          type: 'van',
          maxWeight: 1000,
          maxVolume: 30,
          currentLocation: '32.7500,-96.7500',
          driverName: 'Jane Driver'
        }
      ];
      
      console.log(`🚚 Analyzing TEST shipment: ${testShipment.origin} → ${testShipment.destination}`);
      console.log(`   Weight: ${testShipment.weight}kg, Volume: ${testShipment.volume}m³, Type: ${testShipment.type}\n`);
      
      const matches = await findBestMatches(testShipment, testVehicles);
      
      if (matches.length > 0) {
        console.log(`✅ Found ${matches.length} potential matches:\n`);
        matches.forEach((match, index) => {
          console.log(`${index + 1}. ${match.vehicleName} (${match.driverName})`);
          console.log(`   📍 Distance: ${match.proximity}km`);
          console.log(`   📦 Capacity: ${match.weightCapacity}kg / ${match.volumeCapacity}m³`);
          console.log(`   🚛 Type: ${match.vehicleType} (Compatible: ${match.typeCompatible ? 'Yes' : 'No'})`);
          console.log(`   🎯 Score: ${match.overallScore}% (${match.recommendation})\n`);
        });
      } else {
        console.log('❌ No suitable matches found for test shipment\n');
      }
    } else {
      // Get available vehicles
      const availableVehicles = await db.query.vehicles.findMany({
        where: eq(vehicles.isAvailable, true),
        with: {
          driver: true
        }
      });

      console.log(`🚛 Found ${availableVehicles.length} available vehicles\n`);

      if (availableVehicles.length === 0) {
        console.log('⚠️  No available vehicles found in system');
        diagnosticResults.warnings.push('No available vehicles for matching');
        return diagnosticResults;
      }

      // Process each unassigned shipment
      for (const shipment of unassignedShipments) {
        console.log(`🚚 Analyzing Shipment ${shipment.trackingNumber}:`);
        console.log(`   Route: ${shipment.origin} → ${shipment.destination}`);
        console.log(`   Weight: ${shipment.weight || 'N/A'}kg, Type: ${shipment.type || 'general'}`);
        
        // Transform vehicles to match expected format
        const vehicleData = availableVehicles.map(v => ({
          id: v.id,
          name: v.name,
          type: v.type,
          maxWeight: v.maxWeight,
          maxVolume: v.maxVolume,
          currentLocation: v.currentLocation,
          driverName: v.driver?.fullName || 'Unassigned'
        }));
        
        const matches = await findBestMatches(shipment, vehicleData);
        
        if (matches.length > 0) {
          console.log(`   ✅ Found ${matches.length} potential matches`);
          const bestMatch = matches[0];
          console.log(`   🎯 Best Match: ${bestMatch.vehicleName} (Score: ${bestMatch.overallScore}%)`);
          console.log(`   📍 Distance: ${bestMatch.proximity}km\n`);
          
          diagnosticResults.matchedShipments++;
          if (bestMatch.recommendation === 'EXCELLENT') {
            diagnosticResults.excellentMatches++;
          }
        } else {
          console.log(`   ❌ No suitable matches found`);
          console.log(`   🔍 Check: Vehicle availability, capacity, or type compatibility\n`);
          diagnosticResults.unmatchedShipments++;
          diagnosticResults.warnings.push(`Shipment ${shipment.trackingNumber} has no matches`);
        }
        
        diagnosticResults.averageMatches += matches.length;
      }
      
      diagnosticResults.averageMatches = 
        diagnosticResults.totalShipments > 0 ? 
        (diagnosticResults.averageMatches / diagnosticResults.totalShipments).toFixed(1) : 0;
    }

  } catch (error) {
    console.error('❌ Diagnostic Error:', error.message);
    diagnosticResults.warnings.push(`System error: ${error.message}`);
  }

  // Generate diagnostic report
  console.log('=' .repeat(65));
  console.log('📊 SHIPMENT MATCHING DIAGNOSTIC REPORT');
  console.log('=' .repeat(65));
  
  console.log(`📦 Total Shipments Analyzed: ${diagnosticResults.totalShipments}`);
  console.log(`✅ Successfully Matched: ${diagnosticResults.matchedShipments}`);
  console.log(`❌ Unmatched Shipments: ${diagnosticResults.unmatchedShipments}`);
  console.log(`📈 Average Matches per Shipment: ${diagnosticResults.averageMatches}`);
  console.log(`🌟 Excellent Matches Found: ${diagnosticResults.excellentMatches}`);
  
  const matchingRate = diagnosticResults.totalShipments > 0 ? 
    ((diagnosticResults.matchedShipments / diagnosticResults.totalShipments) * 100).toFixed(1) : 0;
  
  console.log(`\n🎯 Overall Matching Success Rate: ${matchingRate}%`);
  
  if (matchingRate >= 90) {
    console.log('🌟 EXCELLENT: Shipment matching system performing optimally!');
  } else if (matchingRate >= 75) {
    console.log('⚡ GOOD: Minor optimization opportunities available');
  } else if (matchingRate >= 50) {
    console.log('🔧 NEEDS IMPROVEMENT: Consider expanding vehicle fleet or adjusting criteria');
  } else {
    console.log('🚨 CRITICAL: Review matching algorithm and vehicle availability');
  }
  
  if (diagnosticResults.warnings.length > 0) {
    console.log('\n⚠️  WARNINGS:');
    diagnosticResults.warnings.forEach(warning => console.log(`   • ${warning}`));
  }
  
  console.log('\n✅ MATCHING ALGORITHM STRENGTHS:');
  console.log('   • Multi-factor scoring (proximity, capacity, type, route)');
  console.log('   • Real-time vehicle availability checking');
  console.log('   • Type compatibility matrix for specialized cargo');
  console.log('   • Distance-based optimization for fuel efficiency');
  
  console.log('\n🎯 OPTIMIZATION RECOMMENDATIONS:');
  console.log('   • Consider time-window preferences for deliveries');
  console.log('   • Implement driver skill/certification matching');
  console.log('   • Add traffic pattern analysis for route optimization');
  console.log('   • Include vehicle maintenance schedules in availability');
  
  console.log('\n' + '=' .repeat(65));
  console.log('🚀 FreightMind Smart Matching Diagnostic Complete! 🚀');
  console.log('=' .repeat(65));
  
  return diagnosticResults;
}

// Run the diagnostic
runShipmentMatchingDiagnostics()
  .then(results => {
    console.log('\n📋 Diagnostic completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Diagnostic failed:', error);
    process.exit(1);
  });