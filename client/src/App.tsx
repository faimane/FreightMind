import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/lib/auth";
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

function Router() {
  const [location] = useLocation();
  
  // Don't wrap the login page with AppLayout
  if (location === "/login") {
    return (
      <Switch>
        <Route path="/login" component={Login} />
      </Switch>
    );
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/shipments" component={Shipments} />
        <Route path="/shipments/:id" component={ShipmentDetails} />
        <Route path="/warehouse" component={Warehouse} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/settings" component={Settings} />
        <Route path="/document-scanner" component={DocumentScanner} />
        <Route path="/shipping-recommendations" component={ShippingRecommendationsPage} />
        <Route path="/ar-preview" component={ARPreview} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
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
