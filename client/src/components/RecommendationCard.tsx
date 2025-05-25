import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Truck, 
  Plane, 
  Ship, 
  Package, 
  Cloud, 
  Route,
  TrendingUp,
  Clock,
  DollarSign,
  Zap
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RecommendationCardProps {
  recommendation: {
    id: string;
    title: string;
    description: string;
    category: 'route' | 'carrier' | 'packaging' | 'weather' | 'multimodal';
    priority: 'high' | 'medium' | 'low';
    estimatedSavings: string;
    date: string;
    langCode: string;
    metadata?: any;
  };
  onViewDetails: (id: string) => void;
}

const categoryIcons = {
  route: Route,
  carrier: Truck,
  packaging: Package,
  weather: Cloud,
  multimodal: Ship
};

const categoryColors = {
  route: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  carrier: 'bg-green-500/10 text-green-600 border-green-500/20',
  packaging: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  weather: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  multimodal: 'bg-teal-500/10 text-teal-600 border-teal-500/20'
};

const priorityColors = {
  high: 'bg-red-500/10 text-red-600 border-red-500/20',
  medium: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  low: 'bg-gray-500/10 text-gray-600 border-gray-500/20'
};

export default function RecommendationCard({ recommendation, onViewDetails }: RecommendationCardProps) {
  const { t } = useTranslation();
  const CategoryIcon = categoryIcons[recommendation.category];

  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm animate-in fade-in slide-in-from-bottom duration-500">
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Priority indicator */}
      <div className={`absolute top-0 right-0 w-0 h-0 border-l-[40px] border-b-[40px] border-l-transparent ${
        recommendation.priority === 'high' ? 'border-b-red-500' :
        recommendation.priority === 'medium' ? 'border-b-orange-500' : 'border-b-gray-400'
      } opacity-20`} />
      
      <CardHeader className="relative z-10 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`p-2.5 rounded-xl ${categoryColors[recommendation.category]} transition-all duration-300 group-hover:scale-110`}>
              <CategoryIcon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors duration-200">
                {recommendation.title}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={priorityColors[recommendation.priority]}>
                  {t(`recommendations.priority.${recommendation.priority}`)}
                </Badge>
                <Badge variant="outline" className={categoryColors[recommendation.category]}>
                  {t(`recommendations.category.${recommendation.category}`)}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        <CardDescription className="text-sm text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
          {recommendation.description}
        </CardDescription>

        {/* Savings highlight */}
        <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <div className="p-1 rounded-full bg-green-500/20">
            <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-green-700 dark:text-green-300">
              {t('recommendations.estimated_savings')}
            </p>
            <p className="text-lg font-bold text-green-800 dark:text-green-200">
              {recommendation.estimatedSavings}
            </p>
          </div>
        </div>

        {/* Metadata badges */}
        {recommendation.metadata && (
          <div className="flex flex-wrap gap-2 mb-4">
            {recommendation.metadata.weatherRisk && (
              <Badge variant="outline" className="text-xs">
                <Cloud className="h-3 w-3 mr-1" />
                {t('recommendations.weather_risk')}: {recommendation.metadata.weatherRisk}
              </Badge>
            )}
            {recommendation.metadata.carbonReduction && (
              <Badge variant="outline" className="text-xs bg-green-50 dark:bg-green-900/20">
                <TrendingUp className="h-3 w-3 mr-1" />
                -{recommendation.metadata.carbonReduction} {t('recommendations.carbon')}
              </Badge>
            )}
            {recommendation.metadata.transitTimeIncrease && (
              <Badge variant="outline" className="text-xs">
                <Clock className="h-3 w-3 mr-1" />
                {recommendation.metadata.transitTimeIncrease}
              </Badge>
            )}
          </div>
        )}

        {/* Action button */}
        <Button 
          onClick={() => onViewDetails(recommendation.id)}
          className="w-full group/btn bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
          size="sm"
        >
          <Zap className="h-4 w-4 mr-2 transition-transform duration-300 group-hover/btn:scale-110" />
          {t('recommendations.view_details')}
        </Button>

        {/* Date */}
        <p className="text-xs text-muted-foreground mt-3 text-center">
          {t('recommendations.generated_on')} {new Date(recommendation.date).toLocaleDateString()}
        </p>
      </CardContent>
    </Card>
  );
}