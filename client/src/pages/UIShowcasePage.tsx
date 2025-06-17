import React from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { StatusBadge } from '@/components/ui/status-badge';
import { MetricBlock } from '@/components/ui/metric-block';
import DarkModeToggle from '@/components/ui/DarkModeToggle';
import { Package, Truck, Users, DollarSign, TrendingUp, Activity, CheckCircle, Clock } from 'lucide-react';

const UIShowcasePage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <GlassCard>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Enhanced UI Components Showcase
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Demonstrating the modern neon-themed components with glassmorphism design
          </p>
        </div>
      </GlassCard>

      {/* Metric Blocks Showcase */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Metric Blocks with Trend Indicators
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricBlock
            label="Total Revenue"
            value="$125,430"
            icon={<DollarSign className="w-5 h-5" />}
            trend="up"
            trendValue="+15.3%"
          />
          <MetricBlock
            label="Active Shipments"
            value="1,247"
            icon={<Package className="w-5 h-5" />}
            trend="up"
            trendValue="+8.2%"
          />
          <MetricBlock
            label="Fleet Utilization"
            value="87%"
            icon={<Truck className="w-5 h-5" />}
            trend="down"
            trendValue="-2.1%"
          />
          <MetricBlock
            label="Customer Satisfaction"
            value="4.8/5"
            icon={<Users className="w-5 h-5" />}
            trend="up"
            trendValue="+0.3"
          />
        </div>
      </GlassCard>

      {/* Status Badges Showcase */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Status Badges with Color Coding
        </h2>
        <div className="flex flex-wrap gap-3">
          <StatusBadge status="delivered" />
          <StatusBadge status="in_transit" />
          <StatusBadge status="pending" />
          <StatusBadge status="offered" />
          <StatusBadge status="cancelled" />
          <StatusBadge status="delayed" />
          <StatusBadge status="active" />
          <StatusBadge status="completed" />
          <StatusBadge status="failed" />
        </div>
      </GlassCard>

      {/* Gradient Buttons Showcase */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Gradient Action Buttons
        </h2>
        <div className="flex flex-wrap gap-4">
          <GradientButton>
            <Package className="w-4 h-4 mr-2" />
            Create Shipment
          </GradientButton>
          <GradientButton>
            <Truck className="w-4 h-4 mr-2" />
            Manage Fleet
          </GradientButton>
          <GradientButton>
            <Users className="w-4 h-4 mr-2" />
            Add Customer
          </GradientButton>
          <GradientButton disabled>
            <Clock className="w-4 h-4 mr-2" />
            Processing...
          </GradientButton>
        </div>
      </GlassCard>

      {/* Glass Cards Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-neon-primary" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">New shipment created</span>
              <StatusBadge status="active" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Delivery completed</span>
              <StatusBadge status="delivered" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Payment processed</span>
              <StatusBadge status="completed" />
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-neon-primary" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              System Status
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">API Service</span>
              <StatusBadge status="success" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">Database</span>
              <StatusBadge status="success" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-300">GPS Tracking</span>
              <StatusBadge status="active" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Theme Controls */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Theme Controls
        </h2>
        <div className="flex items-center gap-4">
          <DarkModeToggle />
          <span className="text-gray-600 dark:text-gray-300">
            Toggle between light and dark modes
          </span>
        </div>
      </GlassCard>

      {/* Design Features */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Design Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Glassmorphism Effects
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              <li>• Backdrop blur for depth perception</li>
              <li>• Gradient borders with transparency</li>
              <li>• Smooth color transitions</li>
              <li>• Shadow effects for elevation</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Neon Color Scheme
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              <li>• Primary: Cyan (#06b6d4)</li>
              <li>• Accent: Blue (#3b82f6)</li>
              <li>• Background: Dark Blue (#0f172a)</li>
              <li>• Interactive hover states</li>
            </ul>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default UIShowcasePage;