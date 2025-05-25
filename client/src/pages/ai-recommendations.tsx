import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import RecommendationCard from '@/components/RecommendationCard';
import { 
  Brain, 
  Filter, 
  Search, 
  RefreshCw, 
  AlertTriangle,
  Zap,
  TrendingUp,
  Clock,
  Star
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: 'route' | 'carrier' | 'packaging' | 'weather' | 'multimodal';
  priority: 'high' | 'medium' | 'low';
  estimatedSavings: string;
  date: string;
  langCode: string;
  metadata?: any;
}

interface RecommendationsResponse {
  recommendations: Recommendation[];
  total: number;
  categories: string[];
  generatedAt: string;
}

export default function AIRecommendationsPage() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null);

  // Fetch recommendations with current language
  const { 
    data: recommendationsData, 
    isLoading, 
    error, 
    refetch,
    isFetching
  } = useQuery<RecommendationsResponse>({
    queryKey: ['/api/recommendations', selectedCategory, i18n.language],
    queryFn: async () => {
      const params = new URLSearchParams({
        lang: i18n.language,
        category: selectedCategory === 'all' ? '' : selectedCategory,
        limit: '20'
      });
      
      const response = await apiRequest('GET', `/api/recommendations?${params}`);
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filter recommendations based on search query
  const filteredRecommendations = recommendationsData?.recommendations?.filter(rec =>
    rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleViewDetails = (id: string) => {
    const recommendation = recommendationsData?.recommendations?.find(rec => rec.id === id);
    if (recommendation) {
      setSelectedRecommendation(recommendation);
    }
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: t('recommendations.refreshed'),
      description: t('recommendations.recommendations_updated'),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-blue-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-xl opacity-20 animate-pulse" />
          <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200 dark:border-gray-700 shadow-2xl">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                  <Brain className="h-8 w-8" />
                </div>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    {t('recommendations.title')}
                  </h1>
                  <p className="text-muted-foreground text-lg mt-1">
                    {t('recommendations.subtitle')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleRefresh}
                  disabled={isFetching}
                  variant="outline"
                  size="sm"
                  className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                  {t('recommendations.refresh')}
                </Button>
                
                {recommendationsData?.generatedAt && (
                  <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <Clock className="h-3 w-3 mr-1" />
                    {new Date(recommendationsData.generatedAt).toLocaleTimeString()}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {recommendationsData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {t('recommendations.total_recommendations')}
                    </p>
                    <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                      {recommendationsData.total}
                    </p>
                  </div>
                  <Zap className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">
                      {t('recommendations.high_priority')}
                    </p>
                    <p className="text-3xl font-bold text-green-700 dark:text-green-300">
                      {recommendationsData.recommendations.filter(r => r.priority === 'high').length}
                    </p>
                  </div>
                  <Star className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                      {t('recommendations.categories')}
                    </p>
                    <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                      {recommendationsData.categories.length}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters Section */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {t('recommendations.filters')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t('recommendations.search_placeholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-[200px] bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                  <SelectValue placeholder={t('recommendations.select_category')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('recommendations.all_categories')}</SelectItem>
                  <SelectItem value="route">{t('recommendations.category.route')}</SelectItem>
                  <SelectItem value="carrier">{t('recommendations.category.carrier')}</SelectItem>
                  <SelectItem value="packaging">{t('recommendations.category.packaging')}</SelectItem>
                  <SelectItem value="weather">{t('recommendations.category.weather')}</SelectItem>
                  <SelectItem value="multimodal">{t('recommendations.category.multimodal')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="animate-pulse">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t('recommendations.error_loading')}
            </AlertDescription>
          </Alert>
        )}

        {/* Recommendations Grid */}
        {!isLoading && !error && filteredRecommendations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecommendations.map((recommendation, index) => (
              <div
                key={recommendation.id}
                style={{ animationDelay: `${index * 100}ms` }}
                className="animate-in fade-in slide-in-from-bottom duration-500"
              >
                <RecommendationCard
                  recommendation={recommendation}
                  onViewDetails={handleViewDetails}
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredRecommendations.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Brain className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {t('recommendations.no_recommendations')}
              </h3>
              <p className="text-muted-foreground mb-6">
                {t('recommendations.no_recommendations_description')}
              </p>
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t('recommendations.generate_recommendations')}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}