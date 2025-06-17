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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

// Firebase removed - using backend OAuth only

interface User {
  id: number;
  username: string;
  fullName?: string;
  role?: string;
  email?: string;
}

interface Shipment {
  id: number;
  trackingNumber?: string;
  reference?: string;
  status: string;
  originAddress?: string;
  destinationAddress?: string;
  customerName?: string;
  customer?: { name: string };
  createdAt?: string;
  updatedAt?: string;
}

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

// Authentication Hook - Backend Only
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Skip auth check if currently logging out
    if (isLoggingOut) {
      return;
    }

    checkBackendAuth();
    
    // Set up polling to check auth status periodically
    const authCheckInterval = setInterval(() => {
      if (!isLoggingOut) {
        checkBackendAuth();
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(authCheckInterval);
  }, [isLoggingOut]);

  const checkBackendAuth = async () => {
    if (isLoggingOut) return;
    
    try {
      const response = await fetch('/api/user', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsLoading(false);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    } catch (error) {
      setUser(null);
      setIsLoading(false);
    }
  };

  const refreshAuth = () => {
    setIsLoading(true);
    checkBackendAuth();
  };

  const logout = async () => {
    // Set logging out state to prevent auth checks
    setIsLoggingOut(true);
    setUser(null);
    
    try {
      // Clear backend session
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Backend logout error:', error);
    }
    
    // Clear all local storage and session storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Force complete page reload to ensure clean state
    window.location.reload();
  };

  return { user, isLoading, logout };
}

function Sidebar({ location, setLocation, user }: { location: string; setLocation: (path: string) => void; user: User }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigationItems = [
    {
      category: 'Overview',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/analytics', label: 'Analytics', icon: '📈' },
        { path: '/contextual-insights', label: 'AI Sights', icon: '🌤️' },
      ]
    },
    {
      category: 'Operations',
      items: [
        { path: '/shipments', label: 'Shipments', icon: '📦' },
        { path: '/tracking', label: 'Tracking', icon: '🗺️' },
        { path: '/bookings', label: 'Bookings', icon: '📋' },
        { path: '/booking-feed', label: 'Booking Feed', icon: '📢' },
        { path: '/proposals', label: 'Proposals', icon: '💼' },
        { path: '/customers', label: 'Customers', icon: '👥' },
      ]
    },
    {
      category: 'Fleet Management',
      items: [
        { path: '/fleet', label: 'Fleet Overview', icon: '🚛' },
        { path: '/drivers', label: 'Drivers', icon: '👨‍💼' },
        { path: '/driver-app', label: 'Driver Mobile', icon: '📱' },
      ]
    },
    {
      category: 'Warehouse',
      items: [
        { path: '/warehouses', label: 'Warehouses', icon: '🏭' },
        { path: '/documents', label: 'Documents', icon: '📄' },
      ]
    },
    {
      category: 'Business',
      items: [
        { path: '/billing', label: 'Billing', icon: '💳' },
      ]
    },
    {
      category: 'Account',
      items: [
        { path: '/settings', label: 'Settings', icon: '⚙️' },
        { path: '/ui-showcase', label: 'UI Components', icon: '🎨' },
        { path: '/ui-modernization', label: 'UI Modernization', icon: '✨' },
      ]
    }
  ];

  return (
    <div className={`bg-gray-900 dark:bg-neon-bg text-white transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} min-h-screen flex flex-col border-r border-gray-700 dark:border-gray-800`}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-700 dark:border-gray-800">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h1 className="text-xl tracking-wide font-light uppercase text-neon-primary">FreightMind</h1>
              <p className="text-xs tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">Logistics Platform</p>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded hover:bg-gray-700 dark:hover:bg-gray-800 transition-colors"
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-700 dark:border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-neon-primary rounded-full flex items-center justify-center text-sm font-medium text-white">
            {user.username.charAt(0).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm tracking-wide font-light text-white truncate">
                {user.fullName || user.username}
              </p>
              <p className="text-xs tracking-wide font-light uppercase text-gray-500 dark:text-gray-300 truncate">
                {user.role || 'User'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {navigationItems.map((section) => (
          <div key={section.category}>
            {!isCollapsed && (
              <h3 className="text-xs tracking-wide font-light uppercase text-gray-500 dark:text-gray-300 mb-3">
                {section.category}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item.path}
                  onClick={() => setLocation(item.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm tracking-wide font-light transition-colors ${
                    location === item.path
                      ? 'bg-neon-primary text-white shadow-lg shadow-neon-primary/25'
                      : 'text-gray-500 dark:text-gray-300 hover:bg-gray-800 dark:hover:bg-gray-700 hover:text-white'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className="text-lg">{item.icon}</span>
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        {!isCollapsed && (
          <div className="text-xs text-gray-400 text-center">
            <p>FreightMind v2.0</p>
            <p>© 2024 All rights reserved</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function FreightMindApp() {
  const { user, isLoading, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  // Initialize theme system
  useTheme();

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-neon-bg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading FreightMind...</p>
        </div>
      </div>
    );
  }

  // Show landing page for unauthenticated users at root
  if (!user) {
    return (
      <Switch>
        <Route path="/" component={() => <LandingPage onLogin={() => setLocation('/login')} />} />
        <Route path="/login" component={LoginPage} />
        <Route path="/terms" component={TermsOfUsePage} />
        <Route path="/privacy" component={PrivacyPolicyPage} />
        <Route path="/contact" component={ContactPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  // Main application for authenticated users
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Fixed Glass Navigation */}
      <div className="fixed top-0 w-full backdrop-blur-lg bg-white/80 dark:bg-gray-900/70 shadow-md z-50 border-b border-gray-200/20 dark:border-gray-700/20">
        <div className="px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              {/* FreightMind Logo */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">FreightMind</span>
              </div>
              
              {/* Navigation Links */}
              <nav className="hidden md:flex items-center space-x-6">
                <button
                  onClick={() => setLocation('/dashboard')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location === '/dashboard' || location === '/'
                      ? 'bg-neon-primary/10 text-neon-primary dark:text-neon-primary'
                      : 'text-gray-600 dark:text-gray-300 hover:text-neon-primary dark:hover:text-neon-primary'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setLocation('/shipments')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location === '/shipments'
                      ? 'bg-neon-primary/10 text-neon-primary dark:text-neon-primary'
                      : 'text-gray-600 dark:text-gray-300 hover:text-neon-primary dark:hover:text-neon-primary'
                  }`}
                >
                  Shipments
                </button>
                <button
                  onClick={() => setLocation('/fleet')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location === '/fleet'
                      ? 'bg-neon-primary/10 text-neon-primary dark:text-neon-primary'
                      : 'text-gray-600 dark:text-gray-300 hover:text-neon-primary dark:hover:text-neon-primary'
                  }`}
                >
                  Fleet
                </button>
                <button
                  onClick={() => setLocation('/warehouses')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location === '/warehouses'
                      ? 'bg-neon-primary/10 text-neon-primary dark:text-neon-primary'
                      : 'text-gray-600 dark:text-gray-300 hover:text-neon-primary dark:hover:text-neon-primary'
                  }`}
                >
                  Warehouses
                </button>
              </nav>
            </div>
            
            {/* Right Side Controls */}
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <ThemeSwitcher />
              <div className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
                Welcome, {user.fullName || user.username}!
              </div>
              <button
                onClick={() => logout()}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl transition-all duration-200 text-sm font-medium shadow-lg hover:shadow-xl hover:transform hover:scale-105"
              >
                <svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth="2" 
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex pt-20">
        {/* Sidebar */}
        <Sidebar location={location} setLocation={setLocation} user={user} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Main Content */}
          <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            <div className="p-6">
              <Switch>
                <Route path="/dashboard" component={EnhancedDashboard} />
                <Route path="/shipments" component={ImprovedShipmentPage} />
                <Route path="/tracking" component={ShipmentTrackingPage} />
                <Route path="/advanced-tracking" component={AdvancedShipmentTracking} />
                <Route path="/bookings" component={BookingsPage} />
                <Route path="/booking-feed" component={BookingFeedPage} />
                <Route path="/proposals" component={ProposalsPage} />
                <Route path="/customers" component={CustomersPageModern} />
                <Route path="/fleet" component={FleetManagementPage} />
                <Route path="/drivers" component={DriverManagementPage} />
                <Route path="/warehouses" component={WarehouseManagementPage} />
                <Route path="/documents" component={DocumentManagementPage} />
                <Route path="/billing" component={BillingPage} />
                <Route path="/analytics" component={AnalyticsDashboard} />
                <Route path="/contextual-insights" component={ContextualAIInsights} />
                <Route path="/settings" component={AccountSettingsPage} />
                <Route path="/ui-showcase" component={UIShowcasePage} />
                <Route path="/ui-modernization" component={UIModernizationSummary} />
                <Route path="/modal-conversion" component={ModalConversionSummary} />
                <Route path="/driver-app" component={DriverMobileApp} />
                <Route path="/" component={EnhancedDashboard} />
              </Switch>
            </div>
          </main>
          <ModernFooter />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FreightMindApp />
    </QueryClientProvider>
  );
}