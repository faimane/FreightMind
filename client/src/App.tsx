import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ProtectedRoute } from "@/lib/protected-route";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import AuthPage from "@/pages/auth-page";
import LoginPage from "@/pages/login";
import AppLayout from "@/components/layout/AppLayout";
import { ThemeProvider } from "@/components/ui/theme-provider";

// Eagerly loaded core components
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Shipments from "@/pages/shipments";

// Lazy load heavy or less frequently accessed components
const ShipmentDetails = lazy(() => import("@/pages/shipment-details"));
const Warehouse = lazy(() => import("@/pages/warehouse"));
const Inventory = lazy(() => import("@/pages/inventory"));
const Analytics = lazy(() => import("@/pages/analytics"));
const Settings = lazy(() => import("@/pages/settings"));
const DocumentScanner = lazy(() => import("@/pages/document-scanner"));
const ShippingRecommendationsPage = lazy(() => import("@/pages/shipping-recommendations"));
const DeviceManagement = lazy(() => import("@/pages/device-management"));
const FreightMatching = lazy(() => import("@/pages/freight-matching"));
const VehicleManagement = lazy(() => import("@/pages/vehicle-management"));
const Users = lazy(() => import("@/pages/users"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen p-4">
    <div className="text-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
      <p className="text-muted-foreground text-lg">Loading component...</p>
    </div>
  </div>
);

// HOC to wrap a component with the AppLayout
function withAppLayout(Component: React.ComponentType<any>) {
  return function WithAppLayoutComponent(props: any) {
    return (
      <AppLayout>
        <Component {...props} />
      </AppLayout>
    );
  };
}

// Wrap each component with the AppLayout
const DashboardPage = withAppLayout(Dashboard);
const ShipmentsPage = withAppLayout(Shipments);
const ShipmentDetailsPage = withAppLayout(ShipmentDetails);
const WarehousePage = withAppLayout(Warehouse);
const InventoryPage = withAppLayout(Inventory);
const AnalyticsPage = withAppLayout(Analytics);
const SettingsPage = withAppLayout(Settings);
const DocumentScannerPage = withAppLayout(DocumentScanner);
const ShippingRecommendationsPageWithLayout = withAppLayout(ShippingRecommendationsPage);
const DeviceManagementPage = withAppLayout(DeviceManagement);
const FreightMatchingPage = withAppLayout(FreightMatching);
const VehicleManagementPage = withAppLayout(VehicleManagement);
const UsersPage = withAppLayout(Users);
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
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();
  
  // Show loading state when checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading application...</p>
        </div>
      </div>
    );
  }
  
  // Public routes that don't require authentication
  if (location === "/auth" || location === "/login") {
    // If already authenticated, redirect to dashboard
    if (isAuthenticated) {
      return <Redirect to="/" />;
    }
    
    return (
      <Switch>
        <Route path="/auth" component={AuthPage} />
        <Route path="/login" component={LoginPage} />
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
        roles={["admin", "warehouse_staff"]} 
      />
      <ProtectedRoute 
        path="/inventory" 
        component={() => <SuspenseWrapper component={InventoryPage} />} 
      />
      <ProtectedRoute 
        path="/analytics" 
        component={() => <SuspenseWrapper component={AnalyticsPage} />} 
        roles={["admin"]} 
      />
      <ProtectedRoute 
        path="/settings" 
        component={() => <SuspenseWrapper component={SettingsPage} />} 
      />
      <ProtectedRoute 
        path="/document-scanner" 
        component={() => <SuspenseWrapper component={DocumentScannerPage} />} 
      />
      <ProtectedRoute 
        path="/shipping-recommendations" 
        component={() => <SuspenseWrapper component={ShippingRecommendationsPageWithLayout} />} 
      />
      <ProtectedRoute 
        path="/device-management" 
        component={() => <SuspenseWrapper component={DeviceManagementPage} />} 
      />
      <ProtectedRoute 
        path="/freight-matching/:id?" 
        component={() => <SuspenseWrapper component={FreightMatchingPage} />} 
      />
      <ProtectedRoute 
        path="/vehicle-management" 
        component={() => <SuspenseWrapper component={VehicleManagementPage} />} 
        roles={["admin"]} 
      />
      <ProtectedRoute 
        path="/users" 
        component={() => <SuspenseWrapper component={UsersPage} />} 
        roles={["admin"]} 
      />
      <Route component={NotFoundPage} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
