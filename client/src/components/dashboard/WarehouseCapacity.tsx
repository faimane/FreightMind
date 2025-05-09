import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowRight,
  Warehouse as WarehouseIcon, 
  Shield, 
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/language-context";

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
  const { t } = useLanguage();

  const warehouses = data?.warehousesData || [];

  const getUsagePercentage = (used: number, capacity: number) => {
    return Math.round((used / capacity) * 100);
  };

  const getWarehouseStatus = (percentage: number) => {
    if (percentage >= 90) {
      return {
        status: t('warehouse.status.critical'),
        color: "text-red-600 dark:text-red-400",
        bgColor: "bg-red-100 dark:bg-red-900/20",
        icon: <AlertTriangle className="h-3 w-3 mr-1 text-red-600 dark:text-red-400" />
      };
    } else if (percentage >= 75) {
      return {
        status: t('warehouse.status.warning'),
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "bg-amber-100 dark:bg-amber-900/20",
        icon: <AlertTriangle className="h-3 w-3 mr-1 text-amber-600 dark:text-amber-400" />
      };
    } else {
      return {
        status: t('warehouse.status.good'),
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/20",
        icon: <CheckCircle2 className="h-3 w-3 mr-1 text-green-600 dark:text-green-400" />
      };
    }
  };

  return (
    <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
      <CardHeader className="pb-2 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">{t('dashboard.warehouse_capacity')}</CardTitle>
            <CardDescription>{t('dashboard.storage_utilization_description')}</CardDescription>
          </div>
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
            <Shield className="h-3 w-3 mr-1 text-primary" />
            <span className="text-xs font-medium">{t('common.monitored')}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <div className="animate-pulse space-y-6 w-full">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                    </div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="flex justify-end">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : warehouses.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="bg-muted/30 p-3 rounded-full">
                <WarehouseIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{t('warehouse.no_warehouses')}</h3>
                <p className="text-muted-foreground text-sm mt-1">{t('warehouse.add_warehouses_prompt')}</p>
              </div>
              <Button variant="default" className="mt-2 rounded-lg">{t('warehouse.add_warehouse')}</Button>
            </div>
          ) : (
            warehouses.map((warehouse) => {
              const usagePercentage = getUsagePercentage(warehouse.usedSpace, warehouse.capacity);
              const status = getWarehouseStatus(usagePercentage);
              return (
                <div key={warehouse.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <WarehouseIcon className="h-4 w-4 text-secondary" />
                      <span className="font-medium">{warehouse.name}</span>
                    </div>
                    <div className={`flex items-center px-2 py-0.5 rounded-full text-xs ${status.bgColor} ${status.color}`}>
                      {status.icon}
                      <span>{status.status}</span>
                    </div>
                  </div>
                  
                  <Progress 
                    value={usagePercentage} 
                    className="h-2" 
                    indicatorClassName={`${
                      usagePercentage > 90 
                        ? 'bg-red-500' 
                        : usagePercentage > 75 
                          ? 'bg-amber-500' 
                          : 'bg-green-500'
                    }`} 
                  />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{warehouse.usedSpace.toLocaleString()} / {warehouse.capacity.toLocaleString()} {t('warehouse.units')}</span>
                    <span className="font-medium">{usagePercentage}% {t('warehouse.utilized')}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        {warehouses.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Link href="/warehouse">
              <Button variant="outline" size="sm" className="rounded-full gap-1 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary">
                <span>{t('warehouse.view_all_warehouses')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
