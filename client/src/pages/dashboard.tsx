import MetricsOverview from "@/components/dashboard/MetricsOverview";
import ShipmentTracker from "@/components/dashboard/ShipmentTracker";
import WarehouseCapacity from "@/components/dashboard/WarehouseCapacity";
import RecentActivities from "@/components/dashboard/RecentActivities";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Package, TrendingUp, Shield, Zap, Users, UserCog, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLanguage } from "@/lib/language-context";

export default function Dashboard() {
  const { isError } = useQuery({ 
    queryKey: ['/api/dashboard'],
  });

  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useLanguage();

  // Use useEffect for side effects like showing toast messages
  useEffect(() => {
    if (isError) {
      toast({
        title: t('dashboard.error_loading'),
        description: t('dashboard.failed_to_load'),
        variant: "destructive",
      });
    }
  }, [isError, toast, t]);

  return (
    <div className="space-y-8">

      {/* Welcome section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t('common.welcome_back')}, {user?.fullName?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('common.logistics_operations')}
          </p>
        </div>
        
        <div className="flex items-center mt-4 md:mt-0 gap-2 bg-secondary/10 px-3 py-2 rounded-full">
          <Shield className="h-4 w-4 text-secondary" />
          <span className="text-sm font-medium text-secondary">{t('security.system_status')}: {t('security.normal')}</span>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Shipments - Link to Shipments Page */}
        <Link href="/shipments" className="block group">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:bg-white hover:shadow-lg group-hover:border-primary/50 cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('dashboard.active_shipments')}</p>
                <h3 className="text-2xl font-bold mt-1">32</h3>
                <p className="text-xs text-green-600 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +5% {t('common.from_last_week')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors duration-200">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* Total Carriers - Link to Vehicle Management */}
        <Link href="/vehicle-management" className="block group">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:bg-white hover:shadow-lg group-hover:border-secondary/50 cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('dashboard.total_carriers')}</p>
                <h3 className="text-2xl font-bold mt-1">12</h3>
                <p className="text-xs text-green-600 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +2 {t('common.new_carriers_added')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors duration-200">
                <Users className="h-5 w-5 text-secondary" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* Warehouse Capacity - Link to Warehouse Page */}
        <Link href="/warehouse" className="block group">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:bg-white hover:shadow-lg group-hover:border-amber-500/50 cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('dashboard.warehouse_capacity')}</p>
                <h3 className="text-2xl font-bold mt-1">78%</h3>
                <p className="text-xs text-amber-600 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +12% {t('common.from_last_month')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors duration-200">
                <Shield className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* AI Recommendations - Link to Shipping Recommendations */}
        <Link href="/shipping-recommendations" className="block group">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:bg-white hover:shadow-lg group-hover:border-blue-500/50 cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('dashboard.ai_recommendations')}</p>
                <h3 className="text-2xl font-bold mt-1">8</h3>
                <p className="text-xs text-blue-600 mt-1 flex items-center">
                  <Zap className="h-3 w-3 mr-1" /> {t('common.new_suggestions')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors duration-200">
                <Zap className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </div>
        </Link>
      </div>
      
      {/* Metrics Overview */}
      <MetricsOverview />
      
      {/* Shipment Tracker */}
      <ShipmentTracker />
      
      {/* Bottom Row: Warehouse Capacity and Recent Activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <WarehouseCapacity />
        <RecentActivities />
      </div>
    </div>
  );
}
