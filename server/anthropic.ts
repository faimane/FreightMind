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
    console.log("Starting getShippingRecommendations function with data:", {
      origin: data.origin,
      destination: data.destination,
      weight: data.weight,
      dimensions: data.dimensions,
      shipmentType: data.shipmentType,
      hasPrevShipments: !!data.prevShipments && data.prevShipments.length > 0
    });

    // Validate API key is present
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }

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

It's very important that you only respond with valid JSON that matches the exact format above. Do not include any explanations or text before or after the JSON object.
`;

    console.log("Calling Anthropic API...");
    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
      system: "You are a logistics expert specializing in optimizing shipping operations. Your task is to analyze shipping data and provide personalized recommendations. Always respond with valid, properly formatted JSON containing actionable insights for shipping logistics. Your recommendations should be detailed, practical, and tailored to the specific shipping parameters provided."
    });

    console.log("Anthropic API response received. Processing response...");
    // Extract text from response content
    const responseContent = response.content[0];
    if (!responseContent || !('text' in responseContent)) {
      throw new Error('Invalid or empty response from Anthropic API');
    }
    
    const responseText = responseContent.text;
    console.log("Response text (first 100 chars):", responseText.substring(0, 100));
    
    // Try to extract JSON from the response
    let parsedJson: ShippingRecommendation;
    
    try {
      // First, try to parse the entire response as JSON
      parsedJson = JSON.parse(responseText);
      console.log("Successfully parsed entire response as JSON");
    } catch (jsonError) {
      // If that fails, try to extract JSON using regex or string indexing
      console.log("Could not parse entire response, trying to extract JSON...");
      const jsonStartIdx = responseText.indexOf('{');
      const jsonEndIdx = responseText.lastIndexOf('}') + 1;
      
      if (jsonStartIdx === -1 || jsonEndIdx <= jsonStartIdx) {
        console.error("Could not find valid JSON in response");
        throw new Error('Could not extract valid JSON from Anthropic API response');
      }
      
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      try {
        parsedJson = JSON.parse(jsonString);
        console.log("Successfully extracted and parsed JSON from response");
      } catch (extractJsonError) {
        console.error("Failed to parse extracted JSON:", extractJsonError);
        throw new Error('Failed to parse JSON from Anthropic API response');
      }
    }
    
    // Validate the parsed JSON has the expected structure
    if (!parsedJson || 
        typeof parsedJson.recommendedShipmentType !== 'string' || 
        !parsedJson.estimatedCost || 
        !parsedJson.estimatedDeliveryDays) {
      console.error("Invalid JSON structure in API response");
      throw new Error('API response did not contain the expected JSON structure');
    }
    
    return parsedJson;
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

interface WarehouseData {
  id: number;
  name: string;
  location: string;
  capacity: number;
  usedSpace: number;
  description?: string;
  inventory?: {
    name: string;
    quantity: number;
    category?: string;
    dimensions?: string;
  }[];
}

interface WarehouseOptimizationResult {
  spaceUtilization: {
    currentUtilization: number;
    potentialUtilization: number;
    recommendations: string[];
  };
  layoutOptimization: {
    recommendations: string[];
    benefits: string[];
  };
  inventoryManagement: {
    excessItems: string[];
    lowStockItems: string[];
    recommendations: string[];
  };
  operationalEfficiency: {
    bottlenecks: string[];
    solutions: string[];
    automationOpportunities: string[];
  };
  costSavingOpportunities: string[];
  implementationPlan: {
    shortTerm: string[];
    midTerm: string[];
    longTerm: string[];
  };
  confidenceScore: number;
}

/**
 * Generate AI-powered warehouse optimization recommendations
 */
export async function getWarehouseOptimization(
  warehouseData: WarehouseData
): Promise<WarehouseOptimizationResult> {
  try {
    // Create a prompt with warehouse data
    const prompt = `
I need warehouse optimization recommendations based on the following details:

Warehouse ID: ${warehouseData.id}
Name: ${warehouseData.name}
Location: ${warehouseData.location}
Capacity: ${warehouseData.capacity} cubic meters
Used Space: ${warehouseData.usedSpace} cubic meters
Utilization: ${((warehouseData.usedSpace / warehouseData.capacity) * 100).toFixed(2)}%
${warehouseData.description ? `Description: ${warehouseData.description}` : ''}

${warehouseData.inventory && warehouseData.inventory.length > 0 ? `
Current Inventory:
${warehouseData.inventory.map(item => `- ${item.name} (${item.quantity} units)${item.category ? `, Category: ${item.category}` : ''}${item.dimensions ? `, Dimensions: ${item.dimensions}` : ''}`).join('\n')}
` : 'No inventory data available.'}

Please consider the following optimization factors:
1. Space utilization efficiency
2. Layout and storage organization
3. Inventory management and turnover
4. Operational workflows and bottlenecks
5. Automation opportunities
6. Cost-saving measures
7. Safety and accessibility
8. Environmental considerations (temperature, humidity, etc.)

Based on this information, please provide warehouse optimization recommendations in the following JSON format:
{
  "spaceUtilization": {
    "currentUtilization": number, // Current space utilization percentage
    "potentialUtilization": number, // Potential utilization percentage after implementing recommendations
    "recommendations": string[] // List of specific recommendations for better space utilization
  },
  "layoutOptimization": {
    "recommendations": string[], // Specific layout changes to optimize the warehouse
    "benefits": string[] // Expected benefits from these layout changes
  },
  "inventoryManagement": {
    "excessItems": string[], // Items that appear to be overstocked
    "lowStockItems": string[], // Items that may need restocking soon
    "recommendations": string[] // Inventory management best practices
  },
  "operationalEfficiency": {
    "bottlenecks": string[], // Identified operational bottlenecks
    "solutions": string[], // Solutions to address these bottlenecks
    "automationOpportunities": string[] // Areas where automation could improve efficiency
  },
  "costSavingOpportunities": string[], // Specific cost-saving recommendations
  "implementationPlan": {
    "shortTerm": string[], // Actions that can be implemented immediately (1-3 months)
    "midTerm": string[], // Actions that can be implemented in 3-6 months
    "longTerm": string[] // Strategic changes for the long term (6+ months)
  },
  "confidenceScore": number // Confidence in these recommendations (0-1)
}
`;

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
      system: "You are a supply chain and warehouse optimization expert with advanced knowledge of logistics operations, inventory management, and warehouse best practices. Provide detailed, actionable recommendations to optimize warehouse operations based on the provided data. Your insights should be practical, specific, and tailored to the warehouse details provided. Always respond with valid, properly formatted JSON."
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
    console.error('Error getting warehouse optimization recommendations:', error);
    // Return default recommendations if AI fails
    return {
      spaceUtilization: {
        currentUtilization: (warehouseData.usedSpace / warehouseData.capacity) * 100,
        potentialUtilization: Math.min(95, (warehouseData.usedSpace / warehouseData.capacity) * 100 * 1.2),
        recommendations: [
          "Implement vertical storage solutions to utilize ceiling height",
          "Reorganize storage based on item frequency of access",
          "Standardize storage containers for better space efficiency"
        ]
      },
      layoutOptimization: {
        recommendations: [
          "Create dedicated zones for different product categories",
          "Optimize aisle width based on equipment requirements",
          "Establish one-way traffic flow patterns"
        ],
        benefits: [
          "Reduced picking time",
          "Improved safety",
          "More efficient space utilization"
        ]
      },
      inventoryManagement: {
        excessItems: [],
        lowStockItems: [],
        recommendations: [
          "Implement ABC inventory classification",
          "Review inventory turnover rates quarterly",
          "Consider just-in-time delivery for high-volume items"
        ]
      },
      operationalEfficiency: {
        bottlenecks: [
          "Manual data entry",
          "Paper-based picking processes",
          "Inefficient returns processing"
        ],
        solutions: [
          "Implement barcode scanning technology",
          "Use digital picking lists",
          "Create dedicated returns processing station"
        ],
        automationOpportunities: [
          "Barcode/RFID scanning",
          "Automated inventory counts",
          "Pick-to-light systems for frequent items"
        ]
      },
      costSavingOpportunities: [
        "Reduce labor costs through process optimization",
        "Lower energy costs with better lighting and HVAC control",
        "Minimize product damage with improved handling procedures"
      ],
      implementationPlan: {
        shortTerm: [
          "Reorganize high-traffic areas",
          "Implement basic inventory management best practices",
          "Train staff on new operational procedures"
        ],
        midTerm: [
          "Install new storage systems",
          "Implement barcode technology",
          "Redesign workflow patterns"
        ],
        longTerm: [
          "Evaluate automation technology ROI",
          "Consider warehouse layout redesign",
          "Develop sustainability initiatives"
        ]
      },
      confidenceScore: 0.7
    };
  }
}