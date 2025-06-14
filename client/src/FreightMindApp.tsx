import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { BookingSystem } from './components/BookingSystem';
import { FleetManagement } from './components/FleetManagement';
import FleetManagementPage from './pages/FleetManagementPage';
import DriverManagementPage from './pages/DriverManagementPage';
import { Dashboard as EnhancedDashboard } from './components/Dashboard';
import { AIRecommendations } from './components/AIRecommendations';
import BookingsPage from './pages/BookingsPage';
import BookingFeedPage from './pages/BookingFeedPage';
import ProposalsPage from './pages/ProposalsPage';
import { CustomersPageModern } from './components/CustomersPageModern';
import { AdvancedShipmentTracking } from './components/AdvancedShipmentTracking';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { LanguageSelector } from './components/LanguageSelector';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import DocumentManagementPage from './pages/DocumentManagementPage';
import BillingPage from './pages/BillingPage';
import ShipmentTrackingPage from './pages/ShipmentTrackingPage';
import ImprovedShipmentPage from './pages/ImprovedShipmentPage';
import DriverMobileApp from './pages/DriverMobileApp';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import FreightMindAPI from './components/FreightMindAPI';
import { Route, Switch, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';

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

// Simple Authentication Hook
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored authentication
    const storedUser = localStorage.getItem('freightmind_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('freightmind_user');
      }
    }
    
    // Check for server session
    fetch('/api/user', { credentials: 'include' })
      .then(response => {
        if (response.ok) {
          return response.json();
        }
        throw new Error('Not authenticated');
      })
      .then(userData => {
        setUser(userData);
        localStorage.setItem('freightmind_user', JSON.stringify(userData));
      })
      .catch(() => {
        // User not authenticated
        setUser(null);
        localStorage.removeItem('freightmind_user');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (username: string, password: string) => {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'include',
    });
    
    if (response.ok) {
      const userData = await response.json();
      const user = userData.user || userData;
      setUser(user);
      localStorage.setItem('freightmind_user', JSON.stringify(user));
      return user;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }
  };

  const signup = async (userData: { username: string; email: string; password: string; firstName: string; lastName: string }) => {
    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
      credentials: 'include',
    });
    
    if (response.ok) {
      const newUser = await response.json();
      const user = newUser.user || newUser;
      setUser(user);
      localStorage.setItem('freightmind_user', JSON.stringify(user));
      return user;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Signup failed');
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    setUser(null);
    localStorage.removeItem('freightmind_user');
  };

  return { user, isLoading, login, signup, logout };
}

export function FreightMindApp() {
  const { user, isLoading, login, signup, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();

  // Show authentication page if user is not logged in
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading FreightMind...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (location === '/') {
      return <LandingPage onLogin={() => setLocation('/auth')} />;
    }
    return <AuthPage onLogin={login} onSignup={signup} />;
  }

  // Main application for authenticated users
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">FreightMind</h1>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <span className="text-sm text-gray-600">
                {t('welcome')}, {user.fullName || user.username}!
              </span>
              <button
                onClick={logout}
                className="text-sm text-red-600 hover:text-red-800"
              >
                {t('logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            <a href="#dashboard" onClick={() => setLocation('/dashboard')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/dashboard' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('dashboard')}
            </a>
            <a href="#shipments" onClick={() => setLocation('/shipments')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/shipments' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('shipments')}
            </a>
            <a href="#bookings" onClick={() => setLocation('/bookings')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/bookings' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('bookings')}
            </a>
            <a href="#customers" onClick={() => setLocation('/customers')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/customers' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('customers')}
            </a>
            <a href="#fleet" onClick={() => setLocation('/fleet')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/fleet' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('fleet')}
            </a>
            <a href="#analytics" onClick={() => setLocation('/analytics')} 
               className={`py-4 px-1 border-b-2 font-medium text-sm ${location === '/analytics' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t('analytics')}
            </a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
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
          <Route path="/ai-recommendations" component={AIRecommendations} />
          <Route path="/driver-app" component={DriverMobileApp} />
          <Route path="/api-integration" component={FreightMindAPI} />
          <Route path="/" component={EnhancedDashboard} />
        </Switch>
      </main>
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