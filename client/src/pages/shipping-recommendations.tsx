import { Helmet } from 'react-helmet';
import ShippingRecommendations from '@/components/shipping/ShippingRecommendations';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, Brain } from 'lucide-react';

export default function ShippingRecommendationsPage() {
  return (
    <>
      <Helmet>
        <title>AI Shipping Recommendations - LogiTrack</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <Brain className="mr-2 h-7 w-7 text-primary" />
              AI Shipping Recommendations
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Get personalized recommendations for your shipments using AI analysis of your shipping details and historical patterns.
            </p>
          </div>
        </div>
        
        <Alert className="mb-6">
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Our AI analyzes your shipping data and optimizes for cost, delivery speed, and reliability. Enter your shipment details below to receive personalized recommendations.
          </AlertDescription>
        </Alert>
        
        <ShippingRecommendations />
        
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-2">How It Works</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Enter your shipment details including origin, destination, weight, and dimensions</li>
                <li>Our AI analyzes your inputs and shipping history</li>
                <li>Receive tailored recommendations for your specific shipping needs</li>
                <li>Review cost savings and optimization suggestions</li>
              </ol>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-2">Recommended For</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Comparing different shipping options</li>
                <li>Finding cost-saving opportunities</li>
                <li>Optimizing delivery times</li>
                <li>Identifying potential shipping risks</li>
                <li>Planning regular shipments more efficiently</li>
              </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-2">Tips For Best Results</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Provide accurate package dimensions for precise recommendations</li>
                <li>Include specific city names rather than general regions</li>
                <li>Check recommendations for different shipment types to compare options</li>
                <li>Use the system regularly to improve personalization over time</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}