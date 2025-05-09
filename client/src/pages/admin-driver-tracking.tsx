import { DriverTrackingMap } from "@/components/driver/DriverTrackingMap";
import { useLanguage } from "@/lib/language-context";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { InfoIcon } from "lucide-react";

export default function AdminDriverTrackingPage() {
  const { t } = useLanguage();
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  if (!user) {
    return null;
  }

  // Check if the user is an admin
  if (user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-red-50 border border-red-500 text-red-800 p-6 rounded-lg max-w-md">
          <h2 className="text-lg font-bold mb-2">{t('Access Denied')}</h2>
          <p className="mb-4">{t('You do not have permission to access this page. Only admins can view the driver tracking map.')}</p>
          <button
            className="bg-primary text-white px-4 py-2 rounded-md"
            onClick={() => setLocation("/")}
          >
            {t('Go Back to Dashboard')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-7xl">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('Live Driver Tracking')}</h1>
          <p className="text-muted-foreground">{t('Track all your drivers in real time')}</p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setLocation("/driver-location-config")}
          >
            {t('Generate Driver Configs')}
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg mb-6">
          <InfoIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-blue-800 dark:text-blue-300">{t('About Driver Tracking')}</h3>
            <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">
              {t('This map shows the real-time locations of all your drivers who have the tracking system active. Locations update automatically every 2 minutes. To add a new driver to the tracking system, go to "Generate Driver Configs" and create a configuration file for the driver.')}
            </p>
          </div>
        </div>

        <DriverTrackingMap />
      </div>
    </div>
  );
}