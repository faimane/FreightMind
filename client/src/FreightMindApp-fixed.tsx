import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { BookingSystem } from './components/BookingSystem';
import { BookingFeedPage } from './pages/BookingFeedPage';
import { ProposalsPage } from './pages/ProposalsPage';
import { ShipmentTrackingPage } from './pages/ShipmentTrackingPage';
import { FleetManagementPage } from './pages/FleetManagementPage';
import { DriverManagementPage } from './pages/DriverManagementPage';
import { DriverMobileApp } from './pages/DriverMobileApp';
import { DocumentManagementPage } from './pages/DocumentManagementPage';
import { BillingPage } from './pages/BillingPage';
import { WarehouseManagementPage } from './pages/WarehouseManagementPage';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';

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

function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate auth check
    setTimeout(() => {
      setUser({
        id: 1,
        username: 'demo',
        fullName: 'Demo User',
        role: 'admin',
        email: 'demo@freightmind.com'
      });
      setIsLoading(false);
    }, 1000);
  }, []);

  return { user, isLoading };
}

function LoginPage({ onLogin, onGoogleLogin }: { 
  onLogin: (username: string, password: string) => void;
  onGoogleLogin: () => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            FreightMind Login
          </h2>
        </div>
        <div className="mt-8 space-y-6">
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div className="space-y-3">
            <button
              onClick={() => onLogin(username, password)}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
            >
              Sign In
            </button>
            <button
              onClick={onGoogleLogin}
              className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [analytics, setAnalytics] = useState<any>({});

  useEffect(() => {
    // Load sample data
    setShipments([
      {
        id: 1,
        trackingNumber: 'FM001',
        status: 'in_transit',
        originAddress: 'New York, NY',
        destinationAddress: 'Los Angeles, CA',
        customerName: 'Demo Customer'
      }
    ]);
    
    setCustomers([
      {
        id: 1,
        name: 'Demo Customer',
        email: 'demo@example.com',
        phone: '+1234567890',
        address: 'New York, NY'
      }
    ]);

    setAnalytics({
      totalShipments: 1,
      deliveredShipments: 0,
      inTransitShipments: 1,
      delayedShipments: 0
    });
  }, []);

  const navItems = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'booking', label: '📦 Book Shipment' },
    { id: 'booking-feed', label: '📋 Booking Feed' },
    { id: 'proposals', label: '💼 Proposals' },
    { id: 'tracking', label: '🚚 Track Shipments' },
    { id: 'fleet', label: '🚛 Fleet Management' },
    { id: 'drivers', label: '👨‍💼 Drivers' },
    { id: 'documents', label: '📄 Documents' },
    { id: 'billing', label: '💰 Billing' },
    { id: 'warehouse', label: '🏭 Warehouse' },
    { id: 'analytics', label: '📈 Analytics' },
    { id: 'settings', label: '⚙️ Settings' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg">
          <div className="p-4 border-b">
            <h1 className="text-xl font-bold text-gray-900">FreightMind</h1>
            <p className="text-sm text-gray-500">Welcome, {user.fullName}</p>
          </div>
          
          <nav className="mt-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-100 ${
                  activeTab === item.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          
          <div className="absolute bottom-4 left-4">
            <button
              onClick={onLogout}
              className="text-red-600 hover:text-red-700"
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          {activeTab === 'dashboard' && (
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
              
              {/* Analytics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold">Total Shipments</h3>
                  <p className="text-3xl font-bold text-blue-600">{analytics.totalShipments || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold">Delivered</h3>
                  <p className="text-3xl font-bold text-green-600">{analytics.deliveredShipments || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold">In Transit</h3>
                  <p className="text-3xl font-bold text-blue-600">{analytics.inTransitShipments || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold">Delayed</h3>
                  <p className="text-3xl font-bold text-red-600">{analytics.delayedShipments || 0}</p>
                </div>
              </div>

              {/* Recent Shipments */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Recent Shipments</h3>
                <div className="space-y-4">
                  {shipments.slice(0, 5).map((shipment: Shipment) => (
                    <div key={shipment.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium">{shipment.trackingNumber}</p>
                        <p className="text-sm text-gray-500">{shipment.originAddress} → {shipment.destinationAddress}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        shipment.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                        shipment.status === 'delayed' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {shipment.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'booking' && (
            <div className="p-6">
              <BookingSystem />
            </div>
          )}

          {activeTab === 'booking-feed' && (
            <div className="p-6">
              <BookingFeedPage />
            </div>
          )}

          {activeTab === 'proposals' && (
            <div className="p-6">
              <ProposalsPage />
            </div>
          )}

          {activeTab === 'tracking' && (
            <div className="p-6">
              <ShipmentTrackingPage />
            </div>
          )}

          {activeTab === 'fleet' && (
            <div className="p-6">
              <FleetManagementPage />
            </div>
          )}

          {activeTab === 'drivers' && (
            <div className="p-6">
              <DriverManagementPage />
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="p-6">
              <DocumentManagementPage />
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="p-6">
              <BillingPage />
            </div>
          )}

          {activeTab === 'warehouse' && (
            <div className="p-6">
              <WarehouseManagementPage />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="p-6">
              <AnalyticsDashboard />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-6">
              <div className="text-center">
                <h1 className="text-3xl font-bold mb-4">Settings</h1>
                <p className="text-lg text-gray-600">Manage your account settings and preferences</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading FreightMind...</p>
      </div>
    </div>
  );
}

function FreightMindApp() {
  const { user, isLoading } = useAuth();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLogin = (username: string, password: string) => {
    if (username && password) {
      setIsAuthenticated(true);
    }
  };

  const handleGoogleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return (
      <LoginPage 
        onLogin={handleLogin} 
        onGoogleLogin={handleGoogleLogin} 
      />
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}

export default function App() {
  return <FreightMindApp />;
}