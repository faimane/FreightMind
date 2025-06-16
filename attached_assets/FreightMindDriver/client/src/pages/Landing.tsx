import React from 'react';
import { Button } from '../components/ui/Button';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-blue-100 text-4xl mb-6">
            🚛
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            FreightMind Driver App
          </h2>
          <p className="text-gray-600 mb-8">
            Comprehensive logistics management for professional drivers
          </p>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-md">
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Welcome to FreightMind
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Sign in to access your dashboard, track shipments, and manage deliveries.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Real-time GPS tracking</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Document management</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Proof of delivery uploads</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <span className="text-green-500">✓</span>
                <span>Shipment route optimization</span>
              </div>
            </div>

            <div className="pt-4">
              <Button
                size="lg"
                className="w-full"
                onClick={() => window.location.href = '/api/login'}
              >
                Sign In to Get Started
              </Button>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Secure authentication powered by professional identity verification
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Need help? Contact support at{' '}
            <a href="mailto:support@freightmind.com" className="text-blue-600 hover:text-blue-800">
              support@freightmind.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
