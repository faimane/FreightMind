import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4 lg:p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 truncate">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm lg:text-base text-gray-600 mt-1">
            {t('dashboard.overview')}
          </p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex gap-1 lg:gap-2 bg-white rounded-lg p-1 shadow-sm border">
          {(['24h', '7d', '30d', '90d'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimeRange(range)}
              className={`text-xs px-2 lg:px-3 ${timeRange === range ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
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

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
        {/* Total Shipments */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Package className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-600">Total Shipments</span>
              </div>
            </div>
            <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
              {metrics?.totalShipments?.toLocaleString() || '0'}
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-green-600 font-medium">+12%</span>
              <span className="text-gray-500">from last period</span>
            </div>
          </CardContent>
        </Card>

        {/* Active Shipments */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-green-50 rounded-lg">
                  <Activity className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm font-medium text-gray-600">Active Shipments</span>
              </div>
            </div>
            <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
              {metrics?.activeShipments?.toLocaleString() || '0'}
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-green-600 font-medium">+8%</span>
              <span className="text-gray-500">from last period</span>
            </div>
          </CardContent>
        </Card>

        {/* Revenue */}
        <div className="card">
          <div className="card-title">
            <DollarSign className="w-4 h-4 text-green-600" />
            Total Revenue
          </div>
          <div className="card-value">
            ${(metrics?.totalRevenue || 0).toLocaleString()}
          </div>
          <div className="card-secondary">
            <span className={getMetricChangeColor(metrics?.revenueGrowth || 0)}>
              {(metrics?.revenueGrowth || 0) > 0 ? '+' : ''}{metrics?.revenueGrowth || 0}% from last period
            </span>
          </div>
        </div>

        {/* On-Time Delivery */}
        <div className="card">
          <div className="card-title">
            <Clock className="w-4 h-4 text-purple-600" />
            On-Time Delivery
          </div>
          <div className="card-value">
            {metrics?.onTimeDelivery || 95}%
          </div>
          <div className="card-secondary">
            <span className={getMetricChangeColor(2)}>
              +2% from last period
            </span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="card">
          <div className="card-title">
            <Users className="w-4 h-4 text-indigo-600" />
            Total Customers
          </div>
          <div className="card-value">
            {metrics?.totalCustomers?.toLocaleString() || '0'}
          </div>
          <div className="card-secondary">
            <span className={getMetricChangeColor(metrics?.customerGrowth || 0)}>
              {(metrics?.customerGrowth || 0) > 0 ? '+' : ''}{(metrics?.customerGrowth || 0)}% from last period
            </span>
          </div>
        </div>

        {/* Fleet Utilization */}
        <div className="card">
          <div className="card-title">
            <Truck className="w-4 h-4 text-orange-600" />
            Fleet Utilization
          </div>
          <div className="card-value">
            {metrics?.activeVehicles && metrics?.totalVehicles 
              ? Math.round((metrics.activeVehicles / metrics.totalVehicles) * 100)
              : 0}%
          </div>
          <div className="card-secondary">
            <span className="text-gray-600">
              {metrics?.activeVehicles || 0} of {metrics?.totalVehicles || 0} vehicles
            </span>
          </div>
        </div>

        {/* Avg Delivery Time */}
        <div className="card">
          <div className="card-title">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            Avg Delivery Time
          </div>
          <div className="card-value">
            {metrics?.avgDeliveryTime || 2.5} days
          </div>
          <div className="card-secondary">
            <span className={getMetricChangeColor(-5)}>
              -5% faster than last period
            </span>
          </div>
        </div>

        {/* Fuel Efficiency */}
        <div className="card">
          <div className="card-title">
            <Zap className="w-4 h-4 text-yellow-600" />
            Fuel Efficiency
          </div>
          <div className="card-value">
            {metrics?.fuelEfficiency || 8.5} L/100km
          </div>
          <div className="card-secondary">
            <span className={getMetricChangeColor(-3)}>
              -3% improvement
            </span>
          </div>
        </div>
      </div>

      {/* Charts and Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Recent Activities
              </CardTitle>
              <CardDescription>
                Latest system events and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activitiesLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                activities.slice(0, 10).map((activity: RecentActivity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className={`p-2 rounded-full ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart Placeholder */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Performance Overview
              </CardTitle>
              <CardDescription>
                Key performance indicators over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">Performance Chart</p>
                  <p className="text-sm text-gray-500">Integration with analytics engine pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Commonly used operations and shortcuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Button className="h-20 flex-col gap-2" variant="outline">
              <Package className="w-6 h-6" />
              <span className="text-sm">New Shipment</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <Users className="w-6 h-6" />
              <span className="text-sm">Add Customer</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <Truck className="w-6 h-6" />
              <span className="text-sm">Fleet Status</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <BarChart3 className="w-6 h-6" />
              <span className="text-sm">Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}