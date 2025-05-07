import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/lib/protected-route";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Shipments from "@/pages/shipments";
import ShipmentDetails from "@/pages/shipment-details";
import Warehouse from "@/pages/warehouse";
import Inventory from "@/pages/inventory";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import DocumentScanner from "@/pages/document-scanner";
import ShippingRecommendationsPage from "@/pages/shipping-recommendations";
import DeviceManagement from "@/pages/device-management";
import ARPreview from "@/pages/ar-preview";
import MapsExample from "@/pages/maps-example";
import Login from "@/pages/login";
import AuthPage from "@/pages/auth-page";
import AppLayout from "@/components/layout/AppLayout";
import { ThemeProvider } from "@/components/ui/theme-provider";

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
const ARPreviewPage = withAppLayout(ARPreview);
const MapsExamplePage = withAppLayout(MapsExample);
const NotFoundPage = withAppLayout(NotFound);

function Router() {
  const [location] = useLocation();
  
  // Public routes that don't require authentication
  if (location === "/auth") {
    return (
      <Switch>
        <Route path="/auth" component={AuthPage} />
      </Switch>
    );
  }

  // Protected routes
  return (
    <Switch>
      <ProtectedRoute path="/" component={DashboardPage} />
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/shipments" component={ShipmentsPage} />
      <ProtectedRoute path="/shipments/:id" component={ShipmentDetailsPage} />
      <ProtectedRoute path="/warehouse" component={WarehousePage} roles={["admin", "warehouse_staff"]} />
      <ProtectedRoute path="/inventory" component={InventoryPage} />
      <ProtectedRoute path="/analytics" component={AnalyticsPage} roles={["admin"]} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      <ProtectedRoute path="/document-scanner" component={DocumentScannerPage} />
      <ProtectedRoute path="/shipping-recommendations" component={ShippingRecommendationsPageWithLayout} />
      <ProtectedRoute path="/device-management" component={DeviceManagementPage} />
      <ProtectedRoute path="/ar-preview" component={ARPreviewPage} />
      <ProtectedRoute path="/maps-example" component={MapsExamplePage} />
      <Route path="/login" component={AuthPage} /> {/* Legacy path for compatibility */}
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
