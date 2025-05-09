import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowRight, 
  Truck as TruckIcon, 
  CheckCircle as CheckCircleIcon, 
  Package as PackageIcon, 
  AlertTriangle as AlertIcon,
  Bell as BellIcon,
  History as HistoryIcon, 
  Shield,
  UserCircle2,
  BarChart
} from "lucide-react";
import { Link } from "wouter";
import { format, isToday, isYesterday } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/language-context";

interface Activity {
  id: number;
  type: string;
  description: string;
  entityId?: number;
  entityType?: string;
  userId?: number;
  createdAt: string;
  user?: {
    fullName: string;
  };
}

export default function RecentActivities() {
  const { data, isLoading } = useQuery<{ recentActivities: Activity[] }>({
    queryKey: ['/api/dashboard']
  });
  const { t } = useLanguage();

  const activities = data?.recentActivities || [];

  const getActivityDetails = (type: string) => {
    switch (type) {
      case 'shipment_created':
        return {
          icon: <TruckIcon className="h-4 w-4" />,
          bgColor: "bg-blue-100 dark:bg-blue-900/20",
          iconColor: "text-blue-600 dark:text-blue-400"
        };
      case 'shipment_departed':
        return {
          icon: <TruckIcon className="h-4 w-4" />,
          bgColor: "bg-indigo-100 dark:bg-indigo-900/20",
          iconColor: "text-indigo-600 dark:text-indigo-400"
        };
      case 'shipment_updated':
        return {
          icon: <TruckIcon className="h-4 w-4" />,
          bgColor: "bg-purple-100 dark:bg-purple-900/20",
          iconColor: "text-purple-600 dark:text-purple-400"
        };
      case 'shipment_delivered':
        return {
          icon: <CheckCircleIcon className="h-4 w-4" />,
          bgColor: "bg-green-100 dark:bg-green-900/20",
          iconColor: "text-green-600 dark:text-green-400"
        };
      case 'inventory_added':
        return {
          icon: <PackageIcon className="h-4 w-4" />,
          bgColor: "bg-cyan-100 dark:bg-cyan-900/20",
          iconColor: "text-cyan-600 dark:text-cyan-400"
        };
      case 'inventory_updated':
        return {
          icon: <PackageIcon className="h-4 w-4" />,
          bgColor: "bg-teal-100 dark:bg-teal-900/20",
          iconColor: "text-teal-600 dark:text-teal-400"
        };
      case 'inventory_received':
        return {
          icon: <PackageIcon className="h-4 w-4" />,
          bgColor: "bg-emerald-100 dark:bg-emerald-900/20",
          iconColor: "text-emerald-600 dark:text-emerald-400"
        };
      case 'shipment_delayed':
        return {
          icon: <AlertIcon className="h-4 w-4" />,
          bgColor: "bg-amber-100 dark:bg-amber-900/20",
          iconColor: "text-amber-600 dark:text-amber-400"
        };
      default:
        return {
          icon: <BellIcon className="h-4 w-4" />,
          bgColor: "bg-gray-100 dark:bg-gray-800",
          iconColor: "text-gray-600 dark:text-gray-400"
        };
    }
  };

  const formatActivityDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return t('common.today_at', { time: format(date, 'h:mm a') });
    } else if (isYesterday(date)) {
      return t('common.yesterday_at', { time: format(date, 'h:mm a') });
    } else {
      return format(date, 'MMM dd, yyyy • h:mm a');
    }
  };

  const highlightTextWithTags = (text: string) => {
    return text.replace(
      /#([A-Za-z0-9-]+)/g, 
      '<span class="text-primary font-medium">#$1</span>'
    );
  };

  return (
    <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-md">
      <CardHeader className="pb-2 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">{t('dashboard.activity_feed')}</CardTitle>
            <CardDescription>{t('dashboard.latest_updates')}</CardDescription>
          </div>
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
            <Shield className="h-3 w-3 mr-1 text-primary" />
            <span className="text-xs font-medium">{t('common.real_time')}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          {isLoading ? (
            <div className="animate-pulse space-y-6 w-full">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="bg-muted/30 p-3 rounded-full">
                <HistoryIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{t('activity.no_recent')}</h3>
                <p className="text-muted-foreground text-sm mt-1">{t('activity.will_appear')}</p>
              </div>
              <Button variant="outline" className="mt-2 rounded-lg">{t('common.refresh')}</Button>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-1 bottom-10 w-0.5 bg-gray-100 dark:bg-gray-800"></div>
              
              <div className="space-y-6">
                {activities.map((activity) => {
                  const details = getActivityDetails(activity.type);
                  return (
                    <div key={activity.id} className="flex gap-4 relative">
                      <div className={`w-10 h-10 rounded-full ${details.bgColor} flex items-center justify-center flex-shrink-0 z-10`}>
                        <div className={details.iconColor}>
                          {details.icon}
                        </div>
                      </div>
                      <div className="flex-1 bg-muted/10 rounded-lg p-3 border border-muted/20">
                        <div className="flex items-center gap-2 mb-1">
                          {activity.user?.fullName && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <UserCircle2 className="h-3 w-3" />
                              <span>{activity.user.fullName}</span>
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <BarChart className="h-3 w-3" />
                            <span className="capitalize">{activity.type.replace(/_/g, ' ')}</span>
                          </div>
                        </div>
                        <p 
                          className="text-sm" 
                          dangerouslySetInnerHTML={{ 
                            __html: highlightTextWithTags(activity.description) 
                          }} 
                        />
                        <p className="text-xs text-muted-foreground mt-2 font-medium">
                          {formatActivityDate(activity.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        
        {activities.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Link href="/activities">
              <Button variant="outline" size="sm" className="rounded-full gap-1 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary">
                <span>{t('activity.view_all')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
