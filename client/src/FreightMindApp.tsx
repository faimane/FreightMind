import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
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

// Initialize Firebase with proper error handling
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

// Debug Firebase config
console.log('Firebase Config:', {
  apiKey: firebaseConfig.apiKey ? 'Set' : 'Missing',
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId
});

let app: any, auth: any, googleProvider: any;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.addScope('email');
  googleProvider.addScope('profile');
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error);
}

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

// Authentication Hook with Firebase
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Check if user exists in backend or create/update
        try {
          const response = await fetch('/api/auth/firebase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL
            }),
            credentials: 'include',
          });

          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error('Firebase auth error:', error);
          setUser(null);
        }
      } else {
        // Check for regular auth session
        try {
          const response = await fetch('/api/user', { credentials: 'include' });
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            setUser(null);
          }
        } catch (error) {
          setUser(null);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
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
      setUser(userData.user || userData);
      return userData;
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
      setUser(newUser.user || newUser);
      return newUser;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Signup failed');
    }
  };

  const googleLogin = async () => {
    if (!auth || !googleProvider) {
      throw new Error('Firebase not initialized');
    }
    
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // The onAuthStateChanged listener will handle the user update
      return result.user;
    } catch (error: any) {
      console.error('Google login error:', error);
      throw new Error(error.message || 'Google login failed');
    }
  };

  const logout = async () => {
    try {
      if (auth) {
        await signOut(auth);
      }
    } catch (error) {
      console.error('Firebase logout error:', error);
    }
    
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Backend logout error:', error);
    }
    
    setUser(null);
  };

  return { user, isLoading, login, signup, googleLogin, logout };
}

function NavigationTabs({ location, setLocation, t }: { location: string; setLocation: (path: string) => void; t: any }) {
  const tabs = [
    { path: '/dashboard', label: 'dashboard' },
    { path: '/shipments', label: 'shipments' },
    { path: '/bookings', label: 'bookings' },
    { path: '/customers', label: 'customers' },
    { path: '/fleet', label: 'fleet' },
    { path: '/warehouses', label: 'warehouses' },
    { path: '/analytics', label: 'analytics' },
  ];

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.path}
              onClick={() => setLocation(tab.path)}
              className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
                location === tab.path
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tab.label.charAt(0).toUpperCase() + tab.label.slice(1)}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function FreightMindApp() {
  const { user, isLoading, login, signup, googleLogin, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();

  // Show loading screen while checking authentication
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

  // Show landing page for unauthenticated users at root
  if (!user) {
    if (location === '/') {
      return <LandingPage onLogin={() => setLocation('/auth')} />;
    }
    return <AuthPage onLogin={login} onSignup={signup} onGoogleLogin={googleLogin} />;
  }

  // Main application for authenticated users
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">FreightMind</h1>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <span className="text-sm text-gray-600">
                Welcome, {user.fullName || user.username}!
              </span>
              <button
                onClick={logout}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <NavigationTabs location={location} setLocation={setLocation} t={t} />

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