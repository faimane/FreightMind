import React from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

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
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-3">
            FreightMind
          </h1>
          <p className="text-lg text-gray-600 font-medium">Smart Logistics Management Platform</p>
          <p className="text-sm text-gray-500 mt-2">AI-Powered · Real-Time Tracking · Global Scale</p>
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

  const navigationItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊', gradient: 'from-blue-500 to-blue-600' },
    { id: 'shipments', name: 'Shipments', icon: '📦', gradient: 'from-purple-500 to-purple-600' },
    { id: 'customers', name: 'Customers', icon: '👥', gradient: 'from-green-500 to-green-600' },
    { id: 'analytics', name: 'Analytics', icon: '📈', gradient: 'from-orange-500 to-orange-600' },
    { id: 'fleet', name: 'Fleet', icon: '🚛', gradient: 'from-red-500 to-red-600' },
    { id: 'ai', name: 'AI Insights', icon: '🤖', gradient: 'from-indigo-500 to-indigo-600' },
    { id: 'warehouse', name: 'Warehouse', icon: '🏭', gradient: 'from-teal-500 to-teal-600' },
    { id: 'documents', name: 'Documents', icon: '📄', gradient: 'from-yellow-500 to-yellow-600' },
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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-72' : 'w-20'} transition-all duration-300 bg-white border-r border-gray-200 flex flex-col shadow-lg`}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-10 h-10 fm-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              {sidebarOpen && (
                <div>
                  <h1 className="text-xl font-bold text-gray-900">FreightMind</h1>
                  <p className="text-xs text-gray-500">Logistics Platform</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group ${
                activeTab === item.id
                  ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {sidebarOpen && (
                <span className="font-medium">{item.name}</span>
              )}
              {activeTab === item.id && sidebarOpen && (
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
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 capitalize">{activeTab}</h2>
              <p className="text-sm text-gray-500 mt-1">
                {activeTab === 'dashboard' && 'Overview of your logistics operations'}
                {activeTab === 'shipments' && 'Manage and track all shipments'}
                {activeTab === 'customers' && 'Customer relationship management'}
                {activeTab === 'analytics' && 'Business intelligence and reports'}
                {activeTab === 'fleet' && 'Vehicle and driver management'}
                {activeTab === 'ai' && 'AI-powered insights and recommendations'}
                {activeTab === 'warehouse' && 'Inventory and warehouse operations'}
                {activeTab === 'documents' && 'Document generation and management'}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button className="p-2 rounded-xl hover:bg-gray-100 transition-colors relative">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-5 5v-5zM4 19h7v2H4v-2zm1-5h3v5H5v-5zm3-4h3v9H8V10zm3-3h3v12h-3V7zm3-3h3v15h-3V4z" />
                  </svg>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                </button>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Live Updates</p>
                <p className="text-xs text-green-600 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  Connected
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 fm-animate-fade-up">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="fm-card p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Shipments</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalShipments}</p>
                      <p className="text-blue-200 text-xs mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                        +12% from last month
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Delivered</p>
                      <p className="text-3xl font-bold mt-2">{stats.delivered}</p>
                      <p className="text-green-200 text-xs mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        98.5% success rate
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">In Transit</p>
                      <p className="text-3xl font-bold mt-2">{stats.inTransit}</p>
                      <p className="text-purple-200 text-xs mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Real-time tracking
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="fm-card p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Total Customers</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalCustomers}</p>
                      <p className="text-orange-200 text-xs mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                        Active accounts
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

          {/* Other tabs content */}
          {activeTab !== 'dashboard' && (
            <div className="fm-card p-8 text-center fm-animate-fade-up">
              <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">
                  {activeTab === 'shipments' && '📦'}
                  {activeTab === 'customers' && '👥'}
                  {activeTab === 'analytics' && '📈'}
                  {activeTab === 'fleet' && '🚛'}
                  {activeTab === 'ai' && '🤖'}
                  {activeTab === 'warehouse' && '🏭'}
                  {activeTab === 'documents' && '📄'}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 capitalize">
                {activeTab} Management
              </h2>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                {activeTab === 'shipments' && 'Comprehensive shipment tracking and management with real-time updates, advanced filtering, and timeline-based views.'}
                {activeTab === 'customers' && 'Customer relationship management with communication tools, order history, and account management features.'}
                {activeTab === 'analytics' && 'Advanced business intelligence with interactive charts, KPI tracking, and predictive analytics.'}
                {activeTab === 'fleet' && 'Vehicle and driver management with GPS tracking, maintenance scheduling, and performance monitoring.'}
                {activeTab === 'ai' && 'AI-powered insights for route optimization, demand forecasting, and operational efficiency recommendations.'}
                {activeTab === 'warehouse' && 'Inventory management, warehouse operations, and stock level monitoring with barcode scanning.'}
                {activeTab === 'documents' && 'Document generation and management for invoices, bills of lading, proof of delivery, and customs forms.'}
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 max-w-md mx-auto">
                <div className="flex items-center justify-center space-x-2 mb-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-blue-800 font-medium">Feature in Development</p>
                </div>
                <p className="text-blue-700 text-sm">
                  Advanced {activeTab} features are being built with cutting-edge technology and will be available soon.
                </p>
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
      <FreightMindApp />
    </QueryClientProvider>
  );
}