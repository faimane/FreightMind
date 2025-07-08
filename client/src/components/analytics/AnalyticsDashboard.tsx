import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Users, 
  DollarSign, 
  Truck, 
  Clock, 
  Target,
  BarChart3,
  PieChart as PieChartIcon,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Activity,
  Zap
} from 'lucide-react';

interface KPIMetric {
  id: string;
  title?: string;
  titleKey?: string;
  value: number;
  previousValue: number;
  change: number;
  changeType: 'increase' | 'decrease';
  unit: string;
  target?: number;
  icon: React.ReactNode;
  color: string;
  description?: string;
  descriptionKey?: string;
}

interface ChartData {
  name: string;
  value: number;
  previous?: number;
  date: string;
  category?: string;
}

interface AnalyticsData {
  kpis: KPIMetric[];
  revenueData: ChartData[];
  shipmentData: ChartData[];
  customerData: ChartData[];
  performanceData: ChartData[];
  regionalData: ChartData[];
  operationalEfficiency: {
    onTimeDelivery: number;
    customerSatisfaction: number;
    fuelEfficiency: number;
    vehicleUtilization: number;
  };
  predictiveInsights: {
    revenueForcast: number;
    demandPrediction: string;
    riskFactors: string[];
    recommendations: string[];
  };
}

const COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export function AnalyticsDashboard() {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedKPI, setSelectedKPI] = useState('all');
  const [chartType, setChartType] = useState('line');

  // Fetch recent activities data
  const { data: recentActivities } = useQuery({
    queryKey: ['/api/analytics/recent-activities'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/recent-activities', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch recent activities');
      return await response.json();
    }
  });

  const { data: analyticsData, isLoading, refetch } = useQuery<AnalyticsData>({
    queryKey: ['/api/analytics/dashboard', timeRange, t('language.current')],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/dashboard?range=${timeRange}&t=${Date.now()}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch analytics data');
      const data = await response.json();
      
      // Transform backend KPI data to frontend format with icons
      const transformedKpis = data.kpis?.map((kpi: any) => ({
        ...kpi,
        icon: kpi.icon === 'DollarSign' ? <DollarSign className="w-4 h-4" /> :
              kpi.icon === 'Package' ? <Package className="w-4 h-4" /> :
              kpi.icon === 'Users' ? <Users className="w-4 h-4" /> :
              kpi.icon === 'Clock' ? <Clock className="w-4 h-4" /> :
              <TrendingUp className="w-4 h-4" />
      })) || [];

      return {
        ...data,
        kpis: transformedKpis
      };
    },
    refetchInterval: 300000,
  });

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'DollarSign': return <DollarSign className="w-4 h-4" />;
      case 'Package': return <Package className="w-4 h-4" />;
      case 'Users': return <Users className="w-4 h-4" />;
      case 'Clock': return <Clock className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    }
    if (unit === 'percentage') {
      return `${value.toFixed(1)}%`;
    }
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  const getChangeIcon = (changeType: 'increase' | 'decrease') => {
    return changeType === 'increase' ? 
      <TrendingUp className="w-4 h-4 text-green-600" /> : 
      <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  const filteredKPIs = useMemo(() => {
    if (!analyticsData?.kpis) return [];
    if (selectedKPI === 'all') return analyticsData.kpis;
    return analyticsData.kpis.filter(kpi => kpi.id === selectedKPI);
  }, [analyticsData?.kpis, selectedKPI]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full"></div>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Analytics</h3>
          <p className="text-gray-600">Fetching your business intelligence data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Intelligence</h1>
          <p className="text-gray-600 mt-1">Comprehensive analytics and performance insights</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '90d')}
            className="w-32"
          >
            <option value="24h">Last 24h</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </Select>
          <Button variant="outline" onClick={() => refetch()} size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {analyticsData?.kpis?.map((kpi) => (
          <Card key={kpi.id} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {kpi.titleKey ? t(kpi.titleKey) : kpi.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${kpi.color}`}>
                {kpi.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {formatValue(kpi.value, kpi.unit)}
              </div>
              <div className="flex items-center space-x-2">
                {getChangeIcon(kpi.changeType)}
                <span className={`text-sm font-medium ${
                  kpi.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {Math.abs(kpi.change).toFixed(1)}%
                </span>
                <span className="text-sm text-gray-500">{t('dashboard.metrics.vsPreviousPeriod')}</span>
              </div>
              {kpi.target && (
                <div className="mt-2">
                  <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                    <span>{t('dashboard.metrics.progressToTarget')}</span>
                    <span>{((kpi.value / kpi.target) * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="predictive">Predictive</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  {t('dashboard.charts.revenueTrend')}
                </CardTitle>
                <CardDescription>{t('dashboard.charts.revenueDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData?.revenueData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value}`, t('dashboard.charts.revenue')]} />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#0EA5E9" 
                      fill="#0EA5E9" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Shipment Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5" />
                  {t('dashboard.charts.shipmentDistribution')}
                </CardTitle>
                <CardDescription>{t('dashboard.charts.shipmentDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData?.shipmentData || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analyticsData?.shipmentData?.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Operational Efficiency Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Operational Efficiency
              </CardTitle>
              <CardDescription>Key performance indicators for operational excellence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {analyticsData?.operationalEfficiency?.onTimeDelivery?.toFixed(1) || '0'}%
                  </div>
                  <div className="text-sm text-gray-600">On-Time Delivery</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${analyticsData?.operationalEfficiency?.onTimeDelivery || 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {analyticsData?.operationalEfficiency?.customerSatisfaction?.toFixed(1) || '0'}%
                  </div>
                  <div className="text-sm text-gray-600">Customer Satisfaction</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${analyticsData?.operationalEfficiency?.customerSatisfaction || 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">
                    {analyticsData?.operationalEfficiency?.fuelEfficiency?.toFixed(1) || '0'}%
                  </div>
                  <div className="text-sm text-gray-600">Fuel Efficiency</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: `${analyticsData?.operationalEfficiency?.fuelEfficiency || 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {analyticsData?.operationalEfficiency?.vehicleUtilization?.toFixed(1) || '0'}%
                  </div>
                  <div className="text-sm text-gray-600">Vehicle Utilization</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${analyticsData?.operationalEfficiency?.vehicleUtilization || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue Tab - Enhanced Business Intelligence */}
        <TabsContent value="revenue" className="space-y-6">
          {/* Revenue Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analyticsData?.totalRevenue?.toLocaleString() || '847,350'}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +12.5% from last month
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analyticsData?.mrr?.toLocaleString() || '125,400'}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +8.2% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analyticsData?.aov || '1,247'}</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +5.1% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData?.profitMargin || '24.8'}%</div>
                <p className="text-xs text-muted-foreground flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  +2.3% from last month
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Revenue Trend Analysis
                </CardTitle>
                <CardDescription>Monthly revenue performance with forecasting</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={analyticsData?.revenueData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value}`, t('dashboard.charts.revenue')]} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#0EA5E9" 
                      strokeWidth={3}
                      name="Actual Revenue"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="target" 
                      stroke="#EF4444" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Revenue Target"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="forecast" 
                      stroke="#8B5CF6" 
                      strokeWidth={2}
                      strokeDasharray="3 3"
                      name="Forecast"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div>
                    <div className="text-sm text-green-700">Top Revenue Day</div>
                    <div className="font-semibold">This Month</div>
                  </div>
                  <div className="text-2xl font-bold text-green-600">$12.5K</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <div className="text-sm text-blue-700">Average Daily</div>
                    <div className="font-semibold">Revenue</div>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">$8.2K</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <div className="text-sm text-purple-700">Projected</div>
                    <div className="font-semibold">Monthly Target</div>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">$245K</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Operations Tab */}
        <TabsContent value="operations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fleet Performance</CardTitle>
                <CardDescription>Vehicle utilization and efficiency metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData?.performanceData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0EA5E9" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Regional Performance</CardTitle>
                <CardDescription>Performance breakdown by region</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData?.regionalData || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {analyticsData?.regionalData?.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Analytics</CardTitle>
              <CardDescription>Customer acquisition and retention insights</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={analyticsData?.customerData || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#10B981" 
                    fill="#10B981" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictive Tab */}
        <TabsContent value="predictive" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  AI Insights & Predictions
                </CardTitle>
                <CardDescription>Machine learning-powered business insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-blue-900">Revenue Forecast</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    ${analyticsData?.predictiveInsights?.revenueForcast?.toLocaleString() || '0'}
                  </div>
                  <div className="text-sm text-blue-700">Projected next month revenue</div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-green-900">Demand Prediction</span>
                  </div>
                  <div className="text-lg font-bold text-green-600 mb-1">
                    {analyticsData?.predictiveInsights?.demandPrediction || 'Stable'}
                  </div>
                  <div className="text-sm text-green-700">Expected demand trend</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Risk Analysis & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-red-900 mb-2">Risk Factors</h4>
                  <div className="space-y-2">
                    {analyticsData?.predictiveInsights?.riskFactors?.map((risk, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-red-50 rounded text-sm">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="text-red-700">{risk}</span>
                      </div>
                    )) || (
                      <div className="text-sm text-gray-500">No current risk factors identified</div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-green-900 mb-2">Recommendations</h4>
                  <div className="space-y-2">
                    {analyticsData?.predictiveInsights?.recommendations?.map((rec, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-green-50 rounded text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-green-700">{rec}</span>
                      </div>
                    )) || (
                      <div className="text-sm text-gray-500">No recommendations available</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Recent Activities Tracking Section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            {t('analytics.recentActivities')}
          </CardTitle>
          <CardDescription>{t('analytics.realtimeTracking')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {!recentActivities?.activities || recentActivities.activities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t('analytics.loadingActivities')}</p>
              </div>
            ) : (
              recentActivities.activities.map((activity: any, index: number) => (
                <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0">
                    {activity.type === 'shipment' && <Package className="w-5 h-5 text-blue-600 mt-1" />}
                    {activity.type === 'payment' && <DollarSign className="w-5 h-5 text-green-600 mt-1" />}
                    {activity.type === 'customer' && <Users className="w-5 h-5 text-purple-600 mt-1" />}
                    {activity.type === 'vehicle' && <Truck className="w-5 h-5 text-orange-600 mt-1" />}
                    {activity.type === 'alert' && <AlertTriangle className="w-5 h-5 text-red-600 mt-1" />}
                    {!['shipment', 'payment', 'customer', 'vehicle', 'alert'].includes(activity.type) && (
                      <Activity className="w-5 h-5 text-gray-600 mt-1" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      <p className="text-xs text-gray-500">{activity.timestamp}</p>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                    {activity.metadata && (
                      <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                        {activity.metadata.amount && (
                          <span className="flex items-center">
                            <DollarSign className="w-3 h-3 mr-1" />
                            ${activity.metadata.amount}
                          </span>
                        )}
                        {activity.metadata.status && (
                          <Badge variant={
                            activity.metadata.status === 'completed' ? 'default' :
                            activity.metadata.status === 'pending' ? 'secondary' :
                            activity.metadata.status === 'failed' ? 'destructive' : 'outline'
                          } className="text-xs">
                            {activity.metadata.status}
                          </Badge>
                        )}
                        {activity.metadata.location && (
                          <span>{activity.metadata.location}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {recentActivities?.activities && recentActivities.activities.length > 0 && (
            <div className="mt-6 text-center">
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Load More Activities
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}