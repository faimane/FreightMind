import { useQuery } from '@tanstack/react-query';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { 
  Alert, 
  AlertDescription 
} from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { RatingBadge } from '@/components/ui/rating-badge';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  AlertCircle, 
  BrainCircuit, 
  BarChart,
  DollarSign,
  Route 
} from 'lucide-react';

interface ShipmentAnalysisProps {
  shipmentId: number;
}

interface ShipmentAnalysis {
  performanceAssessment: {
    onTimeDelivery: {
      status: string; // "on_track", "at_risk", "delayed", or "delivered"
      description: string;
    };
    costEfficiency: {
      rating: string; // "excellent", "good", "average", "poor"
      description: string;
    };
    routeEfficiency: {
      rating: string; // "excellent", "good", "average", "poor"
      description: string;
    };
  };
  improvementSuggestions: string[];
  potentialIssues: string[];
  recommendedActions: string[];
}

export default function ShipmentAnalysis({ shipmentId }: ShipmentAnalysisProps) {
  const { data, isLoading, isError } = useQuery<ShipmentAnalysis>({
    queryKey: [`/api/shipments/${shipmentId}/analysis`],
    enabled: !!shipmentId,
  });

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on_track':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            On Track
          </Badge>
        );
      case 'at_risk':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <AlertTriangle className="h-3.5 w-3.5 mr-1" />
            At Risk
          </Badge>
        );
      case 'delayed':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertCircle className="h-3.5 w-3.5 mr-1" />
            Delayed
          </Badge>
        );
      case 'delivered':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            Delivered
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
            <Clock className="h-3.5 w-3.5 mr-1" />
            {status}
          </Badge>
        );
    }
  };

  // Use our new RatingBadge component for consistent rating display
  const getRatingBadge = (rating: string) => {
    return <RatingBadge rating={rating} />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
            <Skeleton className="h-6 w-40" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-full" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Unable to load shipment analysis. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!data) {
    return null;
  }

  // Ensure all required data exists to prevent rendering errors
  const { 
    performanceAssessment = {},
    improvementSuggestions = [],
    potentialIssues = [],
    recommendedActions = []
  } = data;

  const {
    onTimeDelivery = { status: 'unknown', description: '' },
    costEfficiency = { rating: 'unknown', description: '' },
    routeEfficiency = { rating: 'unknown', description: '' }
  } = performanceAssessment;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center">
          <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
          AI Shipment Analysis
        </CardTitle>
        <CardDescription>
          Intelligent insights and recommendations for this shipment
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Performance Assessment */}
          <div>
            <h3 className="text-lg font-medium mb-4">Performance Assessment</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center mb-2">
                  <Clock className="h-4 w-4 mr-2 text-blue-600" />
                  <h4 className="font-medium">Delivery Status</h4>
                </div>
                <div className="flex items-center">
                  {getStatusBadge(onTimeDelivery.status)}
                </div>
                <p className="text-sm mt-2 text-muted-foreground">
                  {onTimeDelivery.description}
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center mb-2">
                  <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                  <h4 className="font-medium">Cost Efficiency</h4>
                </div>
                <div className="flex items-center">
                  {getRatingBadge(costEfficiency.rating)}
                </div>
                <p className="text-sm mt-2 text-muted-foreground">
                  {costEfficiency.description}
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center mb-2">
                  <Route className="h-4 w-4 mr-2 text-purple-600" />
                  <h4 className="font-medium">Route Efficiency</h4>
                </div>
                <div className="flex items-center">
                  {getRatingBadge(routeEfficiency.rating)}
                </div>
                <p className="text-sm mt-2 text-muted-foreground">
                  {routeEfficiency.description}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Recommendations */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-md font-medium flex items-center mb-3">
                <BarChart className="h-4 w-4 mr-2 text-blue-600" />
                Improvement Suggestions
              </h3>
              {improvementSuggestions.length > 0 ? (
                <ul className="space-y-2">
                  {improvementSuggestions.map((suggestion, index) => (
                    <li key={index} className="text-sm">
                      • {suggestion}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No improvement suggestions available.</p>
              )}
            </div>

            <div>
              <h3 className="text-md font-medium flex items-center mb-3">
                <AlertTriangle className="h-4 w-4 mr-2 text-amber-600" />
                Potential Issues
              </h3>
              {potentialIssues.length > 0 ? (
                <ul className="space-y-2">
                  {potentialIssues.map((issue, index) => (
                    <li key={index} className="text-sm">
                      • {issue}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No potential issues identified.</p>
              )}
            </div>
          </div>

          {/* Recommended Actions */}
          <div>
            <h3 className="text-md font-medium flex items-center mb-3">
              <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
              Recommended Actions
            </h3>
            <div className="bg-muted/30 p-4 rounded-lg">
              {recommendedActions.length > 0 ? (
                <ul className="space-y-2">
                  {recommendedActions.map((action, index) => (
                    <li key={index} className="text-sm">
                      {index + 1}. {action}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No recommended actions available.</p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}