import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { initializeApp, getApps, getApp } from 'firebase/app';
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
import EmailTestPage from './pages/EmailTestPage';
import TermsOfUsePage from './pages/TermsOfUsePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import ContactPage from './pages/ContactPage';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import FreightMindAPI from './components/FreightMindAPI';
import GoogleCallbackPage from './pages/GoogleCallbackPage';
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
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`).replace(/"/g, ''),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
};

// Debug Firebase config
console.log('Firebase Config:', {
  apiKey: firebaseConfig.apiKey ? 'Set' : 'Missing',
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  appId: firebaseConfig.appId ? 'Set' : 'Missing',
  rawAppId: import.meta.env.VITE_FIREBASE_APP_ID
});

let app: any, auth: any, googleProvider: any;

try {
  // Check if Firebase app already exists to prevent duplicate initialization
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  
  auth = getAuth(app);
  
  // Initialize Google provider with proper OAuth configuration
  try {
    googleProvider = new GoogleAuthProvider();
    googleProvider.addScope('email');
    googleProvider.addScope('profile');
    googleProvider.setCustomParameters({
      prompt: 'select_account'
    });
    console.log('Firebase initialized successfully with Google Auth');
  } catch (error) {
    console.error('Google Auth provider initialization failed:', error);
    googleProvider = null;
  }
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
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Skip auth check if currently logging out
    if (isLoggingOut) {
      return;
    }

    if (!auth) {
      // Check for regular auth session only
      checkBackendAuth();
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Skip if logging out
      if (isLoggingOut) {
        return;
      }

      if (firebaseUser) {
        // Get Firebase ID token and send to backend
        try {
          const idToken = await firebaseUser.getIdToken();
          const response = await fetch('/api/auth/firebase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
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
        await checkBackendAuth();
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [isLoggingOut]);

  const checkBackendAuth = async () => {
    if (isLoggingOut) return;
    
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
    setIsLoading(false);
  };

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
    try {
      console.log('🔥 Starting Firebase Google Sign-In...');
      
      if (!auth || !googleProvider) {
        console.error('❌ Firebase or Google provider not initialized');
        throw new Error('Firebase or Google provider not initialized');
      }

      console.log('🔍 Firebase Auth State:', {
        currentUser: auth.currentUser?.email || 'Not signed in',
        providerConfigured: !!googleProvider,
        authDomain: firebaseConfig.authDomain,
        projectId: firebaseConfig.projectId
      });

      // Use Firebase popup sign-in
      console.log('📱 Opening Google sign-in popup...');
      const result = await signInWithPopup(auth, googleProvider);
      
      console.log('✅ Google sign-in successful:', {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL
      });

      // Get Firebase ID token
      console.log('🔑 Getting Firebase ID token...');
      const idToken = await result.user.getIdToken();
      console.log('📤 Sending ID token to backend for verification...');

      // Send token to backend for verification and session creation
      const response = await fetch('/api/auth/firebase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
        credentials: 'include',
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('🎉 Backend authentication successful:', userData);
        setUser(userData.user || userData);
      } else {
        const errorData = await response.json();
        console.error('❌ Backend authentication failed:', errorData);
        throw new Error(errorData.message || 'Backend authentication failed');
      }

    } catch (error: any) {
      console.error('💥 Google login error:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      
      // Handle specific Firebase errors with user-friendly messages
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('ℹ️ User closed the popup');
      } else if (error.code === 'auth/popup-blocked') {
        console.error('🚫 Popup was blocked by browser - please allow popups and try again');
        alert('Popup was blocked by your browser. Please allow popups for this site and try again.');
      } else if (error.code === 'auth/network-request-failed') {
        console.error('🌐 Network error - check your internet connection');
        alert('Network error. Please check your internet connection and try again.');
      } else {
        console.error('🔥 Unexpected Firebase error during Google sign-in');
        alert('Sign-in failed. Please try again.');
      }
      throw error;
    }
  };

  const logout = async () => {
    // Set logging out state to prevent auth checks
    setIsLoggingOut(true);
    setUser(null);
    
    try {
      // Sign out from Firebase
      if (auth) {
        await signOut(auth);
      }
    } catch (error) {
      console.error('Firebase logout error:', error);
    }
    
    try {
      // Clear backend session
      await fetch('/api/logout', {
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

  return { user, isLoading, login, signup, googleLogin, logout };
}

function Sidebar({ location, setLocation, user }: { location: string; setLocation: (path: string) => void; user: User }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigationItems = [
    {
      category: 'Overview',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/analytics', label: 'Analytics', icon: '📈' },
        { path: '/ai-recommendations', label: 'AI Insights', icon: '🧠' },
      ]
    },
    {
      category: 'Operations',
      items: [
        { path: '/shipments', label: 'Shipments', icon: '📦' },
        { path: '/tracking', label: 'Tracking', icon: '🗺️' },
        { path: '/bookings', label: 'Bookings', icon: '📋' },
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
        { path: '/api-integration', label: 'API Settings', icon: '⚙️' },
        { path: '/email-test', label: 'Email System', icon: '📧' },
      ]
    }
  ];

  return (
    <div className={`bg-gray-900 text-white transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} min-h-screen flex flex-col`}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h1 className="text-xl font-bold text-blue-400">FreightMind</h1>
              <p className="text-xs text-gray-400">Logistics Platform</p>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded hover:bg-gray-700 transition-colors"
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-sm font-medium">
            {user.username.charAt(0).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user.fullName || user.username}
              </p>
              <p className="text-xs text-gray-400 truncate">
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
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {section.category}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item.path}
                  onClick={() => setLocation(item.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location === item.path
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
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
    return (
      <Switch>
        <Route path="/" component={() => <LandingPage onLogin={() => setLocation('/auth')} />} />
        <Route path="/terms" component={TermsOfUsePage} />
        <Route path="/privacy" component={PrivacyPolicyPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/auth/google/callback" component={GoogleCallbackPage} />
        <Route component={() => <AuthPage onLogin={login} onSignup={signup} onGoogleLogin={googleLogin} />} />
      </Switch>
    );
  }

  // Main application for authenticated users
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar location={location} setLocation={setLocation} user={user} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <h2 className="text-lg font-semibold text-gray-900 capitalize">
                  {location.replace('/', '') || 'Dashboard'}
                </h2>
              </div>
              <div className="flex items-center space-x-4">
                <LanguageSelector />
                <div className="text-sm text-gray-600">
                  Welcome, {user.fullName || user.username}!
                </div>
                <button
                  onClick={() => logout()}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200 text-sm font-medium shadow-sm hover:shadow-md"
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
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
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
              <Route path="/ai-recommendations" component={AIRecommendations} />
              <Route path="/driver-app" component={DriverMobileApp} />
              <Route path="/api-integration" component={FreightMindAPI} />
              <Route path="/email-test" component={EmailTestPage} />
              <Route path="/" component={EnhancedDashboard} />
            </Switch>
          </div>
        </main>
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