import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Package, 
  Truck, 
  Boxes, 
  Brain, 
  BarChart3, 
  Globe, 
  Shield, 
  Zap,
  Users,
  Clock,
  MapPin,
  CheckCircle
} from 'lucide-react';

const FeaturesPage: React.FC = () => {
  const { t } = useTranslation();

  const features = [
    {
      icon: <Package className="w-12 h-12 text-blue-600" />,
      title: "Smart Shipment Management",
      description: "Track, manage, and optimize your shipments with real-time visibility and automated workflows.",
      highlights: ["Real-time tracking", "Automated alerts", "Document management", "Multi-carrier support"]
    },
    {
      icon: <Truck className="w-12 h-12 text-green-600" />,
      title: "Fleet Management",
      description: "Monitor your fleet performance, optimize routes, and manage driver assignments efficiently.",
      highlights: ["GPS tracking", "Route optimization", "Driver management", "Fuel monitoring"]
    },
    {
      icon: <Boxes className="w-12 h-12 text-purple-600" />,
      title: "Warehouse Operations",
      description: "Streamline warehouse operations with inventory management and automated reporting.",
      highlights: ["Inventory tracking", "Stock alerts", "Reporting tools", "Multi-warehouse support"]
    },
    {
      icon: <Brain className="w-12 h-12 text-pink-600" />,
      title: "AI-Powered Insights",
      description: "Leverage artificial intelligence for predictive analytics and smart recommendations.",
      highlights: ["Route optimization", "Demand forecasting", "Cost analysis", "Performance insights"]
    },
    {
      icon: <BarChart3 className="w-12 h-12 text-orange-600" />,
      title: "Advanced Analytics",
      description: "Get comprehensive reports and analytics to make data-driven decisions.",
      highlights: ["Custom dashboards", "Performance metrics", "Cost analysis", "Trend analysis"]
    },
    {
      icon: <Globe className="w-12 h-12 text-teal-600" />,
      title: "Global Operations",
      description: "Manage international shipments with multi-language support and compliance tools.",
      highlights: ["Multi-language", "Customs management", "Global carriers", "Compliance tracking"]
    },
    {
      icon: <Shield className="w-12 h-12 text-red-600" />,
      title: "Security & Compliance",
      description: "Enterprise-grade security with compliance management and audit trails.",
      highlights: ["Data encryption", "Audit trails", "Compliance reports", "Access controls"]
    },
    {
      icon: <Zap className="w-12 h-12 text-yellow-600" />,
      title: "API Integration",
      description: "Seamlessly integrate with your existing systems using our comprehensive API.",
      highlights: ["REST APIs", "Webhooks", "Custom integrations", "Developer tools"]
    }
  ];

  const benefits = [
    {
      icon: <Clock className="w-8 h-8 text-blue-600" />,
      title: "Save Time",
      description: "Automate manual processes and reduce administrative overhead by up to 70%."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-green-600" />,
      title: "Increase Efficiency",
      description: "Optimize routes and operations to improve delivery times and reduce costs."
    },
    {
      icon: <Users className="w-8 h-8 text-purple-600" />,
      title: "Better Collaboration",
      description: "Connect teams, partners, and customers with real-time communication tools."
    },
    {
      icon: <MapPin className="w-8 h-8 text-orange-600" />,
      title: "Global Reach",
      description: "Manage operations across multiple countries with localized support."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Powerful Features for
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Modern Logistics</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              FreightMind provides comprehensive logistics management tools designed to streamline your operations, 
              reduce costs, and improve customer satisfaction.
            </p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {feature.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.highlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-white dark:bg-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose FreightMind?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Transform your logistics operations with proven benefits that drive real business results.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-2xl mb-4">
                  {benefit.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Transform Your Logistics?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of companies already using FreightMind to optimize their operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Start Free Trial
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              View Pricing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;