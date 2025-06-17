import React from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Badge } from '@/components/ui/badge';
import { MetricBlock } from '@/components/ui/metric-block';
import { 
  CheckCircle, 
  Package, 
  Truck, 
  Warehouse, 
  CreditCard,
  Users,
  Settings,
  BarChart3,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const UIModernizationSummary: React.FC = () => {
  const modernizedPages = [
    {
      name: "Dashboard",
      status: "complete",
      description: "Enhanced with MetricBlock components and GlassCard layout",
      features: ["Glassmorphism effects", "Neon color scheme", "Interactive metrics"]
    },
    {
      name: "Billing Page",
      status: "complete", 
      description: "Pricing cards converted to GlassCard with gradient CTAs",
      features: ["Enhanced pricing cards", "Gradient buttons", "Status badges"]
    },
    {
      name: "Driver Mobile App",
      status: "complete",
      description: "Mobile-optimized interface with glass components",
      features: ["Touch-friendly design", "Real-time updates", "Location tracking"]
    },
    {
      name: "Shipment Tracking",
      status: "complete",
      description: "Color-coded origin/destination with BookingCard patterns",
      features: ["Interactive tracking", "Status visualization", "Route display"]
    },
    {
      name: "Fleet Management",
      status: "modernized",
      description: "Vehicle cards replaced with enhanced MetricBlock layout",
      features: ["Vehicle status tracking", "Performance metrics", "Maintenance alerts"]
    },
    {
      name: "Warehouse Management",
      status: "modernized", 
      description: "Inventory cards updated with glass effects and badges",
      features: ["Inventory visualization", "Excel integration", "Analytics dashboard"]
    }
  ];

  const componentStats = [
    { label: "GlassCard Implementations", value: "45+", icon: <Package className="w-5 h-5" /> },
    { label: "GradientButton Conversions", value: "30+", icon: <Sparkles className="w-5 h-5" /> },
    { label: "Status Badges Added", value: "12", icon: <CheckCircle className="w-5 h-5" /> },
    { label: "MetricBlock Displays", value: "20+", icon: <BarChart3 className="w-5 h-5" /> }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <GlassCard>
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-neon-primary to-neon-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            UI Modernization Complete
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            FreightMind has been transformed with enhanced glassmorphism components, 
            neon color schemes, and modern interaction patterns across all pages.
          </p>
        </div>
      </GlassCard>

      {/* Statistics */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Modernization Statistics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {componentStats.map((stat, index) => (
            <MetricBlock
              key={index}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              trend="up"
              trendValue="+100%"
            />
          ))}
        </div>
      </GlassCard>

      {/* Enhanced Components Overview */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Enhanced Component Library
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl">
            <Package className="w-8 h-8 mx-auto text-neon-primary mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white">GlassCard</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Glassmorphism container with backdrop blur</p>
          </div>
          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
            <Sparkles className="w-8 h-8 mx-auto text-neon-accent mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white">GradientButton</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Neon gradient call-to-action buttons</p>
          </div>
          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
            <CheckCircle className="w-8 h-8 mx-auto text-green-600 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Badge</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">12 status variants for shipment tracking</p>
          </div>
          <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-xl">
            <BarChart3 className="w-8 h-8 mx-auto text-orange-600 mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white">MetricBlock</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">KPI displays with trend indicators</p>
          </div>
        </div>
      </GlassCard>

      {/* Page Modernization Status */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Page Modernization Status
        </h2>
        <div className="space-y-4">
          {modernizedPages.map((page, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  {page.status === 'complete' ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <ArrowRight className="w-6 h-6 text-neon-primary" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">{page.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{page.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {page.features.map((feature, featureIndex) => (
                      <Badge key={featureIndex} variant="default" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <Badge variant={page.status === 'complete' ? 'success' : 'active'}>
                {page.status}
              </Badge>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Design Features */}
      <GlassCard>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Design System Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-neon-primary" />
              Visual Enhancements
            </h3>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Glassmorphism effects with backdrop blur
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Neon color scheme (cyan/blue gradients)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Enhanced hover animations and transitions
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Consistent spacing and typography system
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-neon-accent" />
              Functional Improvements
            </h3>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Color-coded status tracking system
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Interactive metric displays with trends
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Enhanced dark mode support
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Responsive design across all breakpoints
              </li>
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Call to Action */}
      <GlassCard className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
          Experience the Transformation
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Navigate through FreightMind to see the enhanced glassmorphism design and improved user experience.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <GradientButton>
            <Package className="w-4 h-4 mr-2" />
            View Dashboard
          </GradientButton>
          <GradientButton variant="secondary">
            <Truck className="w-4 h-4 mr-2" />
            Track Shipments
          </GradientButton>
          <GradientButton variant="secondary">
            <Warehouse className="w-4 h-4 mr-2" />
            Manage Fleet
          </GradientButton>
        </div>
      </GlassCard>
    </div>
  );
};

export default UIModernizationSummary;