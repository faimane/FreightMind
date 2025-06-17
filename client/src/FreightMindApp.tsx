import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Truck, 
  Boxes, 
  LineChart, 
  Brain, 
  CreditCard, 
  Settings, 
  Star 
} from "lucide-react";
import FleetManagementPage from './pages/FleetManagementPage';
import { Dashboard as EnhancedDashboard } from './components/Dashboard';
import { ContextualAIInsights } from './components/ContextualAIInsights';
import AccountSettingsPage from './pages/AccountSettingsPage';
import { CustomersPageModern } from './components/CustomersPageModern';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import DarkModeToggle from './components/ui/DarkModeToggle';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import BillingPage from './pages/BillingPage';
import ImprovedShipmentPage from './pages/ImprovedShipmentPage';
import DriverMobileApp from './pages/DriverMobileApp';
import UIShowcasePage from './pages/UIShowcasePage';
import UIModernizationSummary from './pages/UIModernizationSummary';
import ModalConversionSummary from './pages/ModalConversionSummary';
import ModernFooter from './components/ModernFooter';
import TermsOfUsePage from './pages/TermsOfUsePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import ContactPage from './pages/ContactPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import { Route, Switch, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function ModernSidebar() {
  const [location, setLocation] = useLocation();
  const { t } = useTranslation();

  const menu = [
    { label: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/" },
    { label: "Shipments", icon: <Package size={20} />, path: "/shipments" },
    { label: "Customers", icon: <Users size={20} />, path: "/customers" },
    { label: "Fleet", icon: <Truck size={20} />, path: "/fleet" },
    { label: "Warehouses", icon: <Boxes size={20} />, path: "/warehouses" },
  ];

  return (
    <aside className="bg-white dark:bg-gray-900 min-h-screen w-64 p-4 shadow-xl border-r border-gray-200 dark:border-gray-700 fixed left-0 top-16 h-[calc(100vh-4rem)] z-40">
      <nav className="space-y-2">
        {menu.map((item) => (
          <div
            key={item.label}
            onClick={() => setLocation(item.path)}
            className={`flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
              location === item.path
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                : 'text-gray-700 dark:text-gray-200'
            }`}
          >
            <div className={`group-hover:scale-110 transition-transform ${
              location === item.path ? 'text-white' : 'text-blue-600'
            }`}>
              {item.icon}
            </div>
            <span className="font-medium text-sm">{item.label}</span>
          </div>
        ))}

        <div className="mt-6 text-xs text-gray-500 tracking-widest px-4">ANALYTICS</div>
        <div
          onClick={() => setLocation('/analytics')}
          className={`flex items-center gap-3 px-4 py-2 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
            location === '/analytics'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <div className={`group-hover:scale-110 transition-transform ${
            location === '/analytics' ? 'text-white' : 'text-rose-600'
          }`}>
            <LineChart size={20} />
          </div>
          <span className="font-medium text-sm">Analytics</span>
        </div>

        <div
          onClick={() => setLocation('/contextual-insights')}
          className={`flex items-center gap-3 px-4 py-2 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
            location === '/contextual-insights'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <div className={`group-hover:scale-110 transition-transform ${
            location === '/contextual-insights' ? 'text-white' : 'text-purple-600'
          }`}>
            <Brain size={20} />
          </div>
          <span className="font-medium text-sm">AI Insights</span>
        </div>

        <div className="mt-6 text-xs text-gray-500 tracking-widest px-4">ACCOUNT</div>
        <div
          onClick={() => setLocation('/billing')}
          className={`flex items-center gap-3 px-4 py-2 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
            location === '/billing'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <div className={`group-hover:scale-110 transition-transform ${
            location === '/billing' ? 'text-white' : 'text-green-600'
          }`}>
            <CreditCard size={20} />
          </div>
          <span className="font-medium text-sm">Billing</span>
        </div>

        <div
          onClick={() => setLocation('/settings')}
          className={`flex items-center gap-3 px-4 py-2 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
            location === '/settings'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <div className={`group-hover:scale-110 transition-transform ${
            location === '/settings' ? 'text-white' : 'text-gray-600'
          }`}>
            <Settings size={20} />
          </div>
          <span className="font-medium text-sm">Settings</span>
        </div>

        <div
          onClick={() => setLocation('/landing')}
          className={`flex items-center gap-3 px-4 py-2 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
            location === '/landing'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <div className={`group-hover:scale-110 transition-transform ${
            location === '/landing' ? 'text-white' : 'text-yellow-600'
          }`}>
            <Star size={20} />
          </div>
          <span className="font-medium text-sm">Landing Page</span>
        </div>
      </nav>
    </aside>
  );
}

function FreightMindAuthenticatedApp({ user }: { user: any }) {
  const { logout } = useAuth();
  
  useTheme();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Navigation */}
      <div className="fixed top-0 w-full bg-white dark:bg-gray-900 shadow-md z-50 border-b border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
              FreightMind
            </h1>
            
            <div className="flex items-center gap-4">
              <DarkModeToggle />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.fullName?.charAt(0) || 'U'}
                  </span>
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {user?.fullName || 'Demo User'}
                </span>
              </div>
              {user && (
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex pt-16">
        <ModernSidebar />
        
        <main className="flex-1 ml-64 p-6">
          <div className="max-w-7xl mx-auto">
            <Switch>
              <Route path="/shipments" component={ImprovedShipmentPage} />
              <Route path="/customers" component={CustomersPageModern} />
              <Route path="/fleet" component={FleetManagementPage} />
              <Route path="/warehouses" component={WarehouseManagementPage} />
              <Route path="/billing" component={BillingPage} />
              <Route path="/analytics" component={AnalyticsDashboard} />
              <Route path="/contextual-insights" component={ContextualAIInsights} />
              <Route path="/settings" component={AccountSettingsPage} />
              <Route path="/ui-showcase" component={UIShowcasePage} />
              <Route path="/ui-modernization" component={UIModernizationSummary} />
              <Route path="/modal-conversion" component={ModalConversionSummary} />
              <Route path="/driver-app" component={DriverMobileApp} />
              <Route path="/landing" component={LandingPage} />
              <Route path="/" component={EnhancedDashboard} />
            </Switch>
          </div>
        </main>
      </div>
      <ModernFooter />
    </div>
  );
}

export function FreightMindApp() {
  const { user, isLoading } = useAuth();
  
  useTheme();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading FreightMind...</p>
        </div>
      </div>
    );
  }

  // Allow direct access to dashboard and other pages for development
  if (!user) {
    return (
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/terms" component={TermsOfUsePage} />
        <Route path="/privacy" component={PrivacyPolicyPage} />
        <Route path="/contact" component={ContactPage} />
        {/* Development access to authenticated routes */}
        <Route path="/dashboard" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/shipments" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/customers" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/fleet" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/warehouses" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/analytics" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/contextual-insights" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/settings" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route path="/billing" component={() => <FreightMindAuthenticatedApp user={null} />} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  return <FreightMindAuthenticatedApp user={user} />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FreightMindApp />
    </QueryClientProvider>
  );
}