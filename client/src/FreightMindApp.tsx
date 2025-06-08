import React from 'react';
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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

interface Vehicle {
  id: number;
  licensePlate: string;
  type: string;
  status: string;
  driverName?: string;
  currentLocation?: string;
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

// Login Component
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
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* FreightMind Logo & Branding */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl transform rotate-3">
            <span className="text-white font-bold text-3xl transform -rotate-3">FM</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">FreightMind</h1>
          <p className="text-blue-200 text-lg">Smart Logistics Management Platform</p>
          <div className="mt-4 flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse delay-100"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-200"></div>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Username or Email
              </label>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm"
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm"
                placeholder="Enter your password"
                required
              />
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-400/50 rounded-xl p-4 backdrop-blur-sm">
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-xl hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-blue-200">
              Contact administrator for credentials
            </p>
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-xs text-blue-300">
                Demo: admin / password
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dashboard Component
function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Fetch shipments data with proper error handling
  const { data: shipmentsResponse, isLoading: shipmentsLoading, error: shipmentsError } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch shipments');
      return response.json();
    },
  });

  // Extract shipments array safely
  const shipments = React.useMemo(() => {
    if (!shipmentsResponse) return [];
    if (Array.isArray(shipmentsResponse)) return shipmentsResponse;
    if (shipmentsResponse.shipments && Array.isArray(shipmentsResponse.shipments)) {
      return shipmentsResponse.shipments;
    }
    return [];
  }, [shipmentsResponse]);

  // Fetch customers data
  const { data: customersResponse, isLoading: customersLoading } = useQuery({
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
    if (customersResponse.customers && Array.isArray(customersResponse.customers)) {
      return customersResponse.customers;
    }
    return [];
  }, [customersResponse]);

  // Fetch analytics data
  const { data: analytics = {} } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/dashboard', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    },
  });

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_transit': case 'in transit': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'delayed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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
    pendingShipments: shipments.filter((s: Shipment) => s.status === 'pending').length || 0
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">FM</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">FreightMind</h1>
                  <p className="text-sm text-gray-500">Smart Logistics Management Platform</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.fullName || user.username}</p>
                <p className="text-xs text-gray-500">{user.role?.toUpperCase()}</p>
              </div>
              <button
                onClick={onLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-1 bg-gray-100 rounded-xl p-1">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: '📊' },
              { id: 'shipments', name: 'Shipments', icon: '📦' },
              { id: 'customers', name: 'Customers', icon: '👥' },
              { id: 'analytics', name: 'Analytics', icon: '📈' },
              { id: 'fleet', name: 'Fleet Management', icon: '🚛' },
              { id: 'ai', name: 'AI Insights', icon: '🤖' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Dashboard Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Shipments</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalShipments}</p>
                    <p className="text-xs text-green-600 mt-1">↗ Active tracking</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-xl">📦</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">In Transit</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.inTransit}</p>
                    <p className="text-xs text-blue-600 mt-1">Real-time tracking</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-xl">🚚</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Delivered</p>
                    <p className="text-3xl font-bold text-green-600">{stats.delivered}</p>
                    <p className="text-xs text-green-600 mt-1">✓ Completed</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 text-xl">✅</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Customers</p>
                    <p className="text-3xl font-bold text-purple-600">{stats.totalCustomers}</p>
                    <p className="text-xs text-purple-600 mt-1">Active accounts</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 text-xl">👥</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white">
                <h3 className="text-lg font-semibold mb-2">Create New Shipment</h3>
                <p className="text-blue-100 text-sm mb-4">Start tracking a new package or freight</p>
                <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  Create Shipment
                </button>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white">
                <h3 className="text-lg font-semibold mb-2">Add Customer</h3>
                <p className="text-green-100 text-sm mb-4">Register a new customer account</p>
                <button className="bg-white text-green-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  Add Customer
                </button>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white">
                <h3 className="text-lg font-semibold mb-2">AI Recommendations</h3>
                <p className="text-purple-100 text-sm mb-4">Get smart routing suggestions</p>
                <button className="bg-white text-purple-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  View Insights
                </button>
              </div>
            </div>

            {/* Recent Shipments */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Shipments</h3>
                  <button 
                    onClick={() => setActiveTab('shipments')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View All →
                  </button>
                </div>
              </div>
              
              {shipmentsLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                  </div>
                </div>
              ) : shipmentsError ? (
                <div className="p-8 text-center text-red-600">
                  <p>Error loading shipments. Please try again.</p>
                </div>
              ) : shipments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tracking #</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Origin</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {shipments.slice(0, 10).map((shipment: Shipment) => (
                        <tr key={shipment.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {shipment.trackingNumber || shipment.reference || `FM-${shipment.id}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(shipment.status)}`}>
                              {formatStatus(shipment.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {shipment.originAddress || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {shipment.destinationAddress || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {shipment.customer?.name || shipment.customerName || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button className="text-blue-600 hover:text-blue-900 transition-colors">Track</button>
                            <button className="text-gray-600 hover:text-gray-900 transition-colors">Edit</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📦</span>
                  </div>
                  <p className="text-lg font-medium mb-2">No shipments found</p>
                  <p className="text-sm">Create your first shipment to get started with FreightMind.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shipments Tab */}
        {activeTab === 'shipments' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">📦 Shipment Management</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Create New Shipment
                </button>
              </div>
            </div>
            <div className="p-8">
              <p className="text-gray-600 mb-4">
                Comprehensive shipment tracking and management tools with real-time updates and delivery optimization.
              </p>
              {shipments.length > 0 ? (
                <div className="grid gap-4">
                  {shipments.map((shipment: Shipment) => (
                    <div key={shipment.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {shipment.trackingNumber || shipment.reference || `FM-${shipment.id}`}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            From: {shipment.originAddress || 'Not specified'} → To: {shipment.destinationAddress || 'Not specified'}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Customer: {shipment.customer?.name || shipment.customerName || 'Unknown'}
                          </p>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(shipment.status)}`}>
                          {formatStatus(shipment.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No shipments available. Create your first shipment to get started.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">👥 Customer Management</h2>
                <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                  Add New Customer
                </button>
              </div>
            </div>
            <div className="p-8">
              <p className="text-gray-600 mb-4">
                Manage customer relationships and communication with integrated CRM tools.
              </p>
              {customersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-pulse">Loading customers...</div>
                </div>
              ) : customers.length > 0 ? (
                <div className="grid gap-4">
                  {customers.map((customer: Customer) => (
                    <div key={customer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-900">{customer.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{customer.email}</p>
                          <p className="text-sm text-gray-500 mt-1">{customer.phone}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No customers found. Add your first customer to get started.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Other Tabs */}
        {['analytics', 'fleet', 'ai'].includes(activeTab) && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">
                {activeTab === 'analytics' && '📈'}
                {activeTab === 'fleet' && '🚛'}
                {activeTab === 'ai' && '🤖'}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 capitalize">
              {activeTab === 'analytics' && 'Advanced Analytics'}
              {activeTab === 'fleet' && 'Fleet Management'}
              {activeTab === 'ai' && 'AI-Powered Insights'}
            </h2>
            <p className="text-gray-600 mb-6">
              {activeTab === 'analytics' && 'Comprehensive logistics analytics, reporting, and business intelligence dashboard with real-time metrics.'}
              {activeTab === 'fleet' && 'Vehicle tracking, driver management, route optimization, and fleet performance monitoring.'}
              {activeTab === 'ai' && 'Machine learning recommendations for route optimization, demand forecasting, and operational efficiency.'}
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-blue-800 text-sm">
                Feature coming soon! Full implementation includes advanced {activeTab} capabilities.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Main App Component
function FreightMindApp() {
  const { user, isLoading, login, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse shadow-2xl">
            <span className="text-white font-bold text-3xl">FM</span>
          </div>
          <p className="text-white text-lg">Loading FreightMind...</p>
          <div className="mt-4 flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-300 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      </div>
    );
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