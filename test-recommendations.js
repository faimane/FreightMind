/**
 * Simple test script for AI recommendation endpoints
 */
import fetch from 'node-fetch';

async function testRecommendationsAPI() {
  console.log('========== Testing AI Recommendations API ==========');
  
  try {
    // 1. Test weather data retrieval endpoint
    console.log('\n----- Testing Weather Data Endpoint -----');
    const origin = 'Seattle';
    const destination = 'Miami';
    
    console.log(`Fetching weather data for route: ${origin} -> ${destination}`);
    const weatherResponse = await fetch(`http://localhost:3000/api/recommendations/weather/${origin}/${destination}`);
    
    if (weatherResponse.ok) {
      const weatherData = await weatherResponse.json();
      console.log('Weather data successfully retrieved:');
      console.log('Route risk level:', weatherData.routeRiskLevel);
      console.log('Weather recommendations:', weatherData.recommendations);
    } else {
      const errorData = await weatherResponse.text();
      console.error('Weather data retrieval failed:', weatherResponse.status, errorData);
    }

    // 2. Test shipping recommendations endpoint
    console.log('\n----- Testing Shipping Recommendations Endpoint -----');
    const shippingData = {
      origin: 'New York',
      destination: 'Los Angeles',
      weight: 25,
      dimensions: '30x20x15',
      shipmentType: 'standard',
      prevShipments: [
        {
          origin: 'New York',
          destination: 'Chicago',
          cost: 45.99,
          deliveryTime: 3
        },
        {
          origin: 'New York',
          destination: 'Miami',
          cost: 65.50,
          deliveryTime: 4,
          issues: ['Delayed due to weather']
        }
      ]
    };
    
    console.log('Requesting shipping recommendations with data:', JSON.stringify(shippingData, null, 2));
    const recommendationsResponse = await fetch('http://localhost:3000/api/recommendations/shipping', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(shippingData)
    });
    
    if (recommendationsResponse.ok) {
      const recommendations = await recommendationsResponse.json();
      console.log('Shipping recommendations received:');
      console.log('Recommended shipment type:', recommendations.recommendedShipmentType);
      console.log('Estimated cost:', recommendations.estimatedCost);
      console.log('Estimated delivery days:', recommendations.estimatedDeliveryDays);
      console.log('Packaging tips:', recommendations.packagingTips);
      console.log('Risks to mitigate:', recommendations.risksToMitigate);
      console.log('Confidence score:', recommendations.confidenceScore);
    } else {
      const errorData = await recommendationsResponse.text();
      console.error('Recommendations request failed:', recommendationsResponse.status, errorData);
    }
    
    // 3. Test shipment analysis endpoint
    console.log('\n----- Testing Shipment Analysis Endpoint -----');
    const shipmentData = {
      shipmentId: 12345,
      origin: 'Boston',
      destination: 'San Francisco',
      shipmentType: 'express',
      status: 'in_transit',
      createdAt: '2025-04-25T14:30:00Z',
      estimatedDelivery: '2025-04-28T12:00:00Z',
      items: [
        {
          name: 'Electronics Package',
          quantity: 1,
          weight: 8.5
        },
        {
          name: 'Document Folder',
          quantity: 2,
          weight: 0.5
        }
      ]
    };
    
    console.log('Requesting shipment analysis with data:', JSON.stringify(shipmentData, null, 2));
    const analysisResponse = await fetch('http://localhost:3000/api/recommendations/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(shipmentData)
    });
    
    if (analysisResponse.ok) {
      const analysis = await analysisResponse.json();
      console.log('Shipment analysis received:');
      console.log('Performance assessment:', analysis.performanceAssessment);
      console.log('Optimization suggestions:', analysis.optimizationSuggestions);
    } else {
      const errorData = await analysisResponse.text();
      console.error('Analysis request failed:', analysisResponse.status, errorData);
    }
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
  }
  
  console.log('\n========== AI Recommendations API Test Complete ==========');
}

// Run the tests
testRecommendationsAPI();