import { DriverLocationUploader } from "@/components/driver/DriverLocationUploader";
import { useLanguage } from "@/lib/language-context";
import { ProtectedRoute } from "@/lib/protected-route";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function DriverTrackingPage() {
  const { t } = useLanguage();
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  // Redirect to login if not authenticated
  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('Driver Location Tracking')}</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <p className="text-lg mb-6">
            {t('Upload your driver configuration file to start sharing your location with the logistics team.')}
          </p>

          <DriverLocationUploader />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">{t('Instructions')}</h2>
          <ol className="list-decimal pl-6 space-y-3">
            <li>
              {t('You should have received a configuration file from your administrator')}
            </li>
            <li>
              {t('Click on the upload area above and select this file')}
            </li>
            <li>
              {t('Verify and connect using the button that appears')}
            </li>
            <li>
              {t('Allow location access when prompted by your browser')}
            </li>
            <li>
              {t('Keep this page open while driving to continuously share your location')}
            </li>
          </ol>
          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">{t('Important')}</h3>
            <p className="text-yellow-700 dark:text-yellow-300 text-sm">
              {t('Your location is only shared while this page is open. The application sends updates every 2 minutes to minimize battery usage. Make sure your device has adequate battery or is connected to a power source during tracking.')}
            </p>
          </div>

          <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <h3 className="font-semibold text-green-800 dark:text-green-300 mb-2">{t('Privacy')}</h3>
            <p className="text-green-700 dark:text-green-300 text-sm">
              {t('Your location is only shared with authorized administrators and only while you are on duty. You can stop sharing your location at any time by clicking the "Stop Location Tracking" button or by closing this page.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}