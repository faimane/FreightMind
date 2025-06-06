import React, { lazy, Suspense } from "react";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import { RoleProtectedRoute } from "@/lib/role-protected-route";
import { Loader2 } from "lucide-react";
import AuthPage from "@/pages/auth-page";
import AuthTest from "@/pages/auth-test";
import FuturisticLayout from "@/components/layout/FuturisticLayout";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { LanguageProvider } from "@/lib/language-context";

// Eagerly loaded core components
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Shipments from "@/pages/shipments";

// Preview pages for design review (no auth required)
import UsersPreview from "@/pages/demo/users-preview";
import VehicleManagementPreview from "@/pages/demo/vehicle-management-preview";

// Lazy load heavy or less frequently accessed components
const ShipmentDetails = lazy(() => import("@/pages/shipment-details"));
const Warehouse = lazy(() => import("@/pages/warehouse"));
const Inventory = lazy(() => import("@/pages/inventory"));
const Customers = lazy(() => import("@/pages/customers"));
const Routes = lazy(() => import("@/pages/routes"));
const Analytics = lazy(() => import("@/pages/analytics"));
const Settings = lazy(() => import("@/pages/settings"));
// QR/barcode scanner removed as requested
const ShippingRecommendationsPage = lazy(() => import("@/pages/shipping-recommendations"));
const DeviceManagement = lazy(() => import("@/pages/device-management"));
const Messaging = lazy(() => import("@/pages/messaging"));

// Subscription related components
const SubscriptionPlans = lazy(() => import("@/pages/subscription/plans"));
const SubscriptionCheckout = lazy(() => import("@/pages/subscription/checkout"));
const SubscriptionSuccess = lazy(() => import("@/pages/subscription/success"));

const VehicleManagement = lazy(() => import("@/pages/vehicle-management"));
// VehicleExport page has been removed
// Removed VehicleSelector as it's now integrated into vehicle management
const Users = lazy(() => import("@/pages/users"));
const Integrations = lazy(() => import("@/pages/integrations"));
const SocialSharing = lazy(() => import("@/pages/social-sharing"));
const DriverLocationConfig = lazy(() => import("@/pages/driver-location-config"));
const DriverTracking = lazy(() => import("@/pages/driver-tracking"));
const ShipmentMatching = lazy(() => import("@/pages/shipment-matching"));
const AdminDriverTracking = lazy(() => import("@/pages/admin-driver-tracking"));
const ShipmentBooking = lazy(() => import("@/pages/shipment-booking"));
const MyBookings = lazy(() => import("@/pages/my-bookings"));
const ShipmentBookingsFeed = lazy(() => import("@/pages/shipment-bookings-feed"));
const MultiModalOptimization = lazy(() => import("@/pages/multimodal-optimization"));
const AIRecommendations = lazy(() => import("@/pages/ai-recommendations"));
const DocumentGenerator = lazy(() => import("@/pages/document-generator"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen p-2 sm:p-4">
    <div className="text-center">
      <Loader2 className="h-9 w-9 sm:h-12 sm:w-12 animate-spin text-primary mx-auto mb-2 sm:mb-4" />
      <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Loading component...</p>
    </div>
  </div>
);

// HOC to wrap a component with the FuturisticLayout
function withAppLayout(Component: React.ComponentType<any>) {
  return function WithFuturisticLayoutComponent(props: any) {
    return (
      <FuturisticLayout>
        <Component {...props} />
      </FuturisticLayout>
    );
  };
}

// Wrap each component with the AppLayout
const DashboardPage = withAppLayout(Dashboard);
const ShipmentsPage = withAppLayout(Shipments);
const ShipmentDetailsPage = withAppLayout(ShipmentDetails);
const WarehousePage = withAppLayout(Warehouse);
const InventoryPage = withAppLayout(Inventory);
const CustomersPage = withAppLayout(Customers);
const RoutesPage = withAppLayout(Routes);
const AnalyticsPage = withAppLayout(Analytics);
const SettingsPage = withAppLayout(Settings);
// QrBarcodeScannerPage removed as requested
const ShippingRecommendationsPageWithLayout = withAppLayout(ShippingRecommendationsPage);
const DeviceManagementPage = withAppLayout(DeviceManagement);

// Subscription pages with app layout
const SubscriptionPlansPageWithLayout = withAppLayout(SubscriptionPlans);
const SubscriptionCheckoutPageWithLayout = withAppLayout(SubscriptionCheckout);
const SubscriptionSuccessPageWithLayout = withAppLayout(SubscriptionSuccess);

const VehicleManagementPage = withAppLayout(VehicleManagement);
// VehicleExportPage has been removed
// Removed VehicleSelectorPage as it's now integrated into vehicle management
const UsersPage = withAppLayout(Users);
const IntegrationsPage = withAppLayout(Integrations);
const SocialSharingPage = withAppLayout(SocialSharing);
const DriverLocationConfigPage = withAppLayout(DriverLocationConfig);
const DriverTrackingPage = withAppLayout(DriverTracking);
const AdminDriverTrackingPage = withAppLayout(AdminDriverTracking);

const ShipmentBookingPage = withAppLayout(ShipmentBooking);
const MyBookingsPage = withAppLayout(MyBookings);
const ShipmentBookingsFeedPage = withAppLayout(ShipmentBookingsFeed);
const ShipmentMatchingPage = withAppLayout(ShipmentMatching);
const MultiModalOptimizationPage = withAppLayout(MultiModalOptimization);
const AIRecommendationsPage = withAppLayout(AIRecommendations);
const DocumentGeneratorPage = withAppLayout(DocumentGenerator);
const MessagingPage = withAppLayout(Messaging);
const NotFoundPage = withAppLayout(NotFound);

// Wrapper component to apply Suspense to lazy-loaded components
function SuspenseWrapper({ component: Component }: { component: React.ComponentType<any> }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  );
}

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();
  
  // Show loading state when checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-7 w-7 sm:h-8 sm:w-8 animate-spin text-primary mx-auto mb-2 sm:mb-4" />
          <p className="text-muted-foreground text-xs sm:text-sm">Loading application...</p>
        </div>
      </div>
    );
  }
  
  // Public routes that don't require authentication
  if (location === "/auth" || location === "/auth-test" || location === "/demo/users" || location === "/demo/vehicle-management") {
    // If already authenticated, redirect to dashboard from auth page, but allow demo routes
    if (user && location === "/auth") {
      return <Redirect to="/" />;
    }
    
    return (
      <Switch>
        <Route path="/auth" component={AuthPage} />
        <Route path="/auth-test" component={AuthTest} />
        <Route path="/demo/users" component={UsersPreview} />
        <Route path="/demo/vehicle-management" component={VehicleManagementPreview} />
      </Switch>
    );
  }

  // Protected routes
  return (
    <Switch>
      <ProtectedRoute path="/" component={DashboardPage} />
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/shipments" component={ShipmentsPage} />
      
      {/* Wrap lazy-loaded components with Suspense */}
      <ProtectedRoute 
        path="/shipments/:id" 
        component={() => <SuspenseWrapper component={ShipmentDetailsPage} />} 
      />
      <ProtectedRoute 
        path="/warehouse" 
        component={() => <SuspenseWrapper component={WarehousePage} />}
      />
      <ProtectedRoute 
        path="/inventory" 
        component={() => <SuspenseWrapper component={InventoryPage} />} 
      />
      <ProtectedRoute 
        path="/customers" 
        component={() => <SuspenseWrapper component={CustomersPage} />} 
      />
      <ProtectedRoute 
        path="/routes" 
        component={() => <SuspenseWrapper component={RoutesPage} />} 
      />
      <ProtectedRoute 
        path="/analytics" 
        component={() => <SuspenseWrapper component={AnalyticsPage} />}
      />
      <ProtectedRoute 
        path="/settings" 
        component={() => <SuspenseWrapper component={SettingsPage} />} 
      />
      {/* QR/barcode scanner routes removed as requested */}
      <ProtectedRoute 
        path="/shipping-recommendations" 
        component={() => <SuspenseWrapper component={ShippingRecommendationsPageWithLayout} />} 
      />
      <ProtectedRoute 
        path="/device-management" 
        component={() => <SuspenseWrapper component={DeviceManagementPage} />} 
      />

      <ProtectedRoute 
        path="/vehicle-management" 
        component={() => <SuspenseWrapper component={VehicleManagementPage} />}
      />
      {/* Vehicle export page has been removed */}
      {/* Vehicle selector route removed - now integrated into vehicle management */}
      <ProtectedRoute 
        path="/users" 
        component={() => <SuspenseWrapper component={UsersPage} />}
      />
      <ProtectedRoute 
        path="/integrations" 
        component={() => <SuspenseWrapper component={IntegrationsPage} />}
      />
      <ProtectedRoute 
        path="/social-sharing" 
        component={() => <SuspenseWrapper component={SocialSharingPage} />}
      />
      <ProtectedRoute 
        path="/driver-location-config" 
        component={() => <SuspenseWrapper component={DriverLocationConfigPage} />}
      />
      <ProtectedRoute 
        path="/driver-tracking" 
        component={() => <SuspenseWrapper component={DriverTrackingPage} />}
      />
      <ProtectedRoute 
        path="/admin-driver-tracking" 
        component={() => <SuspenseWrapper component={AdminDriverTrackingPage} />}
      />

      <ProtectedRoute 
        path="/shipment-booking" 
        component={() => <SuspenseWrapper component={ShipmentBookingPage} />}
      />
      <ProtectedRoute 
        path="/my-bookings" 
        component={() => <SuspenseWrapper component={MyBookingsPage} />}
      />
      <RoleProtectedRoute 
        path="/shipment-bookings-feed" 
        component={() => <SuspenseWrapper component={ShipmentBookingsFeedPage} />}
        allowedRoles={['admin', 'warehouse_staff']}
      />
      <RoleProtectedRoute 
        path="/shipment-matching" 
        component={() => <SuspenseWrapper component={ShipmentMatchingPage} />}
        allowedRoles={['admin', 'warehouse_staff']}
      />
      <ProtectedRoute 
        path="/multimodal-optimization" 
        component={() => <SuspenseWrapper component={MultiModalOptimizationPage} />}
      />
      <ProtectedRoute 
        path="/ai-recommendations" 
        component={() => <SuspenseWrapper component={AIRecommendationsPage} />}
      />
      <ProtectedRoute 
        path="/shipment-matching" 
        component={() => <SuspenseWrapper component={ShipmentMatching} />}
      />
      <ProtectedRoute 
        path="/document-generator" 
        component={() => <SuspenseWrapper component={DocumentGeneratorPage} />}
      />
      <ProtectedRoute 
        path="/messaging" 
        component={() => <SuspenseWrapper component={MessagingPage} />}
      />
      <ProtectedRoute 
        path="/subscription/plans" 
        component={() => <SuspenseWrapper component={SubscriptionPlansPageWithLayout} />}
      />
      <ProtectedRoute 
        path="/subscription/checkout" 
        component={() => <SuspenseWrapper component={SubscriptionCheckoutPageWithLayout} />}
      />
      <ProtectedRoute 
        path="/subscription/success" 
        component={() => <SuspenseWrapper component={SubscriptionSuccessPageWithLayout} />}
      />
      <Route component={NotFoundPage} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <AuthProvider>
            <Router />
            <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;