import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/lib/language-context';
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
    // Optional weather impact field
    weatherImpact?: {
      riskLevel?: string;
      description?: string;
      recommendations?: string[];
    };
  };
  improvementSuggestions: string[];
  potentialIssues: string[];
  recommendedActions: string[];
}

export default function AiShipmentAnalysis({ shipmentId }: ShipmentAnalysisProps) {
  // Track mounted state to prevent state updates after unmount
  const isMounted = useRef(true);
  const [analysis, setAnalysis] = useState<ShipmentAnalysis | null>(null);
  
  // Get current language from context
  const { currentLanguage, t } = useLanguage();
  
  // Track component mount state
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const { data, isLoading, isError } = useQuery<ShipmentAnalysis>({
    queryKey: [`/api/shipments/${shipmentId}/analysis`, currentLanguage],
    queryFn: async ({ queryKey }) => {
      const [url, language] = queryKey as [string, string];
      const response = await fetch(`${url}?language=${language}`);
      if (!response.ok) {
        throw new Error('Failed to fetch shipment analysis');
      }
      return response.json();
    },
    enabled: !!shipmentId
  });
  
  // Handle data changes with an effect instead of query callbacks
  useEffect(() => {
    if (isMounted.current && data) {
      console.log("Shipment analysis data received:", data);
      setAnalysis(data);
    }
  }, [data]);

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on_track':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            {t('shipment.analysis_status.on_track')}
          </Badge>
        );
      case 'at_risk':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <AlertTriangle className="h-3.5 w-3.5 mr-1" />
            {t('shipment.analysis_status.at_risk')}
          </Badge>
        );
      case 'delayed':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertCircle className="h-3.5 w-3.5 mr-1" />
            {t('shipment.analysis_status.delayed')}
          </Badge>
        );
      case 'delivered':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            {t('shipment.analysis_status.delivered')}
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
          <div className="flex items-center">
            <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
            <Skeleton className="h-6 w-40" />
          </div>
          <div>
            <Skeleton className="h-4 w-full" />
          </div>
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
          {t('ai_shipment_analysis.error_message')}
        </AlertDescription>
      </Alert>
    );
  }

  // Use the local state which will be properly set by the useQuery onSuccess callback
  const analysisData = analysis || data;

  if (!analysisData) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
            {t('ai_shipment_analysis.title')}
          </CardTitle>
          <CardDescription>
            {t('ai_shipment_analysis.loading')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-6">
            <div className="animate-pulse flex space-x-2 items-center">
              <div className="h-2 w-2 bg-primary rounded-full"></div>
              <div className="h-2 w-2 bg-primary rounded-full"></div>
              <div className="h-2 w-2 bg-primary rounded-full"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Ensure all required data exists to prevent rendering errors
  const { 
    performanceAssessment = {},
    improvementSuggestions = [],
    potentialIssues = [],
    recommendedActions = []
  } = analysisData;

  const {
    onTimeDelivery = { status: 'unknown', description: '' },
    costEfficiency = { rating: 'unknown', description: '' },
    routeEfficiency = { rating: 'unknown', description: '' },
    weatherImpact
  } = performanceAssessment;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center">
          <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
          {t('ai_shipment_analysis.title')}
        </CardTitle>
        <CardDescription>
          {t('ai_shipment_analysis.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Performance Assessment */}
          <div>
            <h3 className="text-lg font-medium mb-4">{t('ai_shipment_analysis.performance_assessment')}</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center mb-2">
                  <Clock className="h-4 w-4 mr-2 text-blue-600" />
                  <h4 className="font-medium">{t('ai_shipment_analysis.delivery_status')}</h4>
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
                  <h4 className="font-medium">{t('ai_shipment_analysis.cost_efficiency')}</h4>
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
                  <h4 className="font-medium">{t('ai_shipment_analysis.route_efficiency')}</h4>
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
                {t('ai_shipment_analysis.improvement_suggestions')}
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
                {t('ai_shipment_analysis.potential_issues')}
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
              {t('ai_shipment_analysis.recommended_actions')}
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