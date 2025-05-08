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

export default function Dashboard() {
  const { isError } = useQuery({ 
    queryKey: ['/api/dashboard'],
  });

  const { toast } = useToast();
  const { user } = useAuth();

  // Use useEffect for side effects like showing toast messages
  useEffect(() => {
    if (isError) {
      toast({
        title: "Error loading dashboard",
        description: "Failed to load dashboard data. Please try again later.",
        variant: "destructive",
      });
    }
  }, [isError, toast]);

  return (
    <div className="space-y-8">
      {/* Admin Tools Banner */}
      <div className="relative mb-4 rounded-xl bg-gradient-to-r from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-800 p-4 shadow-md overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        
        <div className="relative flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
          <div>
            <h3 className="text-lg font-semibold">Upgraded App Design</h3>
            <p className="text-sm text-muted-foreground">
              Visit these pages to see the new Trustworthy App design
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/demo/users">
              <Button size="sm" variant="outline" className="border-primary/20 shadow-sm">
                <UserCog className="h-4 w-4 mr-2 text-primary" />
                <span>User Management</span>
              </Button>
            </Link>
            <Link href="/demo/vehicle-management">
              <Button size="sm" variant="outline" className="border-primary/20 shadow-sm">
                <Truck className="h-4 w-4 mr-2 text-primary" />
                <span>Vehicle Management</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Welcome section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Welcome back, {user?.fullName?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your logistics operations today
          </p>
        </div>
        
        <div className="flex items-center mt-4 md:mt-0 gap-2 bg-secondary/10 px-3 py-2 rounded-full">
          <Shield className="h-4 w-4 text-secondary" />
          <span className="text-sm font-medium text-secondary">System Status: Normal</span>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Shipments</p>
              <h3 className="text-2xl font-bold mt-1">32</h3>
              <p className="text-xs text-green-600 mt-1 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> +5% from last week
              </p>
            </div>
            <div className="p-2 rounded-lg bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Carriers</p>
              <h3 className="text-2xl font-bold mt-1">12</h3>
              <p className="text-xs text-green-600 mt-1 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> +2 new carriers added
              </p>
            </div>
            <div className="p-2 rounded-lg bg-secondary/10">
              <Users className="h-5 w-5 text-secondary" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Warehouse Capacity</p>
              <h3 className="text-2xl font-bold mt-1">78%</h3>
              <p className="text-xs text-amber-600 mt-1 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> +12% from last month
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Shield className="h-5 w-5 text-amber-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-md border border-gray-100 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">AI Recommendations</p>
              <h3 className="text-2xl font-bold mt-1">8</h3>
              <p className="text-xs text-blue-600 mt-1 flex items-center">
                <Zap className="h-3 w-3 mr-1" /> New suggestions available
              </p>
            </div>
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Zap className="h-5 w-5 text-blue-500" />
            </div>
          </div>
        </div>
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
