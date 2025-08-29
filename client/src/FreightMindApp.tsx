import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Truck, 
  Boxes, 
  FileText,
  CalendarDays,
  Activity,
  FileCheck,
  LineChart, 
  Brain, 
  CreditCard, 
  Settings, 
  Star,
  Menu,
  X,
  LogOut
} from "lucide-react";
import { FleetManagement } from './components/FleetManagement';
import { Dashboard as EnhancedDashboard } from './components/Dashboard';
import { ContextualAIInsights } from './components/ContextualAIInsights';
import { SubscriptionErrorHandler } from './components/SubscriptionErrorHandler';
import AccountSettingsPage from './pages/AccountSettingsPage';
import { CustomersPageModern } from './components/CustomersPageModern';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import DarkModeToggle from './components/ui/DarkModeToggle';
import { LanguageSelector } from './components/LanguageSelector';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import BillingPage from './pages/BillingPage';
import SubscriptionPage from './pages/SubscriptionPage';
import SubscriptionWelcomePage from './pages/SubscriptionWelcomePage';
import PaymentRequiredPage from './pages/PaymentRequiredPage';

// Trial components removed - using new subscription enforcement system
// import ShipmentMapPage from './pages/ShipmentMapPage'; // DISABLED: Tracking feature temporarily disabled
import DocumentManagementPage from './pages/DocumentManagementPage';
import BookingsPage from './pages/BookingsPage';
import BookingFeedPage from './pages/BookingFeedPage';
import ProposalsPage from './pages/ProposalsPage';
import ShipmentManagementPage from './pages/ShipmentManagementPage';
import DriverMobileApp from './pages/DriverMobileApp';
import UIShowcasePage from './pages/UIShowcasePage';
import UIModernizationSummary from './pages/UIModernizationSummary';
import ModalConversionSummary from './pages/ModalConversionSummary';


import ModernFooter from './components/ModernFooter';
import TermsOfUsePage from './pages/TermsOfUsePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import ContactPage from './pages/ContactPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import { Route, Switch, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

// QueryClient is now imported from @/lib/queryClient with proper default query function

function ResponsiveSidebar() {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const menu = [
    { label: t('navigation.dashboard'), icon: <LayoutDashboard size={20} />, path: "/" },
    { label: t('navigation.recommendations'), icon: <Brain size={20} />, path: "/contextual-insights", color: "text-purple-600" },
    { label: t('navigation.shipments'), icon: <Package size={20} />, path: "/shipments" },
    { label: t('navigation.bookings'), icon: <CalendarDays size={20} />, path: "/bookings" },
    { label: t('navigation.bookingFeed'), icon: <Activity size={20} />, path: "/booking-feed" },
    { label: t('navigation.proposals'), icon: <FileCheck size={20} />, path: "/proposals" },
    { label: t('navigation.customers'), icon: <Users size={20} />, path: "/customers" },
    { label: t('navigation.fleet'), icon: <Truck size={20} />, path: "/fleet" },
    { label: t('navigation.warehouses'), icon: <Boxes size={20} />, path: "/warehouses" },
    { label: t('navigation.documents'), icon: <FileText size={20} />, path: "/documents" },

  ];

  const analyticsMenu = [
    { label: t('navigation.analytics'), icon: <LineChart size={20} />, path: "/analytics", color: "text-rose-600" },
  ];

  const accountMenu = [
    { label: t('navigation.billing'), icon: <CreditCard size={20} />, path: "/billing", color: "text-green-600" },
    { label: 'Subscription', icon: <Star size={20} />, path: "/subscription", color: "text-blue-600" },
    { label: t('navigation.settings'), icon: <Settings size={20} />, path: "/settings", color: "text-gray-600" },
  ];

  const handleNavClick = (path: string) => {
    setLocation(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden fixed top-20 left-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
        aria-label="Toggle mobile menu"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        bg-white dark:bg-gray-900 shadow-xl border-r border-gray-200 dark:border-gray-700 z-50
        fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 p-4 overflow-y-auto
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}>
        <nav className="space-y-2">
          {/* Main Menu */}
          {menu.map((item) => (
            <div
              key={item.label}
              onClick={() => handleNavClick(item.path)}
              className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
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

          {/* Analytics Section */}
          <div className="mt-6 text-xs text-gray-500 tracking-widest px-4">ANALYTICS</div>
          {analyticsMenu.map((item) => (
            <div
              key={item.label}
              onClick={() => handleNavClick(item.path)}
              className={`flex items-center gap-3 px-4 py-3 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
                location === item.path
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-700 dark:text-gray-200'
              }`}
            >
              <div className={`group-hover:scale-110 transition-transform ${
                location === item.path ? 'text-white' : item.color
              }`}>
                {item.icon}
              </div>
              <span className="font-medium text-sm">{item.label}</span>
            </div>
          ))}

          {/* Account Section */}
          <div className="mt-6 text-xs text-gray-500 tracking-widest px-4">ACCOUNT</div>
          {accountMenu.map((item) => (
            <div
              key={item.label}
              onClick={() => handleNavClick(item.path)}
              className={`flex items-center gap-3 px-4 py-3 mt-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer group ${
                location === item.path
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-700 dark:text-gray-200'
              }`}
            >
              <div className={`group-hover:scale-110 transition-transform ${
                location === item.path ? 'text-white' : item.color
              }`}>
                {item.icon}
              </div>
              <span className="font-medium text-sm">{item.label}</span>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

function FreightMindAuthenticatedApp({ user }: { user: any }) {
  const { logout } = useAuth();
  const { t } = useTranslation();

  useTheme();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-hidden">
      {/* Top Navigation - Responsive */}
      <div className="fixed top-0 w-full bg-white dark:bg-gray-900 shadow-md z-50 border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
                FreightMind
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageSelector />
              <DarkModeToggle />
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.fullName?.charAt(0) || 'U'}
                  </span>
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300 hidden md:block">
                  {user?.fullName || 'Demo User'}
                </span>
              </div>
              {user && (
                <button
                  onClick={logout}
                  className="px-3 py-2 text-xs sm:text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                >
                  {t('navigation.logout')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex pt-16">
        <ResponsiveSidebar />

        {/* Main Content - Responsive */}
        <main className="flex-1 md:ml-64 p-4 sm:p-6 w-full min-w-0">

          <div className="max-w-full mx-auto">
            <Switch>
              <Route path="/shipments" component={ShipmentManagementPage} />
              <Route path="/bookings" component={BookingsPage} />
              <Route path="/booking-feed" component={BookingFeedPage} />
              <Route path="/proposals" component={ProposalsPage} />
              <Route path="/customers" component={CustomersPageModern} />
              <Route path="/fleet" component={FleetManagement} />
              <Route path="/warehouses" component={WarehouseManagementPage} />
              <Route path="/documents" component={DocumentManagementPage} />

              <Route path="/billing" component={BillingPage} />
              <Route path="/subscription/welcome" component={SubscriptionWelcomePage} />
              <Route path="/subscription" component={SubscriptionPage} />
              <Route path="/payment-required" component={PaymentRequiredPage} />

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
    </div>
  );
}

export function FreightMindApp() {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  useTheme();

  // Check for trial expiration and redirect if needed
  React.useEffect(() => {
    if (user && user.isTrial && user.trialEndsAt) {
      const trialEndDate = new Date(user.trialEndsAt);
      const now = new Date();

      // If trial expired and user is not subscribed, redirect to payment page
      if (now > trialEndDate && !user.isSubscribed) {
        // Allow access to payment-related pages only
        const allowedPaths = ['/payment-required', '/subscription', '/logout'];
        if (!allowedPaths.includes(location)) {
          setLocation('/payment-required');
        }
      }
    }
  }, [user, location, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading FreightMind...</p>
        </div>
      </div>
    );
  }

  // Allow direct access to dashboard and other pages for development
  if (!user) {
    return (
      <div className="overflow-x-hidden">
        <Switch>
          <Route path="/" component={LandingPage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/forgot-password" component={ForgotPasswordPage} />
          <Route path="/reset-password" component={ResetPasswordPage} />
          <Route path="/terms" component={TermsOfUsePage} />
          <Route path="/privacy" component={PrivacyPolicyPage} />
          <Route path="/contact" component={ContactPage} />
          <Route path="/features" component={FeaturesPage} />
          <Route path="/pricing" component={PricingPage} />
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
          <Route path="/subscription" component={() => <FreightMindAuthenticatedApp user={null} />} />

          <Route component={LoginPage} />
        </Switch>
      </div>
    );
  }

  return (
    <FreightMindAuthenticatedApp user={user} />
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SubscriptionErrorHandler />
      <FreightMindApp />
    </QueryClientProvider>
  );
}