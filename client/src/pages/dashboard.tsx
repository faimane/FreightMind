import MetricsOverview from "@/components/dashboard/MetricsOverview";
import ShipmentTracker from "@/components/dashboard/ShipmentTracker";
import WarehouseCapacity from "@/components/dashboard/WarehouseCapacity";
import RecentActivities from "@/components/dashboard/RecentActivities";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { isError } = useQuery({ 
    queryKey: ['/api/dashboard'],
  });

  const { toast } = useToast();

  if (isError) {
    toast({
      title: "Error loading dashboard",
      description: "Failed to load dashboard data. Please try again later.",
      variant: "destructive",
    });
  }

  return (
    <div className="space-y-8 p-1">
      <h1 className="text-2xl font-bold tracking-tight mb-6">Dashboard Overview</h1>
      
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
