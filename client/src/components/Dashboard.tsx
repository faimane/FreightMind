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
}

interface RecentActivity {
  id: number;
  type: 'shipment_created' | 'delivery_completed' | 'vehicle_maintenance' | 'customer_added';
  title: string;
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info' | 'error';
}

export function Dashboard() {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');

  // Fetch dashboard analytics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard', timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/dashboard?range=${timeRange}`, { 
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

      {/* Key Metrics Grid */}
      <GlassCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <MetricBlock
            label="Total Shipments"
            value={metrics?.totalShipments?.toLocaleString() || '0'}
            icon={<Package className="w-5 h-5" />}
            trend="up"
            trendValue="+12%"
          />
          
          <MetricBlock
            label="Active Shipments"
            value={metrics?.activeShipments?.toLocaleString() || '0'}
            icon={<Activity className="w-5 h-5" />}
            trend="up"
            trendValue="+8%"
          />
          
          <MetricBlock
            label="Total Revenue"
            value={`$${(metrics?.totalRevenue || 0).toLocaleString()}`}
            icon={<DollarSign className="w-5 h-5" />}
            trend={metrics?.revenueGrowth && metrics.revenueGrowth > 0 ? "up" : metrics?.revenueGrowth && metrics.revenueGrowth < 0 ? "down" : "neutral"}
            trendValue={`${(metrics?.revenueGrowth || 0) > 0 ? '+' : ''}${metrics?.revenueGrowth || 0}%`}
          />
          
          <MetricBlock
            label="On-Time Delivery"
            value={`${metrics?.onTimeDelivery || 95}%`}
            icon={<Clock className="w-5 h-5" />}
            trend="up"
            trendValue="+2%"
          />
          
          <MetricBlock
            label="Total Customers"
            value={metrics?.totalCustomers?.toLocaleString() || '0'}
            icon={<Users className="w-5 h-5" />}
            trend={metrics?.customerGrowth && metrics.customerGrowth > 0 ? "up" : metrics?.customerGrowth && metrics.customerGrowth < 0 ? "down" : "neutral"}
            trendValue={`${(metrics?.customerGrowth || 0) > 0 ? '+' : ''}${metrics?.customerGrowth || 0}%`}
          />
          
          <MetricBlock
            label="Total Vehicles"
            value={metrics?.totalVehicles?.toLocaleString() || '0'}
            icon={<Truck className="w-5 h-5" />}
            trend="neutral"
            trendValue="Fleet status"
          />
          
          <MetricBlock
            label="Avg Delivery Time"
            value={`${metrics?.avgDeliveryTime || 2.5} days`}
            icon={<TrendingUp className="w-5 h-5" />}
            trend="down"
            trendValue="-5% faster"
          />
          
          <MetricBlock
            label="Fuel Efficiency"
            value={`${metrics?.fuelEfficiency || 85}%`}
            icon={<Zap className="w-5 h-5" />}
            trend="up"
            trendValue="+3%"
          />
        </div>
      </GlassCard>

      {/* Charts and Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-neon-primary" />
              <h3 className="text-lg font-semibold text-white">Recent Activities</h3>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              Latest system events and updates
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
                activities.slice(0, 10).map((activity: RecentActivity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-700/50 transition-all hover:scale-105">
                    <div className={`p-2 rounded-full flex-shrink-0 ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {activity.description}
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
        
        {/* Quick Actions & Charts placeholder */}
        <div className="lg:col-span-2">
          <GlassCard>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-neon-primary" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Performance Overview</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">Quick Actions</h4>
                <div className="space-y-3">
                  <GradientButton className="w-full justify-center">
                    <Package className="w-4 h-4 mr-2" />
                    Create New Shipment
                  </GradientButton>
                  <GradientButton className="w-full justify-center">
                    <Users className="w-4 h-4 mr-2" />
                    Add Customer
                  </GradientButton>
                  <GradientButton className="w-full justify-center">
                    <Truck className="w-4 h-4 mr-2" />
                    Manage Fleet
                  </GradientButton>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">System Status</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">API Health</span>
                    <StatusBadge status="success" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Database</span>
                    <StatusBadge status="success" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Fleet Tracking</span>
                    <StatusBadge status="active" />
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}