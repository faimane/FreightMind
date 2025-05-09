import { DriverLocationConfig } from "@/components/driver/DriverLocationConfig";
import { useLanguage } from "@/lib/language-context";
import { ProtectedRoute } from "@/lib/protected-route";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function DriverLocationConfigPage() {
  const { t } = useLanguage();
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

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
          <p className="mb-4">{t('You do not have permission to access this page. Only admins can generate driver location configurations.')}</p>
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
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('Driver Location Configuration')}</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <p className="text-lg mb-6">
            {t('Generate configuration files for your drivers to enable real-time location tracking. Each driver can be assigned to a specific vehicle.')}
          </p>

          <DriverLocationConfig />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">{t('Instructions')}</h2>
          <ol className="list-decimal pl-6 space-y-3">
            <li>
              {t('Select a driver and a vehicle from the dropdown menus above')}
            </li>
            <li>
              {t('Click "Generate Configuration File" to create a unique configuration file')}
            </li>
            <li>
              {t('Send this file to your driver - you can email it or use any file sharing method')}
            </li>
            <li>
              {t('The driver should upload this file on the Driver Location Tracking page')}
            </li>
            <li>
              {t('Once connected, you can view the driver\'s real-time location on the admin map')}
            </li>
          </ol>
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">{t('Note')}</h3>
            <p className="text-blue-700 dark:text-blue-300 text-sm">
              {t('Location updates occur every 2 minutes to balance accuracy with battery life. The driver must keep the tracking page open on their device for continued tracking.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}