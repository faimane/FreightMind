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
import ARPreview from "@/pages/ar-preview";
import Login from "@/pages/login";
import AppLayout from "@/components/layout/AppLayout";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { createAuthenticatedPage } from "@/lib/create-authenticated-page";

// Wrap each component with the AppLayout
const DashboardPage = createAuthenticatedPage(Dashboard);
const ShipmentsPage = createAuthenticatedPage(Shipments);
const ShipmentDetailsPage = createAuthenticatedPage(ShipmentDetails);
const WarehousePage = createAuthenticatedPage(Warehouse);
const InventoryPage = createAuthenticatedPage(Inventory);
const AnalyticsPage = createAuthenticatedPage(Analytics);
const SettingsPage = createAuthenticatedPage(Settings);
const DocumentScannerPage = createAuthenticatedPage(DocumentScanner);
const ShippingRecommendationsPageWithLayout = createAuthenticatedPage(ShippingRecommendationsPage);
const ARPreviewPage = createAuthenticatedPage(ARPreview);
const NotFoundPage = createAuthenticatedPage(NotFound);

function Router() {
  const [location] = useLocation();
  
  // Public routes
  if (location === "/login") {
    return (
      <Switch>
        <Route path="/login" component={Login} />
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
      <ProtectedRoute path="/ar-preview" component={ARPreviewPage} />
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
