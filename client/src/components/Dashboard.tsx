import React, { useState, Component } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'wouter';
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
  Zap,
  Ship,
  Plane,
  Brain,
  LayoutDashboard
} from 'lucide-react';

function QuickActionsCard() {
  const { t } = useTranslation();
  const actions = [
    { label: t('dashboard.quickActionLabels.newShipment'), icon: Package, href: '/shipments', color: 'text-blue-400', bg: 'bg-blue-500/10 hover:bg-blue-500/20' },
    { label: t('dashboard.quickActionLabels.fleetView'), icon: Truck, href: '/fleet', color: 'text-orange-400', bg: 'bg-orange-500/10 hover:bg-orange-500/20' },
    { label: t('dashboard.quickActionLabels.aiInsights'), icon: Brain, href: '/contextual-insights', color: 'text-cyan-400', bg: 'bg-cyan-500/10 hover:bg-cyan-500/20' },
    { label: t('dashboard.quickActionLabels.customers'), icon: Users, href: '/customers', color: 'text-emerald-400', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20' },
  ];
  return (
    <div className="rounded-xl border p-5 h-full" style={{ background: 'var(--theme-card)', borderColor: 'var(--theme-border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-[#00C9B1]/10 flex items-center justify-center">
          <Zap className="w-4 h-4 text-[#00C9B1]" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider font-medium" style={{ color: 'var(--theme-text-muted)' }}>{t('dashboard.quickActions')}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{t('dashboard.quickActionsDesc')}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ label, icon: Icon, href, color, bg }) => (
          <Link key={href} href={href}>
            <div className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-100 dark:border-white/5 cursor-pointer transition-all ${bg}`}>
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 text-center leading-tight">{label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

class DashboardErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-64 p-8">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl text-red-400 mb-2">Dashboard failed to load</h2>
          <p className="text-gray-400 text-sm mb-4">
            {(this.state.error as Error | null)?.message || 'Unknown error'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Reload Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface RealMetrics {
  totalShipments: number;
  activeShipments: number;
  completedShipments: number;
  totalRevenue: number;
  totalCustomers: number;
  totalVehicles: number;
  avgDeliveryTime: number;
  onTimeDeliveryRate: number;
  transportModes: {
    ground: number;
    air: number;
    sea: number;
  };
  recentRevenue: number;
  monthlyGrowth: number;
}

interface Activity {
  id: number;
  title: string;
  description: string;
  type: string;
  status: 'pending' | 'completed' | 'in_progress' | 'delayed';
  timestamp: string;
}

export function Dashboard() {
  const { t } = useTranslation();
  
  // Fetch real metrics from database
  const { data: realMetrics, isLoading: metricsLoading } = useQuery<RealMetrics>({
    queryKey: ['/api/dashboard/real-metrics'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/real-metrics', { 
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to fetch real metrics');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds for real-time data
  });

  // Fetch recent activities
  const { data: activities = [], isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/analytics/recent-activities'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/recent-activities', { 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error('Failed to fetch activities');
      return response.json();
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'delayed': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'shipment': return <Package className="w-4 h-4" />;
      case 'booking': return <Truck className="w-4 h-4" />;
      case 'customer': return <Users className="w-4 h-4" />;
      case 'vehicle': return <Truck className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  if (metricsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <DashboardErrorBoundary>
    <div className="p-4 md:p-6 space-y-6 max-w-full" style={{ backgroundColor: 'var(--theme-bg)', minHeight: '100vh' }}>
      {/* Welcome banner for empty state */}
      {!metricsLoading && !realMetrics?.totalShipments && (
        <div className="mb-2 p-4 rounded-lg border border-teal-800 bg-teal-900/20">
          <p className="text-teal-400 text-sm text-center">
            🚛 {t('dashboard.welcomeMessage')}
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" style={{ color: 'var(--theme-text)' }}>
            {t('dashboard.title', 'Real-Time Business Dashboard')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {t('dashboard.subtitle')}
          </p>
        </div>
        
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {/* Total Shipments */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.totalShipments')}
            </CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.totalShipments?.toLocaleString() || '0'}
            </div>
            <div className="flex items-center space-x-1 text-xs">
              {realMetrics?.monthlyGrowth ? (
                realMetrics.monthlyGrowth > 0 ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-600">+{realMetrics.monthlyGrowth.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-500" />
                    <span className="text-red-600">{realMetrics.monthlyGrowth.toFixed(1)}%</span>
                  </>
                )
              ) : (
                <span className="text-gray-500">{t('dashboard.metrics.noChange')}</span>
              )}
              <span className="text-gray-500">{t('dashboard.metrics.vsLastMonth')}</span>
            </div>
          </CardContent>
        </Card>

        {/* Active Shipments */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.activeShipments')}
            </CardTitle>
            <Activity className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.activeShipments?.toLocaleString() || '0'}
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.currentlyInTransit')}
            </div>
          </CardContent>
        </Card>

        {/* Total Revenue */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.totalRevenue')}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ${realMetrics?.totalRevenue?.toLocaleString() || '0'}
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.recentLabel')}: ${realMetrics?.recentRevenue?.toLocaleString() || '0'}
            </div>
          </CardContent>
        </Card>

        {/* On-Time Delivery */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.onTimeDelivery')}
            </CardTitle>
            <Clock className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.onTimeDeliveryRate?.toFixed(1) || '0.0'}%
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.avgDeliveryTime')}: {realMetrics?.avgDeliveryTime || '0'} {t('dashboard.metrics.days')}
            </div>
          </CardContent>
        </Card>

        {/* Total Customers */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.totalCustomers')}
            </CardTitle>
            <Users className="h-4 w-4 text-cyan-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.totalCustomers?.toLocaleString() || '0'}
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.activeAccounts')}
            </div>
          </CardContent>
        </Card>

        {/* Fleet Size */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.fleetSize')}
            </CardTitle>
            <Truck className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.totalVehicles?.toLocaleString() || '0'}
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.vehiclesManaged')}
            </div>
          </CardContent>
        </Card>

        {/* Transport Modes */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.transportMix')}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1">
                  <Truck className="h-3 w-3" /> {t('dashboard.metrics.groundTransport')}
                </span>
                <span className="font-medium">{realMetrics?.transportModes?.ground || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1">
                  <Plane className="h-3 w-3" /> {t('dashboard.metrics.airTransport')}
                </span>
                <span className="font-medium">{realMetrics?.transportModes?.air || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1">
                  <Ship className="h-3 w-3" /> {t('dashboard.metrics.seaTransport')}
                </span>
                <span className="font-medium">{realMetrics?.transportModes?.sea || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Completed Shipments */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('dashboard.metrics.completedShipments')}
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {realMetrics?.completedShipments?.toLocaleString() || '0'}
            </div>
            <div className="text-xs text-gray-500">
              {t('dashboard.metrics.successfullyDelivered')}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities and Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActionsCard />
        </div>

        {/* Business Insights */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {t('dashboard.insights.title')}
              </CardTitle>
              <CardDescription>
                {t('dashboard.insights.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Performance Status */}
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-800 dark:text-green-400">
                      {realMetrics?.totalShipments && realMetrics.totalShipments > 0 ? t('dashboard.insights.activeOperations') : t('dashboard.insights.readyToStart')}
                    </span>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    {realMetrics?.totalShipments && realMetrics.totalShipments > 0 
                      ? `You have ${realMetrics.totalShipments} total shipments with ${realMetrics.activeShipments} currently active. Your on-time delivery rate is ${realMetrics.onTimeDeliveryRate?.toFixed(1) || 0}%.`
                      : 'Your logistics platform is ready to manage shipments. Create your first shipment to start tracking performance metrics.'
                    }
                  </p>
                </div>

                {/* Revenue Insights */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-800 dark:text-blue-400">{t('dashboard.insights.revenueTracking')}</span>
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {realMetrics?.totalRevenue && realMetrics.totalRevenue > 0
                      ? `Total revenue of $${realMetrics.totalRevenue.toLocaleString()} generated from your logistics operations.`
                      : 'Revenue tracking will begin once you start processing shipments and billing customers.'
                    }
                  </p>
                </div>

                {/* Fleet Status */}
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Truck className="h-4 w-4 text-purple-600" />
                    <span className="font-medium text-purple-800 dark:text-purple-400">{t('dashboard.insights.fleetManagement')}</span>
                  </div>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    {realMetrics?.totalVehicles && realMetrics.totalVehicles > 0
                      ? `Managing ${realMetrics.totalVehicles} vehicles in your fleet. Optimize routes and track performance in real-time.`
                      : 'Add vehicles to your fleet to start optimizing routes and tracking vehicle performance.'
                    }
                  </p>
                </div>

                {/* Customer Base */}
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-orange-600" />
                    <span className="font-medium text-orange-800 dark:text-orange-400">{t('dashboard.insights.customerGrowth')}</span>
                  </div>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    {realMetrics?.totalCustomers && realMetrics.totalCustomers > 0
                      ? `Serving ${realMetrics.totalCustomers} customers with your logistics services. Focus on customer satisfaction to drive growth.`
                      : 'Start adding customers to build your client base and track customer satisfaction metrics.'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            {t('dashboard.activities.title')}
          </CardTitle>
          <CardDescription>
            {t('dashboard.activities.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activitiesLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : activities.length > 0 ? (
              activities.slice(0, 10).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div className="p-1 rounded-full bg-blue-100 dark:bg-blue-900/30">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {activity.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className={getStatusColor(activity.status)}>
                        {activity.status}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>{t('dashboard.activities.noActivities')}</p>
                <p className="text-xs">{t('dashboard.activities.noActivitiesDesc')}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
    </DashboardErrorBoundary>
  );
}