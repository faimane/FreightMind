import { db } from '@db';
import { carriers, carrierVehicles, freightMatches, shipments, locations } from '@shared/schema';
import { eq, gt, lt, between, and, or, not, isNull, desc, asc, sql } from 'drizzle-orm';
import anthropic from '@anthropic-ai/sdk';

// Initialize Anthropic client
const anthropicClient = new anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// The newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const CLAUDE_MODEL = 'claude-3-7-sonnet-20250219';

/**
 * Interface for freight matching parameters
 */
interface MatchingParams {
  shipmentId: number;
  origin?: string;
  destination?: string;
  shipmentType?: string;
  weight?: number;
  dimensions?: string;
  estimatedDelivery?: Date;
  specialRequirements?: string[];
  maxResults?: number;
}

/**
 * Interface for carrier search parameters
 */
interface CarrierSearchParams {
  serviceTypes?: string[];
  specialities?: string[];
  availabilityStatus?: string;
  minRating?: number;
  locationId?: number;
  maxDistance?: number; // in km
  isVerified?: boolean;
}

/**
 * Score for carrier-shipment matches
 */
interface MatchScore {
  carrierId: number;
  shipmentId: number;
  score: number;
  reasons: string[];
}

/**
 * Get suitable carriers for a shipment based on various criteria
 */
export async function findSuitableCarriers(params: MatchingParams): Promise<any[]> {
  try {
    // Get shipment details
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, params.shipmentId),
      with: {
        originLocation: true,
        destinationLocation: true,
      }
    });

    if (!shipment) {
      throw new Error(`Shipment not found with id: ${params.shipmentId}`);
    }

    // Construct the query for carriers
    let conditions = and(
      eq(carriers.isActive, true),
      eq(carriers.availabilityStatus, 'available')
    );
    
    // Add filter for service types that match the shipment type (if available)
    if (shipment.shipmentType) {
      conditions = and(
        conditions,
        sql`${carriers.serviceTypes}::text ILIKE ${'%' + shipment.shipmentType + '%'}`
      );
    }
    
    // Execute the query with all conditions
    const matchingCarriers = await db.select()
      .from(carriers)
      .where(conditions)
      .orderBy(desc(carriers.ratingAverage))
      .execute();

    // Calculate match scores
    const carrierScores: MatchScore[] = await Promise.all(
      matchingCarriers.map(async carrier => {
        const score = await calculateMatchScore(carrier, shipment);
        return score;
      })
    );

    // Sort by score and limit results
    const sortedMatches = carrierScores
      .sort((a, b) => b.score - a.score)
      .slice(0, params.maxResults || 10);

    // Get detailed carrier info for the best matches
    const detailedMatches = await Promise.all(
      sortedMatches.map(async match => {
        const carrier = matchingCarriers.find(c => c.id === match.carrierId);
        const vehicles = await db.query.carrierVehicles.findMany({
          where: and(
            eq(carrierVehicles.carrierId, match.carrierId),
            eq(carrierVehicles.status, 'active')
          )
        });

        return {
          matchScore: match.score,
          matchReasons: match.reasons,
          carrier,
          vehicles: vehicles || [],
        };
      })
    );

    return detailedMatches;
  } catch (error) {
    console.error('Error finding suitable carriers:', error);
    throw error;
  }
}

/**
 * Calculate a match score between a carrier and a shipment
 */
async function calculateMatchScore(carrier: any, shipment: any): Promise<MatchScore> {
  const reasons: string[] = [];
  let score = 50; // Base score

  // Service type match
  if (carrier.serviceTypes && shipment.shipmentType) {
    try {
      const serviceTypes = JSON.parse(carrier.serviceTypes);
      if (Array.isArray(serviceTypes) && serviceTypes.includes(shipment.shipmentType)) {
        score += 15;
        reasons.push(`Carrier provides ${shipment.shipmentType} service`);
      }
    } catch (e) {
      // Handle parsing error, maybe the serviceTypes is not a valid JSON
      console.warn('Error parsing service types:', e);
    }
  }

  // Rating bonus
  if (carrier.ratingAverage && carrier.ratingAverage > 0) {
    const ratingBonus = Math.min(carrier.ratingAverage * 3, 15);
    score += ratingBonus;
    if (carrier.ratingAverage >= 4.5) {
      reasons.push('Carrier has excellent ratings');
    } else if (carrier.ratingAverage >= 4.0) {
      reasons.push('Carrier has good ratings');
    }
  }

  // Verification bonus
  if (carrier.isVerified) {
    score += 10;
    reasons.push('Carrier is verified');
  }

  // Location proximity if we have the data
  if (carrier.basedLocationId && shipment.originLocationId) {
    try {
      const basedLocation = await db.query.locations.findFirst({
        where: eq(locations.id, carrier.basedLocationId)
      });
      
      const originLocation = await db.query.locations.findFirst({
        where: eq(locations.id, shipment.originLocationId)
      });

      if (basedLocation && originLocation) {
        const distance = calculateDistance(
          basedLocation.lat,
          basedLocation.lng,
          originLocation.lat,
          originLocation.lng
        );

        // Closer carriers get a higher score
        if (distance < 50) {
          score += 15;
          reasons.push('Carrier is very close to shipment origin');
        } else if (distance < 150) {
          score += 10;
          reasons.push('Carrier is relatively close to shipment origin');
        } else if (distance < 300) {
          score += 5;
          reasons.push('Carrier is within reasonable distance to shipment origin');
        }
      }
    } catch (e) {
      console.warn('Error calculating location proximity:', e);
    }
  }

  // Check for specialties that might be relevant
  if (carrier.specialities && shipment.notes) {
    try {
      const specialities = JSON.parse(carrier.specialities);
      
      // Check if any of the specialties are mentioned in the shipment notes
      if (Array.isArray(specialities)) {
        const matchingSpecialities = specialities.filter(
          specialty => shipment.notes.toLowerCase().includes(specialty.toLowerCase())
        );
        
        if (matchingSpecialities.length > 0) {
          score += 10;
          reasons.push(`Carrier specializes in: ${matchingSpecialities.join(', ')}`);
        }
      }
    } catch (e) {
      console.warn('Error parsing specialities:', e);
    }
  }

  // Check carrier fleet size - larger fleets might be more reliable for certain shipments
  if (carrier.fleetSize && carrier.fleetSize > 10 && (shipment.shipmentType === 'express' || shipment.shipmentType === 'priority')) {
    score += 5;
    reasons.push('Carrier has a large fleet suitable for express/priority shipments');
  }

  // Cap the score at 100
  score = Math.min(score, 100);

  return {
    carrierId: carrier.id,
    shipmentId: shipment.id,
    score,
    reasons
  };
}

/**
 * Calculate distance between two points using the Haversine formula
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const distance = R * c; // Distance in km
  return distance;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI/180);
}

/**
 * Create a freight match record
 */
export async function createFreightMatch(shipmentId: number, carrierId: number, matchScore: number, matchReason: string): Promise<any> {
  try {
    const [match] = await db.insert(freightMatches).values({
      shipmentId,
      carrierId,
      matchScore,
      matchReason,
      status: 'pending'
    }).returning();
    
    return match;
  } catch (error) {
    console.error('Error creating freight match:', error);
    throw error;
  }
}

/**
 * Update a freight match status
 */
export async function updateFreightMatchStatus(matchId: number, status: string, notes?: string): Promise<any> {
  try {
    const [updatedMatch] = await db
      .update(freightMatches)
      .set({
        status,
        notes,
        respondedAt: status === 'pending' ? undefined : new Date(),
        completedAt: (status === 'completed' || status === 'rejected') ? new Date() : undefined,
        updatedAt: new Date()
      })
      .where(eq(freightMatches.id, matchId))
      .returning();
    
    return updatedMatch;
  } catch (error) {
    console.error('Error updating freight match status:', error);
    throw error;
  }
}

/**
 * Get AI-generated shipment transportation recommendations
 */
export async function getAIShipmentRecommendations(shipmentId: number): Promise<any> {
  try {
    // Get shipment details with related data
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
      with: {
        originLocation: true,
        destinationLocation: true,
        mapRoute: true
      }
    });

    if (!shipment) {
      throw new Error(`Shipment not found with id: ${shipmentId}`);
    }

    // Find suitable carriers
    const suitableCarriers = await findSuitableCarriers({
      shipmentId,
      maxResults: 5
    });

    // Format the data for the AI
    const carriersData = suitableCarriers.map(match => ({
      id: match.carrier.id,
      name: match.carrier.name,
      matchScore: match.matchScore,
      matchReasons: match.matchReasons,
      rating: match.carrier.ratingAverage,
      serviceTypes: match.carrier.serviceTypes ? JSON.parse(match.carrier.serviceTypes) : [],
      specialities: match.carrier.specialities ? JSON.parse(match.carrier.specialities) : [],
      vehicles: match.vehicles.map((v: any) => ({
        type: v.type,
        capacity: v.capacity,
        maxWeight: v.maxWeight,
        features: v.features ? JSON.parse(v.features) : []
      }))
    }));

    const shipmentData = {
      id: shipment.id,
      trackingNumber: shipment.trackingNumber,
      origin: shipment.origin,
      destination: shipment.destination,
      distance: shipment.mapRoute?.distance,
      estimatedDuration: shipment.mapRoute?.duration,
      shipmentType: shipment.shipmentType,
      weight: shipment.weight,
      dimensions: shipment.dimensions,
      notes: shipment.notes,
      estimatedDelivery: shipment.estimatedDelivery
    };

    // Generate AI recommendations
    const message = await anthropicClient.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1200,
      system: `You are a freight optimization AI that analyzes shipment details and available carriers to provide intelligent recommendations to logistics managers. 
      Based on shipment details and carrier data, provide a comprehensive analysis that helps the user make informed decisions.
      Include sections for: 
      1. Top Carrier Recommendation with a brief explanation
      2. Estimated delivery time and cost ranges
      3. Route optimization suggestions
      4. Potential risks and mitigations
      5. Additional considerations based on shipment characteristics
      Format your response in properly structured JSON with the following fields:
      {
        "bestMatch": { "carrierId": number, "carrierName": string, "matchConfidence": number }, 
        "alternativeMatches": [{ "carrierId": number, "carrierName": string, "matchConfidence": number, "notes": string }],
        "estimatedDelivery": { "minDays": number, "maxDays": number, "factors": string[] },
        "estimatedCost": { "minAmount": number, "maxAmount": number, "currency": string, "notes": string },
        "routeOptimizations": string[],
        "potentialRisks": string[],
        "recommendations": string[]
      }`,
      messages: [
        {
          role: "user",
          content: `Please analyze this shipment and available carriers to provide freight matching recommendations:
          
Shipment Details:
${JSON.stringify(shipmentData, null, 2)}

Available Carriers:
${JSON.stringify(carriersData, null, 2)}

Please provide your analysis and recommendations in the specified JSON format.`
        }
      ]
    });

    // Parse the AI-generated recommendations
    let recommendations;
    try {
      const responseContent = message.content[0];
      const responseText = 'text' in responseContent ? responseContent.text : '';
      
      if (!responseText) {
        throw new Error('AI response did not contain text');
      }
      
      recommendations = JSON.parse(responseText);
    } catch (error) {
      console.error('Error parsing AI response:', error);
      throw new Error('Failed to parse AI recommendations');
    }

    // Create freight matches in the database for the recommended carriers
    if (recommendations.bestMatch && recommendations.bestMatch.carrierId) {
      await createFreightMatch(
        shipmentId, 
        recommendations.bestMatch.carrierId,
        recommendations.bestMatch.matchConfidence * 100,
        `AI recommended as best match`
      );
    }

    if (recommendations.alternativeMatches && recommendations.alternativeMatches.length > 0) {
      for (const altMatch of recommendations.alternativeMatches) {
        await createFreightMatch(
          shipmentId,
          altMatch.carrierId,
          altMatch.matchConfidence * 100,
          `AI recommended as alternative match: ${altMatch.notes}`
        );
      }
    }

    return recommendations;
  } catch (error) {
    console.error('Error getting AI shipment recommendations:', error);
    throw error;
  }
}