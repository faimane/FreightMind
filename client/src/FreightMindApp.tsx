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
import { CustomersPageModern } from './components/CustomersPageModern';
import { AdvancedShipmentTracking } from './components/AdvancedShipmentTracking';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { LanguageSelector } from './components/LanguageSelector';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import DocumentManagementPage from './pages/DocumentManagementPage';
import BillingPage from './pages/BillingPage';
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

// Authentication Hook
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/user', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.log('Authentication check failed');
    } finally {
      setIsLoading(false);
    }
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
      setUser(userData);
      return userData;
    }
    throw new Error('Login failed');
  };

  const logout = async () => {
    await fetch('/api/logout', { 
      method: 'POST', 
      credentials: 'include' 
    });
    setUser(null);
  };

  return { user, isLoading, login, logout };
}

// Modern Login Component with 2025 Design
function LoginPage({ onLogin }: { onLogin: (username: string, password: string) => Promise<void> }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      await onLogin(credentials.username, credentials.password);
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-0 right-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* FreightMind Logo & Branding */}
        <div className="text-center mb-12 fm-animate-fade-up">
          <div className="relative mb-8">
            <div className="w-24 h-24 mx-auto fm-glass border border-white/30 rounded-3xl flex items-center justify-center shadow-2xl">
              <div className="w-16 h-16 fm-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full border-4 border-white animate-pulse"></div>
          </div>
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-teal-700 bg-clip-text text-transparent mb-3">
            FreightMind
          </h1>
          <p className="text-lg text-gray-600 font-medium">AI-driven Smart Logistics</p>
          <p className="text-sm text-gray-500 mt-2">Professional · Enterprise-Grade · World-Class</p>
        </div>

        {/* Login Form Card */}
        <div className="fm-card p-8 fm-animate-scale-in border-0 shadow-2xl bg-white/80 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Username or Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                    className="fm-input pl-12 h-14 text-base border-gray-200/60 bg-white/70 backdrop-blur-sm"
                    placeholder="Enter your username or email"
                    required
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={credentials.password}
                    onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                    className="fm-input pl-12 h-14 text-base border-gray-200/60 bg-white/70 backdrop-blur-sm"
                    placeholder="Enter your password"
                    required
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="fm-card p-4 bg-red-50/80 border border-red-200/60 backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="fm-btn fm-btn-primary w-full h-14 text-base font-semibold shadow-lg hover:shadow-xl transform transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Signing you in...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <span>Sign In</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              )}
            </button>
          </form>

          <div className="mt-8 text-center space-y-4">
            <div className="fm-card p-4 bg-blue-50/60 border border-blue-200/40">
              <p className="text-sm font-medium text-blue-800 mb-2">Demo Credentials</p>
              <div className="text-xs text-blue-600 space-y-1">
                <p><span className="font-semibold">Username:</span> admin</p>
                <p><span className="font-semibold">Password:</span> password</p>
              </div>
            </div>
            
            <p className="text-xs text-gray-500">
              Contact your administrator for production credentials
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Modern Dashboard with Sidebar Navigation
function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Fetch data with proper error handling
  const { data: shipmentsResponse, isLoading: shipmentsLoading, error: shipmentsError } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch shipments');
      return response.json();
    },
  });

  const shipments = React.useMemo(() => {
    if (!shipmentsResponse) return [];
    if (Array.isArray(shipmentsResponse)) return shipmentsResponse;
    if (shipmentsResponse.shipments && Array.isArray(shipmentsResponse.shipments)) {
      return shipmentsResponse.shipments;
    }
    return [];
  }, [shipmentsResponse]);

  const { data: customersResponse } = useQuery({
    queryKey: ['/api/customers'],
    queryFn: async () => {
      const response = await fetch('/api/customers', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch customers');
      return response.json();
    },
  });

  const customers = React.useMemo(() => {
    if (!customersResponse) return [];
    if (Array.isArray(customersResponse)) return customersResponse;
    if (customersResponse.data && Array.isArray(customersResponse.data)) {
      return customersResponse.data;
    }
    return [];
  }, [customersResponse]);

  const { data: analytics = {} } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/dashboard', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    },
  });

  const { data: billingInfo } = useQuery({
    queryKey: ['/api/billing/info'],
    queryFn: async () => {
      const response = await fetch('/api/billing/info', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch billing info');
      return response.json();
    },
    enabled: activeTab === 'billing'
  });

  const navigationItems = [
    { 
      id: 'dashboard', 
      name: t('navigation.dashboard'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
      gradient: 'from-slate-600 to-slate-700'
    },
    { 
      id: 'shipments', 
      name: t('navigation.shipments'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      gradient: 'from-blue-600 to-blue-700'
    },
    { 
      id: 'booking', 
      name: 'Booking', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      gradient: 'from-purple-600 to-purple-700'
    },
    { 
      id: 'booking-feed', 
      name: 'Booking Feed', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      ),
      gradient: 'from-pink-600 to-pink-700'
    },
    { 
      id: 'customers', 
      name: t('navigation.customers'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      gradient: 'from-emerald-600 to-emerald-700'
    },
    { 
      id: 'analytics', 
      name: t('navigation.analytics'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      gradient: 'from-orange-600 to-orange-700'
    },
    { 
      id: 'fleet', 
      name: t('navigation.fleet'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
      gradient: 'from-red-600 to-red-700'
    },
    { 
      id: 'drivers', 
      name: 'Driver Management', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
      gradient: 'from-orange-600 to-orange-700'
    },
    { 
      id: 'ai', 
      name: t('navigation.recommendations'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      gradient: 'from-indigo-600 to-indigo-700'
    },
    { 
      id: 'warehouse', 
      name: t('navigation.warehouses'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      gradient: 'from-teal-600 to-teal-700'
    },
    { 
      id: 'documents', 
      name: 'Documents', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      gradient: 'from-amber-600 to-amber-700'
    },
    { 
      id: 'billing', 
      name: t('navigation.billing'), 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      gradient: 'from-cyan-600 to-cyan-700'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'fm-badge-success';
      case 'in_transit': case 'in transit': return 'fm-badge-info';
      case 'pending': return 'fm-badge-warning';
      case 'delayed': return 'fm-badge-error';
      default: return 'fm-badge-info';
    }
  };

  const formatStatus = (status: string) => {
    return status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown';
  };

  const stats = {
    totalShipments: analytics.totalShipments || shipments.length || 0,
    delivered: analytics.deliveredShipments || shipments.filter((s: Shipment) => s.status === 'delivered').length || 0,
    inTransit: analytics.inTransitShipments || shipments.filter((s: Shipment) => s.status === 'in_transit').length || 0,
    delayed: analytics.delayedShipments || shipments.filter((s: Shipment) => s.status === 'delayed').length || 0,
    totalCustomers: customers.length || 0,
    revenue: analytics.totalRevenue || 0,
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 fm-gradient-primary rounded-lg flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">FreightMind</h1>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} 
        ${sidebarOpen ? 'w-72' : 'lg:w-20'} 
        transition-all duration-300 bg-white border-r border-gray-200 flex flex-col shadow-lg
        fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto
        lg:flex
      `}>
        {/* Sidebar Header */}
        <div className="p-4 lg:p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-3 ${!sidebarOpen && 'lg:justify-center'}`}>
              <div className="w-10 h-10 fm-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              {(sidebarOpen || window.innerWidth >= 1024) && (
                <div className="lg:block">
                  <h1 className="text-xl font-bold text-gray-900">FreightMind</h1>
                  <p className="text-xs text-gray-500">Logistics Platform</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden lg:block"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 lg:p-4 space-y-1 lg:space-y-2 overflow-y-auto">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                // Close sidebar on mobile after selection
                if (window.innerWidth < 1024) {
                  setSidebarOpen(false);
                }
              }}
              className={`w-full flex items-center space-x-3 px-3 lg:px-4 py-3 rounded-xl text-left transition-all duration-200 group ${
                activeTab === item.id
                  ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
              title={!sidebarOpen ? item.name : undefined}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {(sidebarOpen || window.innerWidth >= 1024) && (
                <span className="font-medium text-sm lg:text-base">{item.name}</span>
              )}
              {activeTab === item.id && (sidebarOpen || window.innerWidth >= 1024) && (
                <div className="ml-auto">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
            </button>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-100">
          <div className={`flex items-center space-x-3 ${!sidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-semibold">
              {(user.fullName || user.username)?.[0]?.toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{user.fullName || user.username}</p>
                <p className="text-xs text-gray-500">{user.role?.toUpperCase()}</p>
              </div>
            )}
            {sidebarOpen && (
              <button
                onClick={onLogout}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Logout"
              >
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 lg:py-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg lg:text-2xl font-bold text-gray-900 capitalize truncate">
                {activeTab === 'dashboard' && t('navigation.dashboard')}
                {activeTab === 'shipments' && t('navigation.shipments')}
                {activeTab === 'booking' && 'Booking'}
                {activeTab === 'booking-feed' && 'Booking Feed'}
                {activeTab === 'customers' && t('navigation.customers')}
                {activeTab === 'analytics' && t('navigation.analytics')}
                {activeTab === 'fleet' && t('navigation.fleet')}
                {activeTab === 'drivers' && 'Driver Management'}
                {activeTab === 'warehouses' && t('navigation.warehouses')}
                {activeTab === 'recommendations' && t('navigation.recommendations')}
                {activeTab === 'billing' && t('navigation.billing')}
                {activeTab === 'documents' && 'Documents'}
              </h2>
              <div className="text-xs lg:text-sm text-gray-500 mt-1 hidden sm:block">
                {activeTab === 'dashboard' && t('dashboard.overview')}
                {activeTab === 'shipments' && t('shipments.title')}
                {activeTab === 'booking' && 'Create and manage shipment bookings'}
                {activeTab === 'booking-feed' && 'Social media-style booking feed with comments and sharing'}
                {activeTab === 'customers' && t('customers.title')}
                {activeTab === 'analytics' && 'Business intelligence and reports'}
                {activeTab === 'fleet' && t('fleet.title')}
                {activeTab === 'warehouses' && t('warehouses.title')}
                {activeTab === 'recommendations' && t('ai.title')}
                {activeTab === 'billing' && t('billing.title')}
                {activeTab === 'documents' && 'Document generation and management'}
              </div>
            </div>
            
            <div className="flex items-center space-x-2 lg:space-x-4 ml-4">
              <LanguageSelector />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          {activeTab === 'dashboard' && (
            <EnhancedDashboard />
          )}
          
          {activeTab === 'legacy-dashboard' && (
            <div className="space-y-4 lg:space-y-8 fm-animate-fade-up p-4 lg:p-6">
              {/* Professional Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {/* Total Shipments Card */}
                <div className="fm-card p-4 lg:p-6 bg-gradient-to-br from-slate-700 to-slate-800 text-white border-0 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <p className="text-slate-200 text-sm font-semibold uppercase tracking-wide">Total Shipments</p>
                      </div>
                      <p className="text-4xl font-bold mt-2 mb-3">{stats.totalShipments.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-green-500/20 px-2 py-1 rounded-full">
                          <svg className="w-3 h-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                          <span className="text-xs font-medium text-green-400">+12.5%</span>
                        </div>
                        <span className="text-xs text-slate-300">vs last month</span>
                      </div>
                    </div>
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Delivered Card */}
                <div className="fm-card p-6 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-0 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></div>
                        <p className="text-emerald-100 text-sm font-semibold uppercase tracking-wide">Delivered</p>
                      </div>
                      <p className="text-4xl font-bold mt-2 mb-3">{stats.delivered.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-emerald-500/30 px-2 py-1 rounded-full">
                          <svg className="w-3 h-3 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-xs font-medium text-emerald-200">98.7%</span>
                        </div>
                        <span className="text-xs text-emerald-200">success rate</span>
                      </div>
                    </div>
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* In Transit Card with Real-time Indicator */}
                <div className="fm-card p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -mr-10 -mt-10"></div>
                  <div className="flex items-center justify-between relative">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
                        <p className="text-blue-100 text-sm font-semibold uppercase tracking-wide">In Transit</p>
                      </div>
                      <p className="text-4xl font-bold mt-2 mb-3">{stats.inTransit.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-blue-500/30 px-2 py-1 rounded-full">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                          <span className="text-xs font-medium text-blue-200">Live Tracking</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Active Customers Card */}
                <div className="fm-card p-6 bg-gradient-to-br from-teal-600 to-teal-700 text-white border-0 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-teal-300 rounded-full animate-pulse"></div>
                        <p className="text-teal-100 text-sm font-semibold uppercase tracking-wide">Active Customers</p>
                      </div>
                      <p className="text-4xl font-bold mt-2 mb-3">{stats.totalCustomers.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-teal-500/30 px-2 py-1 rounded-full">
                          <svg className="w-3 h-3 text-teal-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                          <span className="text-xs font-medium text-teal-200">Enterprise</span>
                        </div>
                        <span className="text-xs text-teal-200">grade accounts</span>
                      </div>
                    </div>
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="fm-card p-6 hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Create Shipment</h3>
                      <p className="text-sm text-gray-500">Start new shipment tracking</p>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Add Customer</h3>
                      <p className="text-sm text-gray-500">Register new customer</p>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">AI Insights</h3>
                      <p className="text-sm text-gray-500">View recommendations</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Shipments */}
              <div className="fm-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Recent Shipments</h3>
                    <p className="text-sm text-gray-500">Latest shipment activity and status updates</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('shipments')}
                    className="fm-btn fm-btn-secondary text-sm"
                  >
                    View All
                  </button>
                </div>
                
                {shipmentsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border border-gray-100 rounded-xl">
                        <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                        <div className="w-20 h-6 bg-gray-200 rounded-full"></div>
                      </div>
                    ))}
                  </div>
                ) : shipments.length > 0 ? (
                  <div className="space-y-3">
                    {shipments.slice(0, 5).map((shipment: Shipment) => (
                      <div key={shipment.id} className="flex items-center space-x-4 p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50/30 transition-colors cursor-pointer">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-semibold">
                          {shipment.trackingNumber?.[0] || 'S'}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">
                            {shipment.trackingNumber || shipment.reference || `FM-${shipment.id}`}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {shipment.originAddress || 'Origin'} → {shipment.destinationAddress || 'Destination'}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Customer: {shipment.customer?.name || shipment.customerName || 'Unknown'}
                          </p>
                        </div>
                        <span className={`fm-badge ${getStatusColor(shipment.status)}`}>
                          {formatStatus(shipment.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No shipments yet</h4>
                    <p className="text-gray-500 mb-4">Create your first shipment to get started with FreightMind.</p>
                    <button className="fm-btn fm-btn-primary">
                      Create First Shipment
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Advanced Shipment Tracking */}
          {activeTab === 'shipments' && (
            <AdvancedShipmentTracking />
          )}

          {/* Customer Management */}
          {activeTab === 'customers' && (
            <CustomersPageModern />
          )}

          {/* AI Recommendations Page */}
          {activeTab === 'ai' && (
            <AIRecommendations />
          )}

          {activeTab === 'recommendations' && (
            <AIRecommendations />
          )}

          {/* Analytics Dashboard */}
          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}

          {/* Legacy AI Page for backward compatibility */}
          {activeTab === 'legacy-ai' && (
            <div className="space-y-8 fm-animate-fade-up">
              {/* AI Insights Header */}
              <div className="fm-card p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">AI-Powered Logistics Intelligence</h3>
                    <p className="text-indigo-100 mb-4">Advanced machine learning algorithms analyze your logistics patterns to provide actionable insights</p>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">AI Engine Active</span>
                      </div>
                      <div className="text-sm text-indigo-200">Last updated: Just now</div>
                    </div>
                  </div>
                  <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* AI Recommendations Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Route Optimization */}
                <div className="fm-card p-6 border border-blue-100 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 9m0 8V9m0 0L9 7" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">Route Optimization</h4>
                        <p className="text-sm text-gray-500">High Impact Recommendation</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 bg-green-100 px-2 py-1 rounded-full">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs font-medium text-green-700">95% Confidence</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <p className="text-gray-700">
                      <strong>Recommendation:</strong> Optimize delivery routes for the New York-Boston corridor to reduce transit time by 18% and fuel costs by $2,400/month.
                    </p>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-blue-800 font-medium mb-2">Expected Benefits:</p>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• 18% faster delivery times</li>
                        <li>• $2,400 monthly fuel savings</li>
                        <li>• 12% reduction in CO₂ emissions</li>
                        <li>• Enhanced customer satisfaction</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">Implementation: 2-3 weeks</div>
                    <button className="fm-btn fm-btn-primary text-sm">
                      Apply Recommendation
                    </button>
                  </div>
                </div>

                {/* Capacity Optimization */}
                <div className="fm-card p-6 border border-orange-100 hover:border-orange-300 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">Capacity Optimization</h4>
                        <p className="text-sm text-gray-500">Medium Impact Recommendation</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 bg-yellow-100 px-2 py-1 rounded-full">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-xs font-medium text-yellow-700">87% Confidence</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <p className="text-gray-700">
                      <strong>Recommendation:</strong> Consolidate shipments during off-peak hours to improve vehicle utilization from 68% to 85%.
                    </p>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-sm text-orange-800 font-medium mb-2">Expected Benefits:</p>
                      <ul className="text-sm text-orange-700 space-y-1">
                        <li>• 17% improvement in capacity utilization</li>
                        <li>• $1,800 monthly operational savings</li>
                        <li>• Reduced fleet requirements</li>
                        <li>• Better resource allocation</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">Implementation: 1-2 weeks</div>
                    <button className="fm-btn fm-btn-secondary text-sm">
                      Review Details
                    </button>
                  </div>
                </div>

                {/* Predictive Maintenance */}
                <div className="fm-card p-6 border border-red-100 hover:border-red-300 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">Predictive Maintenance</h4>
                        <p className="text-sm text-gray-500">Critical Priority Alert</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 bg-red-100 px-2 py-1 rounded-full">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-medium text-red-700">Urgent</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <p className="text-gray-700">
                      <strong>Alert:</strong> Vehicle FL-789 shows signs of brake system degradation. Schedule maintenance within 5 days to prevent failure.
                    </p>
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-sm text-red-800 font-medium mb-2">Risk Assessment:</p>
                      <ul className="text-sm text-red-700 space-y-1">
                        <li>• High probability of brake failure (89%)</li>
                        <li>• Potential safety hazard</li>
                        <li>• $3,200 emergency repair cost risk</li>
                        <li>• Service disruption prevention</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">Action required: 5 days</div>
                    <button className="fm-btn fm-btn-primary text-sm bg-red-600 hover:bg-red-700">
                      Schedule Maintenance
                    </button>
                  </div>
                </div>

                {/* Demand Forecasting */}
                <div className="fm-card p-6 border border-emerald-100 hover:border-emerald-300 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">Demand Forecasting</h4>
                        <p className="text-sm text-gray-500">Strategic Insight</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 bg-emerald-100 px-2 py-1 rounded-full">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      <span className="text-xs font-medium text-emerald-700">92% Accuracy</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <p className="text-gray-700">
                      <strong>Forecast:</strong> Expected 34% increase in e-commerce shipments during Q4. Prepare additional capacity for peak season.
                    </p>
                    <div className="bg-emerald-50 p-3 rounded-lg">
                      <p className="text-sm text-emerald-800 font-medium mb-2">Strategic Actions:</p>
                      <ul className="text-sm text-emerald-700 space-y-1">
                        <li>• Scale fleet capacity by 25%</li>
                        <li>• Hire seasonal drivers (15-20)</li>
                        <li>• Optimize warehouse space allocation</li>
                        <li>• Prepare surge pricing strategy</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">Planning horizon: Q4 2025</div>
                    <button className="fm-btn fm-btn-secondary text-sm">
                      View Forecast
                    </button>
                  </div>
                </div>
              </div>

              {/* AI Performance Metrics */}
              <div className="fm-card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">AI Engine Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">94.7%</p>
                    <p className="text-sm text-gray-500">Prediction Accuracy</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">$47.2K</p>
                    <p className="text-sm text-gray-500">Monthly Savings</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">23</p>
                    <p className="text-sm text-gray-500">Active Models</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">1.2M</p>
                    <p className="text-sm text-gray-500">Data Points</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Billing & Payments Page */}
          {activeTab === 'billing' && (
            <div className="space-y-8 fm-animate-fade-up">
              {/* Billing Overview Header */}
              <div className="fm-card p-6 bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Billing & Payment Center</h3>
                    <p className="text-cyan-100 mb-4">Manage subscriptions, invoices, and payment methods for your FreightMind account</p>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">Payments Active</span>
                      </div>
                      <div className="text-sm text-cyan-200">Next billing: Jan 15, 2025</div>
                    </div>
                  </div>
                  <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Billing Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="fm-card p-6 bg-gradient-to-br from-green-600 to-green-700 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-semibold uppercase tracking-wide">Current Plan</p>
                      <p className="text-2xl font-bold mt-2">{billingInfo?.subscription?.plan || 'Enterprise Pro'}</p>
                      <p className="text-green-200 text-xs mt-2">
                        ${billingInfo?.subscription?.amount ? (billingInfo.subscription.amount / 100).toFixed(0) : '299'}/month
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-semibold uppercase tracking-wide">Monthly Usage</p>
                      <p className="text-2xl font-bold mt-2">{billingInfo?.usage?.shipments?.toLocaleString() || '2,847'}</p>
                      <p className="text-blue-200 text-xs mt-2">of 5,000 shipments</p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-purple-600 to-purple-700 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-semibold uppercase tracking-wide">Outstanding</p>
                      <p className="text-2xl font-bold mt-2">$0.00</p>
                      <p className="text-purple-200 text-xs mt-2">All payments current</p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-orange-600 to-orange-700 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-semibold uppercase tracking-wide">Next Billing</p>
                      <p className="text-2xl font-bold mt-2">
                        ${billingInfo?.subscription?.amount ? (billingInfo.subscription.amount / 100).toFixed(0) : '299'}.00
                      </p>
                      <p className="text-orange-200 text-xs mt-2">
                        {billingInfo?.subscription?.currentPeriodEnd 
                          ? new Date(billingInfo.subscription.currentPeriodEnd).toLocaleDateString()
                          : 'Jan 15, 2025'
                        }
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Billing Content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Payment Methods */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="fm-card p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Payment Methods</h3>
                      <button className="fm-btn fm-btn-primary text-sm">
                        Add Payment Method
                      </button>
                    </div>

                    <div className="space-y-4">
                      {billingInfo?.paymentMethods && billingInfo.paymentMethods.length > 0 ? (
                        billingInfo.paymentMethods.map((pm: any, index: number) => (
                          <div key={pm.id} className={`border border-gray-200 rounded-xl p-4 ${pm.isDefault ? 'bg-blue-50/50' : ''}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className={`w-12 h-8 bg-gradient-to-r ${
                                  pm.brand === 'visa' ? 'from-blue-600 to-blue-700' :
                                  pm.brand === 'mastercard' ? 'from-orange-500 to-red-500' :
                                  pm.brand === 'amex' ? 'from-green-600 to-green-700' :
                                  'from-gray-600 to-gray-700'
                                } rounded flex items-center justify-center`}>
                                  <span className="text-white text-xs font-bold">
                                    {pm.brand === 'visa' ? 'VISA' :
                                     pm.brand === 'mastercard' ? 'MC' :
                                     pm.brand === 'amex' ? 'AMEX' :
                                     pm.brand.toUpperCase().slice(0, 4)}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">•••• •••• •••• {pm.last4}</p>
                                  <p className="text-sm text-gray-500">
                                    Expires {pm.expMonth.toString().padStart(2, '0')}/{pm.expYear.toString().slice(-2)}
                                    {pm.isDefault ? ' • Primary' : ' • Backup'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {pm.isDefault ? (
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Default</span>
                                ) : (
                                  <button className="text-blue-600 text-sm font-medium hover:text-blue-700">Set as Default</button>
                                )}
                                <button className="text-gray-400 hover:text-gray-600">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                          </div>
                          <h4 className="text-lg font-medium text-gray-900 mb-2">No payment methods</h4>
                          <p className="text-gray-500 mb-4">Add a payment method to manage your subscription billing.</p>
                          <button className="fm-btn fm-btn-primary">
                            Add First Payment Method
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Invoices */}
                  <div className="fm-card p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Recent Invoices</h3>
                      <button className="text-blue-600 text-sm font-medium hover:text-blue-700">View All</button>
                    </div>

                    <div className="space-y-4">
                      {billingInfo?.invoices && billingInfo.invoices.length > 0 ? (
                        billingInfo.invoices.map((invoice: any) => (
                          <div key={invoice.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{invoice.number || `INV-${invoice.id.slice(-8)}`}</p>
                                <p className="text-sm text-gray-500">{new Date(invoice.created).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">${(invoice.amount / 100).toFixed(2)}</p>
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                  invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 
                                  invoice.status === 'open' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                                </span>
                              </div>
                              <button 
                                onClick={() => window.open(`/api/billing/invoices/${invoice.id}/download`, '_blank')}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                                title="Download Invoice"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <h4 className="text-lg font-medium text-gray-900 mb-2">No invoices yet</h4>
                          <p className="text-gray-500">Your billing history will appear here once you have transactions.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Subscription Details & Quick Actions */}
                <div className="space-y-6">
                  {/* Current Subscription */}
                  <div className="fm-card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Subscription</h3>
                    
                    <div className="space-y-4">
                      <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <h4 className="font-bold text-gray-900 mb-1">Enterprise Pro</h4>
                        <p className="text-2xl font-bold text-blue-600 mb-2">$299<span className="text-sm text-gray-500">/month</span></p>
                        <p className="text-sm text-gray-600">Unlimited shipments, advanced AI, priority support</p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-600">Unlimited shipments</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-600">Advanced AI recommendations</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-600">24/7 priority support</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-gray-600">Custom integrations</span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <button className="w-full fm-btn fm-btn-secondary text-sm mb-2">
                          Manage Subscription
                        </button>
                        <button className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium">
                          View All Plans
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Usage This Month */}
                  <div className="fm-card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage This Month</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">Shipments Processed</span>
                          <span className="font-medium">2,847 / 5,000</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{width: '56.94%'}}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">API Calls</span>
                          <span className="font-medium">47,282 / 100,000</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{width: '47.28%'}}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">Storage Used</span>
                          <span className="font-medium">156 GB / 1 TB</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{width: '15.6%'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="fm-card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    
                    <div className="space-y-3">
                      <button className="w-full flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <span className="font-medium text-gray-900">Download Invoice</span>
                        </div>
                        <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>

                      <button className="w-full flex items-center justify-between p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors group">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <span className="font-medium text-gray-900">Usage Report</span>
                        </div>
                        <svg className="w-4 h-4 text-gray-400 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>

                      <button className="w-full flex items-center justify-between p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                          </div>
                          <span className="font-medium text-gray-900">Billing Support</span>
                        </div>
                        <svg className="w-4 h-4 text-gray-400 group-hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Booking System */}
          {activeTab === 'booking' && (
            <BookingsPage />
          )}

          {/* Booking Feed - Social Media Style */}
          {activeTab === 'booking-feed' && (
            <BookingFeedPage />
          )}

          {/* Fleet Management */}
          {activeTab === 'fleet' && (
            <FleetManagementPage />
          )}

          {/* Driver Management */}
          {activeTab === 'drivers' && (
            <DriverManagementPage />
          )}

          {/* Warehouse Management */}
          {activeTab === 'warehouse' && (
            <WarehouseManagementPage />
          )}

          {/* Document Management */}
          {activeTab === 'documents' && (
            <DocumentManagementPage />
          )}

          {/* Billing & Subscriptions */}
          {activeTab === 'billing' && (
            <BillingPage />
          )}

          {/* Other tabs content */}
          {activeTab !== 'dashboard' && activeTab !== 'ai' && activeTab !== 'billing' && activeTab !== 'booking' && activeTab !== 'fleet' && activeTab !== 'warehouse' && activeTab !== 'documents' && (
            <div className="fm-card p-8 text-center fm-animate-fade-up">
              <div className="w-20 h-20 bg-gradient-to-r from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                {activeTab === 'shipments' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                )}
                {activeTab === 'customers' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                )}
                {activeTab === 'analytics' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                )}
                {activeTab === 'fleet' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                )}
                {activeTab === 'warehouse' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                )}
                {activeTab === 'documents' && (
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4 capitalize">
                {activeTab === 'fleet' ? 'Fleet Management' : 
                 activeTab === 'ai' ? 'AI Recommendations' : 
                 `${activeTab} Management`}
              </h2>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                {activeTab === 'shipments' && 'Advanced shipment tracking and management with real-time updates, Kanban views, timeline visualization, and integrated mapping for comprehensive logistics oversight.'}
                {activeTab === 'customers' && 'Enterprise customer relationship management with communication tools, order history, account management, and integrated business intelligence for enhanced customer service.'}
                {activeTab === 'analytics' && 'Professional business intelligence with interactive dashboards, KPI tracking, predictive analytics, and comprehensive reporting for data-driven decision making.'}
                {activeTab === 'fleet' && 'Comprehensive vehicle and driver management with GPS tracking, maintenance scheduling, performance monitoring, and predictive analytics for optimal fleet operations.'}
                {activeTab === 'warehouse' && 'Advanced inventory management, warehouse operations, stock level monitoring with barcode scanning, automated reordering, and space optimization algorithms.'}
                {activeTab === 'documents' && 'Professional document generation and management for invoices, bills of lading, proof of delivery, customs forms, and automated compliance documentation.'}
              </p>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 max-w-lg mx-auto">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-blue-800 font-semibold">Enterprise Feature</p>
                    <p className="text-blue-600 text-sm">Professional Grade Implementation</p>
                  </div>
                </div>
                <p className="text-blue-700 text-sm leading-relaxed">
                  Advanced {activeTab} features are being developed with enterprise-grade security, scalability, and performance optimization. Contact our development team for early access and custom implementation timelines.
                </p>
                <button className="mt-4 fm-btn fm-btn-primary text-sm">
                  Request Early Access
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// Loading Component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center fm-animate-scale-in">
        <div className="w-24 h-24 mx-auto mb-8 relative">
          <div className="w-24 h-24 fm-glass border border-white/30 rounded-3xl flex items-center justify-center shadow-2xl">
            <div className="w-16 h-16 fm-gradient-primary rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full border-4 border-white animate-bounce"></div>
        </div>
        
        <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-4">
          FreightMind
        </h1>
        <p className="text-gray-600 mb-6">Initializing smart logistics platform...</p>
        
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce delay-100"></div>
          <div className="w-3 h-3 bg-blue-300 rounded-full animate-bounce delay-200"></div>
        </div>
      </div>
    </div>
  );
}

// Main App Component
function FreightMindApp() {
  const { user, isLoading, login, logout } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginPage onLogin={login} />;
  }

  return <Dashboard user={user} onLogout={logout} />;
}

// Root App with Providers
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-wrapper">
        <FreightMindApp />
      </div>
    </QueryClientProvider>
  );
}