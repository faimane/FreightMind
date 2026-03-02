import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Check, 
  X, 
  Star, 
  Zap, 
  Shield, 
  Crown,
  Users,
  Truck,
  Package,
  BarChart3
} from 'lucide-react';

const PricingPage: React.FC = () => {
  const { t } = useTranslation();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: "Starter",
      icon: <Package className="w-8 h-8 text-blue-600" />,
      description: "Perfect for small businesses getting started with logistics management",
      monthlyPrice: 25,
      annualPrice: 20,
      features: [
        "Up to 100 shipments/month",
        "Basic tracking",
        "Email support",
        "Standard reporting",
        "Mobile app access",
        "API access"
      ],
      limitations: [
        "No AI recommendations",
        "Limited integrations",
        "Basic analytics only"
      ],
      popular: false,
      color: "blue"
    },
    {
      name: "Professional",
      icon: <Truck className="w-8 h-8 text-purple-600" />,
      description: "Ideal for growing companies with expanded logistics needs",
      monthlyPrice: 35,
      annualPrice: 28,
      features: [
        "Up to 1,000 shipments/month",
        "Advanced tracking & GPS",
        "Priority support",
        "Advanced reporting",
        "Fleet management",
        "Warehouse management",
        "API & webhooks",
        "AI route optimization",
        "Custom integrations"
      ],
      limitations: [
        "Limited advanced AI features"
      ],
      popular: true,
      color: "purple"
    },
    {
      name: "Enterprise",
      icon: <Crown className="w-8 h-8 text-gold-600" />,
      description: "Complete solution for large enterprises with complex operations",
      monthlyPrice: 89,
      annualPrice: 71,
      features: [
        "Unlimited shipments",
        "Full AI-powered insights",
        "24/7 dedicated support",
        "Custom reporting",
        "Multi-location support",
        "Advanced analytics",
        "White-label options",
        "Custom integrations",
        "SLA guarantees",
        "Priority feature requests",
        "Training & onboarding"
      ],
      limitations: [],
      popular: false,
      color: "gold"
    }
  ];

  const addOns = [
    {
      name: "Advanced AI Analytics",
      description: "Enhanced predictive analytics and demand forecasting",
      price: 49,
      icon: <BarChart3 className="w-6 h-6 text-green-600" />
    },
    {
      name: "Multi-User Dashboard",
      description: "Additional user seats beyond plan limits",
      price: 15,
      icon: <Users className="w-6 h-6 text-blue-600" />
    },
    {
      name: "Priority Support",
      description: "24/7 phone support with 1-hour response time",
      price: 29,
      icon: <Shield className="w-6 h-6 text-red-600" />
    }
  ];

  const getPrice = (plan: any) => {
    const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
    return price;
  };

  const getSavings = (plan: any) => {
    if (billingCycle === 'annual') {
      const monthlyCost = plan.monthlyPrice * 12;
      const annualCost = plan.annualPrice * 12;
      const savings = monthlyCost - annualCost;
      return Math.round((savings / monthlyCost) * 100);
    }
    return 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Simple, Transparent
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Pricing</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-8">
              Choose the perfect plan for your logistics needs. All plans include our core features 
              with no hidden fees or setup costs.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  billingCycle === 'annual' ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`text-sm font-medium ${billingCycle === 'annual' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                Annual <span className="text-green-600 font-semibold">(Save 20%)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 ${
                plan.popular 
                  ? 'border-purple-600 ring-4 ring-purple-600/20' 
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold flex items-center">
                    <Star className="w-4 h-4 mr-1" />
                    Most Popular
                  </div>
                </div>
              )}

              <div className="p-8">
                <div className="flex items-center mb-4">
                  {plan.icon}
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white ml-3">
                    {plan.name}
                  </h3>
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  {plan.description}
                </p>

                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                      ${getPrice(plan)}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 ml-2">
                      /month
                    </span>
                  </div>
                  {billingCycle === 'annual' && getSavings(plan) > 0 && (
                    <p className="text-green-600 text-sm font-medium mt-1">
                      Save {getSavings(plan)}% with annual billing
                    </p>
                  )}
                </div>

                <button className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors mb-6 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
                    : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100'
                }`}>
                  Get Started
                </button>

                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wider">
                    Includes:
                  </h4>
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 dark:text-gray-300 text-sm">
                        {feature}
                      </span>
                    </div>
                  ))}
                  
                  {plan.limitations.length > 0 && (
                    <>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wider mt-6">
                        Not included:
                      </h4>
                      {plan.limitations.map((limitation, idx) => (
                        <div key={idx} className="flex items-start">
                          <X className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-400 text-sm">
                            {limitation}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add-ons Section */}
      <div className="bg-gray-50 dark:bg-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Optional Add-ons
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Enhance your plan with additional features and capabilities.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {addOns.map((addon, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-lg">
                <div className="flex items-center mb-4">
                  {addon.icon}
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white ml-3">
                    {addon.name}
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
                  {addon.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${addon.price}/mo
                  </span>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Can I change plans anytime?
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Yes, you can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle.
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Is there a free trial?
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Yes, we offer a 14-day free trial for all plans. No credit card required to get started.
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Do you offer custom pricing for large enterprises?
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Yes, we provide custom pricing and features for enterprises with specific requirements. Contact our sales team for more information.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Start your free trial today and see how FreightMind can transform your logistics operations.
          </p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Start Free Trial
          </button>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;