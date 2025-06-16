import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { LoadingSpinner } from './components/LoadingSpinner';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ShipmentDetails from './pages/ShipmentDetails';
import LiveTracking from './pages/LiveTracking';
import UploadPOD from './pages/UploadPOD';
import Documents from './pages/Documents';
import Settings from './pages/Settings';

function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {!isAuthenticated ? (
          <Route path="*" element={<Landing />} />
        ) : (
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="shipments/:id" element={<ShipmentDetails />} />
            <Route path="tracking" element={<LiveTracking />} />
            <Route path="upload-pod" element={<UploadPOD />} />
            <Route path="documents" element={<Documents />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        )}
      </Routes>
    </div>
  );
}

export default App;
