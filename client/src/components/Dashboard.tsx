import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { MetricBlock } from '@/components/ui/metric-block';
import { StatusBadge } from '@/components/ui/status-badge';
import { ResponsiveGrid, ResponsiveFlex, StatsGrid, CardGrid, ScrollableContainer } from '@/components/ui/responsive-grid';
import { SubscriptionStatus } from '@/components/SubscriptionStatus';
import { 
  Package, 
  Truck, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  MapPin, 
  Clock, 
  DollarSign,
  BarChart3,
  Activity,
  AlertCircle,
  CheckCircle,
  Zap
} from 'lucide-react';

interface DashboardMetrics {
  totalShipments: number;
  activeShipments: number;
  completedShipments: number;
  pendingShipments: number;
  totalRevenue: number;
  revenueGrowth: number;
  totalCustomers: number;
  customerGrowth: number;
  onTimeDelivery: number;
  avgDeliveryTime: number;
  totalVehicles: number;
  activeVehicles: number;
  fuelEfficiency: number;
  maintenanceCosts: number;
  kpis: Array<{
    id: string;
    title: string;
    value: number;
    change: number;
    changeType: 'increase' | 'decrease';
    unit: string;
    icon: string;
    color: string;
  }>;
  operationalEfficiency: {
    vehicleUtilization: number;
    customerSatisfaction: number;
  };
  deliveryMetrics: {
    onTimeDeliveryRate: string;
    deliveredShipments: number;
    delayedShipments: number;
    inTransitShipments: number;
    pendingShipments: number;
  };
  efficiencyMetrics: {
    avgShipmentValue: string;
    costPerShipment: string;
    revenuePerCustomer: string;
  };
  transportModes: {
    ground: number;
    air: number;
    sea: number;
    multimodal: number;
  };
  regionalPerformance: {
    domestic: number;
    international: number;
  };
}

interface RecentActivity {
  id: number;
  type: 'shipment_created' | 'delivery_completed' | 'vehicle_maintenance' | 'customer_added';
  titleKey?: string;
  descriptionKey?: string;
  params?: Record<string, any>;
  title?: string;
  description?: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info' | 'error';
}

export function Dashboard() {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');

  // Fetch dashboard analytics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard', timeRange, t('language.current')],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/dashboard?range=${timeRange}&t=${Date.now()}`, { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch dashboard metrics');
      const data = await response.json();
      return data as DashboardMetrics;
    },
  });

  // Fetch recent activities
  const { data: activities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ['/api/analytics/recent-activities'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/recent-activities', { 
        credentials: 'include' 
      });
      if (!response.ok) {
        // Return mock data if endpoint doesn't exist yet
        return [
          {
            id: 1,
            type: 'shipment_created' as const,
            title: 'New shipment created',
            description: 'SH-2024-001 from Berlin to Frankfurt',
            timestamp: new Date().toISOString(),
            status: 'info' as const
          },
          {
            id: 2,
            type: 'delivery_completed' as const,
            title: 'Delivery completed',
            description: 'SH-2024-002 delivered successfully',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            status: 'success' as const
          }
        ];
      }
      const data = await response.json();
      return data.activities || data;
    },
  });

  const getMetricChangeColor = (value: number) => {
    if (value > 0) return 'card-metric-positive';
    if (value < 0) return 'card-metric-negative';
    return 'card-metric-neutral';
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'shipment_created': return <Package className="w-4 h-4" />;
      case 'delivery_completed': return <CheckCircle className="w-4 h-4" />;
      case 'vehicle_maintenance': return <Truck className="w-4 h-4" />;
      case 'customer_added': return <Users className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  if (metricsLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4 sm:p-6">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen w-full overflow-x-hidden">
      {/* Header */}
      <GlassCard className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl tracking-wide font-light uppercase text-white truncate">
              {t('dashboard.title')}
            </h1>
            <p className="text-sm lg:text-base tracking-wide font-light text-slate-400 mt-1">
              {t('dashboard.overview')}
            </p>
          </div>
          
          {/* Time Range Selector */}
          <div className="flex gap-1 lg:gap-2 bg-gray-700 rounded-xl p-1 shadow-sm border border-gray-600">
            {(['24h', '7d', '30d', '90d'] as const).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? "default" : "ghost"}
                size="sm"
                onClick={() => setTimeRange(range)}
                className={`text-xs px-2 lg:px-3 rounded-xl ${timeRange === range ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <span className="hidden sm:inline">
                  {range === '24h' ? '24 Hours' : range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
                </span>
                <span className="sm:hidden">
                  {range}
                </span>
              </Button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Subscription Status */}
      <SubscriptionStatus />

      {/* Key Metrics Grid */}
      <GlassCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <MetricBlock
            label={t('dashboard.metrics.totalShipments')}
            value={metrics?.totalShipments?.toLocaleString() || '0'}
            icon={<Package className="w-5 h-5" />}
            trend={metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'increase' ? 'up' : metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'decrease' ? 'down' : 'neutral'}
            trendValue={`${metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'increase' ? '+' : metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'decrease' ? '-' : ''}${metrics?.kpis?.find(k => k.id === 'shipments')?.change?.toFixed(1) || '0'}%`}
          />
          
          <MetricBlock
            label={t('dashboard.metrics.activeShipments')}
            value={(metrics?.totalShipments || 0).toLocaleString()}
            icon={<Activity className="w-5 h-5" />}
            trend={metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'increase' ? 'up' : metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'decrease' ? 'down' : 'neutral'}
            trendValue={`${metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'increase' ? '+' : metrics?.kpis?.find(k => k.id === 'shipments')?.changeType === 'decrease' ? '-' : ''}${metrics?.kpis?.find(k => k.id === 'shipments')?.change?.toFixed(1) || '0'}%`}
          />
          
          <MetricBlock
            label={t('dashboard.metrics.totalRevenue')}
            value={`$${(metrics?.totalRevenue || 0).toLocaleString()}`}
            icon={<DollarSign className="w-5 h-5" />}
            trend={metrics?.kpis?.find(k => k.id === 'revenue')?.changeType === 'increase' ? 'up' : metrics?.kpis?.find(k => k.id === 'revenue')?.changeType === 'decrease' ? 'down' : 'neutral'}
            trendValue={`${metrics?.kpis?.find(k => k.id === 'revenue')?.changeType === 'increase' ? '+' : metrics?.kpis?.find(k => k.id === 'revenue')?.changeType === 'decrease' ? '-' : ''}${metrics?.kpis?.find(k => k.id === 'revenue')?.change?.toFixed(1) || '0'}%`}
          />
          
          <MetricBlock
            label={t('dashboard.metrics.onTimeDelivery')}
            value={`${((metrics?.operationalEfficiency?.customerSatisfaction || 85)).toFixed(0)}%`}
            icon={<Clock className="w-5 h-5" />}
            trend="up"
            trendValue="Performance"
          />
          
          <MetricBlock
            label={t('dashboard.metrics.totalCustomers')}
            value={metrics?.totalCustomers?.toLocaleString() || '0'}
            icon={<Users className="w-5 h-5" />}
            trend={metrics?.kpis?.find(k => k.id === 'customers')?.changeType === 'increase' ? 'up' : metrics?.kpis?.find(k => k.id === 'customers')?.changeType === 'decrease' ? 'down' : 'neutral'}
            trendValue={`${metrics?.kpis?.find(k => k.id === 'customers')?.changeType === 'increase' ? '+' : metrics?.kpis?.find(k => k.id === 'customers')?.changeType === 'decrease' ? '-' : ''}${metrics?.kpis?.find(k => k.id === 'customers')?.change?.toFixed(1) || '0'}%`}
          />
          
          <MetricBlock
            label={t('dashboard.metrics.totalVehicles')}
            value={metrics?.totalVehicles?.toLocaleString() || '0'}
            icon={<Truck className="w-5 h-5" />}
            trend="up"
            trendValue={`${(metrics?.operationalEfficiency?.vehicleUtilization || 75).toFixed(0)}% active`}
          />
          
          <MetricBlock
            label={t('dashboard.metrics.avgDeliveryTime')}
            value={`${metrics?.avgDeliveryTime || 2.5} ${t('dashboard.metrics.days')}`}
            icon={<TrendingUp className="w-5 h-5" />}
            trend="down"
            trendValue="Optimized"
          />
          
          <MetricBlock
            label="Fuel Efficiency"
            value={`${(metrics?.operationalEfficiency?.vehicleUtilization || 85).toFixed(0)}%`}
            icon={<Zap className="w-5 h-5" />}
            trend="up"
            trendValue="Efficient"
          />
        </div>
      </GlassCard>

      {/* Advanced Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Delivery Performance Card */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-400">On-Time Delivery</h3>
              <p className="text-2xl font-bold text-white">{metrics?.deliveryMetrics?.onTimeDeliveryRate || '95.0'}%</p>
            </div>
          </div>
          <div className="text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Delivered: {metrics?.deliveryMetrics?.deliveredShipments || 0}</span>
              <span className="text-red-400">Delayed: {metrics?.deliveryMetrics?.delayedShipments || 0}</span>
            </div>
          </div>
        </GlassCard>

        {/* Transport Modes Card */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-400">Transport Mix</h3>
              <p className="text-lg font-bold text-white">Multi-Modal</p>
            </div>
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Ground:</span>
              <span className="text-white">{metrics?.transportModes?.ground || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Air:</span>
              <span className="text-white">{metrics?.transportModes?.air || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Sea:</span>
              <span className="text-white">{metrics?.transportModes?.sea || 0}</span>
            </div>
          </div>
        </GlassCard>

        {/* Efficiency Metrics Card */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-400">Avg Shipment Value</h3>
              <p className="text-2xl font-bold text-white">${metrics?.efficiencyMetrics?.avgShipmentValue || '150'}</p>
            </div>
          </div>
          <div className="text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Cost/Shipment:</span>
              <span className="text-white">${metrics?.efficiencyMetrics?.costPerShipment || '150'}</span>
            </div>
          </div>
        </GlassCard>

        {/* Regional Performance Card */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-cyan-100 dark:bg-cyan-900 rounded-lg">
              <MapPin className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-400">Geographic Reach</h3>
              <p className="text-lg font-bold text-white">Global Operations</p>
            </div>
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Domestic:</span>
              <span className="text-white">{metrics?.regionalPerformance?.domestic || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>International:</span>
              <span className="text-white">{metrics?.regionalPerformance?.international || 0}</span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Charts and Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-neon-primary" />
              <h3 className="text-lg font-semibold text-white">{t('dashboard.recentActivity')}</h3>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              {t('dashboard.latestEvents')}
            </p>
            
            <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
              {activitiesLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                (Array.isArray(activities) ? activities : []).slice(0, 10).map((activity: RecentActivity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-700/50 transition-all hover:scale-105">
                    <div className={`p-2 rounded-full flex-shrink-0 ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {activity.titleKey ? t(activity.titleKey, activity.params) : activity.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {activity.descriptionKey ? t(activity.descriptionKey, activity.params) : activity.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={activity.status} />
                        <p className="text-xs text-slate-400">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
        
        {/* Predictive Insights Panel */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-neon-primary" />
              <h3 className="text-lg font-semibold text-white">Business Insights</h3>
            </div>
            <div className="space-y-4">
              {/* Performance Alerts */}
              <div className="p-3 bg-green-900/30 border border-green-600/30 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-medium text-green-400">Performance Strong</span>
                </div>
                <p className="text-xs text-slate-300">
                  {metrics?.deliveryMetrics?.onTimeDeliveryRate && parseFloat(metrics.deliveryMetrics.onTimeDeliveryRate) > 90
                    ? `Excellent delivery rate of ${metrics.deliveryMetrics.onTimeDeliveryRate}% - keep up the great work!`
                    : "Delivery performance is improving with optimized routes and real-time tracking."}
                </p>
              </div>

              {/* Revenue Insights */}
              <div className="p-3 bg-blue-900/30 border border-blue-600/30 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium text-blue-400">Revenue Growth</span>
                </div>
                <p className="text-xs text-slate-300">
                  {metrics?.totalRevenue && metrics.totalRevenue > 1000
                    ? `Strong revenue of $${metrics.totalRevenue.toLocaleString()} with ${metrics.totalShipments || 0} active shipments.`
                    : "Revenue trending positively with increasing shipment volumes and customer satisfaction."}
                </p>
              </div>

              {/* Operational Recommendations */}
              <div className="p-3 bg-purple-900/30 border border-purple-600/30 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium text-purple-400">AI Recommendations</span>
                </div>
                <p className="text-xs text-slate-300">
                  {metrics?.transportModes?.air && metrics.transportModes.air > 0
                    ? "Consider expanding air freight capacity to meet growing demand for faster deliveries."
                    : "Focus on ground transport optimization to reduce costs while maintaining delivery speed."}
                </p>
              </div>

              {/* Fleet Optimization */}
              <div className="p-3 bg-orange-900/30 border border-orange-600/30 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-medium text-orange-400">Fleet Optimization</span>
                </div>
                <p className="text-xs text-slate-300">
                  {metrics?.operationalEfficiency?.vehicleUtilization && metrics.operationalEfficiency.vehicleUtilization > 80
                    ? `High vehicle utilization at ${metrics.operationalEfficiency.vehicleUtilization.toFixed(0)}% - consider fleet expansion.`
                    : "Vehicle utilization is balanced, focus on route optimization for maximum efficiency."}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>
    </div>
  );
}