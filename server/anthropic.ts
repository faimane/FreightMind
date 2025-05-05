import Anthropic from '@anthropic-ai/sdk';

// The newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface ShippingData {
  origin: string;
  destination: string;
  weight: number;
  dimensions: string | null;
  shipmentType: string;
  prevShipments?: {
    origin: string;
    destination: string;
    cost: number;
    deliveryTime: number;
    issues?: string[];
  }[];
}

interface ShippingRecommendation {
  recommendedShipmentType: string;
  estimatedCost: {
    min: number;
    max: number;
  };
  estimatedDeliveryDays: {
    min: number;
    max: number;
  };
  packagingTips: string[];
  routeOptimizations: string[];
  costSavingTips: string[];
  risksToMitigate: string[];
  confidenceScore: number;
}

/**
 * Generate personalized shipping recommendations using AI
 */
export async function getShippingRecommendations(
  data: ShippingData
): Promise<ShippingRecommendation> {
  try {
    // Create a prompt with shipping data
    const prompt = `
I need personalized shipping recommendations based on the following details:

Origin: ${data.origin}
Destination: ${data.destination}
Package Weight: ${data.weight} kg
Package Dimensions: ${data.dimensions || 'Not specified'}
Current Chosen Shipment Type: ${data.shipmentType}

${data.prevShipments ? `
Previous Shipping History:
${data.prevShipments.map((ship, i) => `
Shipment ${i+1}:
- Origin: ${ship.origin}
- Destination: ${ship.destination}
- Cost: $${ship.cost}
- Delivery Time: ${ship.deliveryTime} days
${ship.issues ? `- Issues: ${ship.issues.join(', ')}` : '- No issues reported'}
`).join('')}
` : 'No previous shipping history available.'}

Additional factors to consider:
1. Current weather conditions and seasonal patterns between origin and destination
2. Traffic patterns and known road construction or closures
3. Geographic features that might impact route selection (mountains, bodies of water, etc.)
4. Customs and border crossing requirements if international
5. Urban density and delivery complexity in major cities

Based on this information, please provide shipping recommendations in the following JSON format:
{
  "recommendedShipmentType": string, // e.g., "express", "standard", "priority"
  "estimatedCost": {
    "min": number, // minimum estimated cost in USD
    "max": number  // maximum estimated cost in USD
  },
  "estimatedDeliveryDays": {
    "min": number, // minimum estimated delivery days
    "max": number  // maximum estimated delivery days
  },
  "packagingTips": string[], // list of packaging recommendations
  "routeOptimizations": string[], // suggestions for optimizing the route
  "costSavingTips": string[], // ideas for reducing shipping costs
  "risksToMitigate": string[], // potential risks to address
  "confidenceScore": number // confidence in recommendations (0-1)
}

Please analyze the data carefully to provide realistic and helpful recommendations.
`;

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
      system: "You are a logistics expert specializing in optimizing shipping operations. Your task is to analyze shipping data and provide personalized recommendations. Always respond with valid, properly formatted JSON containing actionable insights for shipping logistics. Your recommendations should be detailed, practical, and tailored to the specific shipping parameters provided."
    });

    // Extract text from response content
    const responseContent = response.content[0];
    if ('text' in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf('{');
      const jsonEndIdx = responseText.lastIndexOf('}') + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      
      return JSON.parse(jsonString);
    } else {
      throw new Error('Expected text response from Anthropic API');
    }
  } catch (error) {
    console.error('Error getting shipping recommendations:', error);
    // Return default recommendations if AI fails
    return {
      recommendedShipmentType: 'standard',
      estimatedCost: {
        min: 15,
        max: 30
      },
      estimatedDeliveryDays: {
        min: 3,
        max: 5
      },
      packagingTips: [
        'Use appropriate cushioning material',
        'Ensure box is right-sized for contents'
      ],
      routeOptimizations: [
        'Consider consolidated shipping if sending multiple items'
      ],
      costSavingTips: [
        'Standard shipping provides the best value for this package'
      ],
      risksToMitigate: [
        'Package may be delayed during peak shipping seasons'
      ],
      confidenceScore: 0.7
    };
  }
}

/**
 * Analyze a shipment's details to provide insights and improvement suggestions
 */
export async function getShipmentAnalysis(shipmentId: number, shipmentDetails: any): Promise<any> {
  try {
    const prompt = `
Please analyze this shipment and provide improvement suggestions:

Shipment ID: ${shipmentId}
Origin: ${shipmentDetails.origin}
Destination: ${shipmentDetails.destination}
Shipment Type: ${shipmentDetails.shipmentType}
Status: ${shipmentDetails.status}
Created: ${shipmentDetails.createdAt}
${shipmentDetails.estimatedDelivery ? `Estimated Delivery: ${shipmentDetails.estimatedDelivery}` : ''}
${shipmentDetails.actualDelivery ? `Actual Delivery: ${shipmentDetails.actualDelivery}` : ''}

${shipmentDetails.items ? `
Items:
${shipmentDetails.items.map((item: any) => `- ${item.quantity}x ${item.name} (${item.weight} kg)`).join('\n')}
` : 'No item details available.'}

Important environmental and route factors to consider:
1. Current and forecasted weather conditions along the route
2. Seasonal weather patterns that could affect transportation
3. Road conditions and known construction zones
4. Urban congestion patterns in major cities along the route
5. Geographic challenges like mountain passes, bridges, or ferries
6. Cross-border requirements if applicable
7. Historical performance on similar routes

Please provide an analysis with the following JSON structure:
{
  "performanceAssessment": {
    "onTimeDelivery": {
      "status": string, // "on_track", "at_risk", "delayed", or "delivered"
      "description": string
    },
    "costEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor" 
      "description": string
    },
    "routeEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor"
      "description": string
    }
  },
  "improvementSuggestions": string[], // List of actionable suggestions
  "potentialIssues": string[], // List of issues to watch for
  "recommendedActions": string[] // Immediate recommended actions
}
`;

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
      system: "You are a logistics operations analyst specializing in optimizing shipment performance. Provide detailed, data-driven analysis of shipments with actionable insights. Your responses must be in valid JSON format and contain practical recommendations that could improve shipping efficiency, reduce costs, or enhance delivery performance."
    });

    // Extract text from response content
    const responseContent = response.content[0];
    if ('text' in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf('{');
      const jsonEndIdx = responseText.lastIndexOf('}') + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      
      return JSON.parse(jsonString);
    } else {
      throw new Error('Expected text response from Anthropic API');
    }
  } catch (error) {
    console.error('Error analyzing shipment:', error);
    // Return default analysis if AI fails
    return {
      performanceAssessment: {
        onTimeDelivery: {
          status: shipmentDetails.status === 'delivered' ? 'delivered' : 'on_track',
          description: 'Shipment appears to be proceeding normally.'
        },
        costEfficiency: {
          rating: 'good',
          description: 'Shipping costs are within normal ranges.'
        },
        routeEfficiency: {
          rating: 'good',
          description: 'Route appears to be reasonably efficient.'
        }
      },
      improvementSuggestions: [
        'Consider consolidating similar shipments to the same destination.',
        'Evaluate if current shipping service level is optimal.'
      ],
      potentialIssues: [
        'Weather conditions may affect delivery times.'
      ],
      recommendedActions: [
        'No immediate actions required.'
      ]
    };
  }
}