import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { BookingSystem } from './components/BookingSystem';
import { FleetManagement } from './components/FleetManagement';
import FleetManagementPage from './pages/FleetManagementPage';
import DriverManagementPage from './pages/DriverManagementPage';
import { Dashboard as EnhancedDashboard } from './components/Dashboard';
import { ContextualAIInsights } from './components/ContextualAIInsights';
import AccountSettingsPage from './pages/AccountSettingsPage';
import BookingsPage from './pages/BookingsPage';
import BookingFeedPage from './pages/BookingFeedPage';
import ProposalsPage from './pages/ProposalsPage';
import { CustomersPageModern } from './components/CustomersPageModern';
import { AdvancedShipmentTracking } from './components/AdvancedShipmentTracking';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { LanguageSelector } from './components/LanguageSelector';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import DarkModeToggle from './components/ui/DarkModeToggle';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import DocumentManagementPage from './pages/DocumentManagementPage';
import BillingPage from './pages/BillingPage';
import ShipmentTrackingPage from './pages/ShipmentTrackingPage';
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
import { useToast } from '@/hooks/use-toast';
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

interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

function ModernSidebar() {
  const [location, setLocation] = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { t } = useTranslation();

  const navigationGroups = [
    {
      label: t('navigation.main') || 'Main',
      items: [
        { id: 'dashboard', label: t('navigation.dashboard') || 'Dashboard', path: '/', icon: '📊' },
        { id: 'shipments', label: t('navigation.shipments') || 'Shipments', path: '/shipments', icon: '📦' },
        { id: 'customers', label: t('navigation.customers') || 'Customers', path: '/customers', icon: '👥' },
        { id: 'fleet', label: t('navigation.fleet') || 'Fleet', path: '/fleet', icon: '🚛' },
        { id: 'warehouses', label: t('navigation.warehouses') || 'Warehouses', path: '/warehouses', icon: '🏢' },
      ]
    },
    {
      label: t('navigation.analytics') || 'Analytics',
      items: [
        { id: 'analytics', label: t('navigation.analytics') || 'Analytics', path: '/analytics', icon: '📈' },
        { id: 'insights', label: t('navigation.recommendations') || 'AI Insights', path: '/contextual-insights', icon: '🧠' },
      ]
    },
    {
      label: t('navigation.account') || 'Account',
      items: [
        { id: 'billing', label: t('navigation.billing') || 'Billing', path: '/billing', icon: '💳' },
        { id: 'settings', label: t('navigation.settings') || 'Settings', path: '/settings', icon: '⚙️' },
        { id: 'landing', label: 'Landing Page', path: '/landing', icon: '🌟' },
      ]
    }
  ];

  return (
    <nav className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white dark:bg-gray-800 shadow-lg transition-all duration-300 z-40 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Navigation</span>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="text-lg">{isCollapsed ? '→' : '←'}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {navigationGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-6">
              {!isCollapsed && (
                <h3 className="px-4 mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {group.label}
                </h3>
              )}
              <div className="space-y-1 px-2">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setLocation(item.path)}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      location === item.path
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-lg mr-3">{item.icon}</span>
                    {!isCollapsed && <span>{item.label}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
              <p>FreightMind v2.0</p>
              <p>© 2025 All rights reserved</p>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function FreightMindAuthenticatedApp({ user }: { user: any }) {
  const { logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { t } = useTranslation();
  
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
  const [location, setLocation] = useLocation();
  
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