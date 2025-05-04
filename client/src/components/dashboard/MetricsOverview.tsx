import { Card, CardContent } from "@/components/ui/card";
import { 
  TruckIcon, 
  ClockIcon, 
  WarehouseIcon, 
  BanknoteIcon,
  TrendingUpIcon, 
  TrendingDownIcon 
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface MetricsData {
  activeShipments: number;
  pendingDeliveries: number;
  warehouseUsage: number;
  monthlyRevenue?: number;
}

export default function MetricsOverview() {
  const { data, isLoading } = useQuery<MetricsData>({ 
    queryKey: ['/api/dashboard'],
  });

  // For demonstration purposes, we'll hard-code the monthly revenue
  // In a real application, this would come from the API
  const monthlyRevenue = 58340;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Active Shipments Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Active Shipments</p>
              <h3 className="text-2xl font-semibold text-gray-800">
                {isLoading ? "..." : data?.activeShipments || 0}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary bg-opacity-10 flex items-center justify-center">
              <TruckIcon className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-green-500 flex items-center text-sm">
              <TrendingUpIcon className="h-4 w-4 mr-1" /> 12%
            </span>
            <span className="text-gray-500 text-sm ml-2">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Pending Deliveries Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Deliveries</p>
              <h3 className="text-2xl font-semibold text-gray-800">
                {isLoading ? "..." : data?.pendingDeliveries || 0}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-warning bg-opacity-10 flex items-center justify-center">
              <ClockIcon className="h-6 w-6 text-warning" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-red-500 flex items-center text-sm">
              <TrendingDownIcon className="h-4 w-4 mr-1" /> 3%
            </span>
            <span className="text-gray-500 text-sm ml-2">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Warehouse Usage Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Warehouse Usage</p>
              <h3 className="text-2xl font-semibold text-gray-800">
                {isLoading ? "..." : `${data?.warehouseUsage || 0}%`}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-secondary bg-opacity-10 flex items-center justify-center">
              <WarehouseIcon className="h-6 w-6 text-secondary" />
            </div>
          </div>
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-secondary h-2.5 rounded-full" 
                style={{ width: `${isLoading ? 0 : data?.warehouseUsage || 0}%` }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Monthly Revenue Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Monthly Revenue</p>
              <h3 className="text-2xl font-semibold text-gray-800">
                ${monthlyRevenue.toLocaleString()}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-accent bg-opacity-10 flex items-center justify-center">
              <BanknoteIcon className="h-6 w-6 text-accent" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-green-500 flex items-center text-sm">
              <TrendingUpIcon className="h-4 w-4 mr-1" /> 8.2%
            </span>
            <span className="text-gray-500 text-sm ml-2">from last month</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
