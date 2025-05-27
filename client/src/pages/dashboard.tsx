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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom duration-700">

      {/* Enhanced Welcome section with dynamic animations */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-3xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent animate-pulse" style={{ animationDuration: '3s' }}>
            {t('common.welcome_back')}, {user?.fullName?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground text-lg">
            {t('common.logistics_operations')}
          </p>
        </div>
        
        <div className="flex items-center mt-4 md:mt-0 gap-2 bg-gradient-to-r from-green-500/10 to-emerald-500/10 px-4 py-3 rounded-2xl border border-green-200/50 dark:border-green-800/50 hover:scale-105 transition-transform duration-300">
          <div className="relative">
            <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <span className="text-sm font-medium text-green-700 dark:text-green-300">
            {t('security.system_status')}: {t('security.normal')}
          </span>
        </div>
      </div>

      {/* Enhanced Quick Stats Row with staggered animations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Shipments - Enhanced with dynamic effects */}
        <Link href="/shipments" className="block group animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '100ms' }}>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Active Shipments
                </p>
                <h3 className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">
                  32
                </h3>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +5% From last week
                </p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Package className="h-6 w-6 text-primary" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* Total Carriers - Enhanced with staggered animation */}
        <Link href="/vehicle-management" className="block group animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '200ms' }}>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Total Carriers
                </p>
                <h3 className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">
                  12
                </h3>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +2 New carriers added
                </p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/10">
                <Users className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* Warehouse Capacity - Enhanced with staggered animation */}
        <Link href="/warehouse" className="block group animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '300ms' }}>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Warehouse Capacity
                </p>
                <h3 className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">
                  78%
                </h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> +12% From last month
                </p>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10">
                <Shield className="h-6 w-6 text-amber-500" />
              </div>
            </div>
          </div>
        </Link>
        
        {/* AI Recommendations - Enhanced with staggered animation */}
        <Link href="/shipping-recommendations" className="block group animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: '400ms' }}>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  AI Recommendations
                </p>
                <h3 className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">
                  8
                </h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 flex items-center">
                  <Zap className="h-3 w-3 mr-1" /> New suggestions
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/10">
                <Zap className="h-6 w-6 text-blue-500" />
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
