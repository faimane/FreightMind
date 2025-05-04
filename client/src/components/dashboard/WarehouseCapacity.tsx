import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "wouter";

interface Warehouse {
  id: number;
  name: string;
  location: string;
  capacity: number;
  usedSpace: number;
}

export default function WarehouseCapacity() {
  const { data, isLoading } = useQuery<{ warehousesData: Warehouse[] }>({
    queryKey: ['/api/dashboard']
  });

  const warehouses = data?.warehousesData || [];

  const getUsagePercentage = (used: number, capacity: number) => {
    return Math.round((used / capacity) * 100);
  };

  const getUsageColorClass = (percentage: number) => {
    if (percentage >= 90) return "bg-warning";
    if (percentage >= 50) return "bg-secondary";
    return "bg-secondary";
  };

  const getTextColorClass = (percentage: number) => {
    if (percentage >= 90) return "text-warning";
    if (percentage >= 50) return "text-gray-700";
    return "text-gray-700";
  };

  return (
    <Card>
      <CardHeader className="px-6 py-4 border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-800">Warehouse Capacity</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <div className="animate-pulse space-y-3 w-full">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-4 bg-gray-200 rounded w-12"></div>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          ) : warehouses.length === 0 ? (
            <div className="py-4 text-center text-gray-500">
              No warehouse data available
            </div>
          ) : (
            warehouses.map((warehouse) => {
              const usagePercentage = getUsagePercentage(warehouse.usedSpace, warehouse.capacity);
              return (
                <div key={warehouse.id}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{warehouse.name}</span>
                    <span className={`text-sm font-medium ${getTextColorClass(usagePercentage)}`}>
                      {usagePercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`${getUsageColorClass(usagePercentage)} h-2.5 rounded-full`}
                      style={{ width: `${usagePercentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="mt-4">
          <Link href="/warehouse">
            <Button variant="link" className="text-primary hover:text-primary/80 p-0 flex items-center text-sm font-medium">
              <span>View All Warehouses</span>
              <ArrowRightIcon className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
