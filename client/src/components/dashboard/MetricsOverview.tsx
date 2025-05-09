import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Truck as TruckIcon, 
  Clock as ClockIcon, 
  Warehouse as WarehouseIcon, 
  Banknote as BanknoteIcon,
  TrendingUp as TrendingUpIcon, 
  TrendingDown as TrendingDownIcon,
  Shield,
  Check
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/lib/language-context";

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
  const { t } = useLanguage();

  // For demonstration purposes, we'll hard-code the monthly revenue
  // In a real application, this would come from the API
  const monthlyRevenue = 58340;

  return (
    <div className="space-y-6">
      {/* Section title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{t('dashboard.performance_metrics')}</h2>
          <p className="text-muted-foreground">{t('dashboard.metrics_overview')}</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/5 rounded-full px-3 py-1.5 border border-primary/20">
          <Shield className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium text-primary">{t('security.verified_metrics')}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Active Shipments Card */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
          <CardHeader className="pb-2 pt-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium text-muted-foreground">{t('dashboard.active_shipments')}</CardTitle>
              <div className="p-2 rounded-lg bg-primary/10">
                <TruckIcon className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-6 space-y-3">
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-bold">
                {isLoading ? "..." : data?.activeShipments || 0}
              </h3>
              <div className="flex items-center text-sm bg-green-50 dark:bg-green-950/50 text-green-600 dark:text-green-400 rounded-full px-2 py-0.5 mb-1">
                <TrendingUpIcon className="h-3 w-3 mr-1" />
                <span className="font-medium">12%</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('common.compared_to_last_week')}</span>
              <div className="flex items-center">
                <Check className="h-3 w-3 mr-1 text-green-500" />
                <span className="text-green-600 font-medium">{t('common.on_track')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Pending Deliveries Card */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
          <CardHeader className="pb-2 pt-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium text-muted-foreground">{t('dashboard.pending_deliveries')}</CardTitle>
              <div className="p-2 rounded-lg bg-warning/10">
                <ClockIcon className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-6 space-y-3">
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-bold">
                {isLoading ? "..." : data?.pendingDeliveries || 0}
              </h3>
              <div className="flex items-center text-sm bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-full px-2 py-0.5 mb-1">
                <TrendingDownIcon className="h-3 w-3 mr-1" />
                <span className="font-medium">3%</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('common.compared_to_last_week')}</span>
              <div className="flex items-center">
                <Check className="h-3 w-3 mr-1 text-amber-500" />
                <span className="text-amber-600 font-medium">{t('common.monitoring')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Warehouse Usage Card */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
          <CardHeader className="pb-2 pt-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium text-muted-foreground">{t('dashboard.warehouse_usage')}</CardTitle>
              <div className="p-2 rounded-lg bg-secondary/10">
                <WarehouseIcon className="h-5 w-5 text-secondary" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-6 space-y-3">
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-bold">
                {isLoading ? "..." : `${data?.warehouseUsage || 0}%`}
              </h3>
            </div>
            <div className="space-y-2">
              <Progress 
                value={isLoading ? 0 : data?.warehouseUsage || 0} 
                className="h-2" 
                indicatorClassName={`${
                  (data?.warehouseUsage || 0) > 80 
                    ? 'bg-red-500' 
                    : (data?.warehouseUsage || 0) > 60 
                      ? 'bg-amber-500' 
                      : 'bg-secondary'
                }`} 
              />
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{t('common.available_space')}</span>
                <span className="font-medium">
                  {isLoading ? "..." : `${100 - (data?.warehouseUsage || 0)}%`}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Monthly Revenue Card */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
          <CardHeader className="pb-2 pt-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium text-muted-foreground">{t('dashboard.monthly_revenue')}</CardTitle>
              <div className="p-2 rounded-lg bg-accent/10">
                <BanknoteIcon className="h-5 w-5 text-accent" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-6 space-y-3">
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-bold">
                ${monthlyRevenue.toLocaleString()}
              </h3>
              <div className="flex items-center text-sm bg-green-50 dark:bg-green-950/50 text-green-600 dark:text-green-400 rounded-full px-2 py-0.5 mb-1">
                <TrendingUpIcon className="h-3 w-3 mr-1" />
                <span className="font-medium">8.2%</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('common.compared_to_last_month')}</span>
              <div className="flex items-center">
                <Check className="h-3 w-3 mr-1 text-green-500" />
                <span className="text-green-600 font-medium">{t('common.on_target')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
