import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightIcon, TruckIcon, CheckCircleIcon, PackageIcon, AlertTriangleIcon } from "lucide-react";
import { Link } from "wouter";
import { format, isToday, isYesterday } from "date-fns";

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

  const activities = data?.recentActivities || [];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'shipment_created':
      case 'shipment_departed':
      case 'shipment_updated':
        return <TruckIcon className="text-primary text-sm" />;
      case 'shipment_delivered':
        return <CheckCircleIcon className="text-success text-sm" />;
      case 'inventory_added':
      case 'inventory_updated':
      case 'inventory_received':
        return <PackageIcon className="text-info text-sm" />;
      case 'shipment_delayed':
        return <AlertTriangleIcon className="text-warning text-sm" />;
      default:
        return <TruckIcon className="text-primary text-sm" />;
    }
  };

  const getActivityBgClass = (type: string) => {
    if (type.includes('delivered')) return "bg-success bg-opacity-10";
    if (type.includes('delayed')) return "bg-warning bg-opacity-10";
    if (type.includes('inventory')) return "bg-info bg-opacity-10";
    return "bg-primary bg-opacity-10";
  };

  const formatActivityDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return `Today, ${format(date, 'h:mm a')}`;
    } else if (isYesterday(date)) {
      return `Yesterday, ${format(date, 'h:mm a')}`;
    } else {
      return format(date, 'MMM dd, yyyy h:mm a');
    }
  };

  return (
    <Card>
      <CardHeader className="px-6 py-4 border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-800">Recent Activities</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <div className="animate-pulse space-y-4 w-full">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-start">
                    <div className="h-8 w-8 rounded-full bg-gray-200 mr-3"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activities.length === 0 ? (
            <div className="py-4 text-center text-gray-500">
              No recent activities
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-start">
                <div className={`w-8 h-8 rounded-full ${getActivityBgClass(activity.type)} flex items-center justify-center mr-3 mt-1 flex-shrink-0`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div>
                  <p className="text-sm text-gray-800" dangerouslySetInnerHTML={{ __html: activity.description.replace(/#([A-Za-z0-9-]+)/g, '<span class="text-primary font-medium">#$1</span>') }} />
                  <p className="text-xs text-gray-500">{formatActivityDate(activity.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-4">
          <Button variant="link" className="text-primary hover:text-primary/80 p-0 flex items-center text-sm font-medium">
            <span>View All Activities</span>
            <ArrowRightIcon className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
