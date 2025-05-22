import React, { useState } from "react";
import { usePricing, usePricingEstimate } from "@/hooks/use-pricing";
import { useCurrentSubscription } from "@/hooks/use-subscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Shield, Zap, Building, Truck, Package, Globe, X, Loader2, Calculator, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const SubscriptionPlansPage = () => {
  const { data: pricingData, isLoading: pricingLoading } = usePricing();
  const { subscription, isLoading: subscriptionLoading } = useCurrentSubscription();
  const [showCalculator, setShowCalculator] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleSelectPlan = (planName: string) => {
    // If they already have this plan, don't do anything
    if (subscription?.planName?.toLowerCase() === planName.toLowerCase()) {
      toast({
        title: "Already subscribed",
        description: "You are already subscribed to this plan.",
        variant: "default",
      });
      return;
    }
    
    // Navigate to the checkout page for this plan
    navigate(`/subscription/checkout?plan=${planName}`);
  };

  const isLoading = pricingLoading || subscriptionLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const plans = pricingData?.plans || {};
  const config = pricingData?.config || {};

  return (
    <div className="container py-10 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          FreightMind Pricing Plans
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Choose the perfect plan for your logistics needs. Start small and scale as you grow, 
          with flexible pay-per-use options for additional resources.
        </p>
      </div>

      {/* Pricing Calculator Toggle */}
      <div className="flex justify-center mb-8">
        <Button
          variant="outline"
          onClick={() => setShowCalculator(!showCalculator)}
          className="flex items-center gap-2"
        >
          <Calculator className="h-4 w-4" />
          {showCalculator ? "Hide" : "Show"} Usage Calculator
        </Button>
      </div>

      {/* Main Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {Object.entries(plans).map(([planKey, plan]) => {
          const isCurrentPlan = subscription?.planName?.toLowerCase() === planKey;
          const isPopular = planKey === 'growth';
          
          return (
            <Card 
              key={planKey} 
              className={`flex flex-col relative ${isPopular ? 'border-primary shadow-xl ring-2 ring-primary scale-105' : 'shadow-lg'}`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1 flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-2">
                  {planKey === 'starter' && <Shield className="h-8 w-8 text-blue-500" />}
                  {planKey === 'growth' && <Zap className="h-8 w-8 text-yellow-500" />}
                  {planKey === 'enterprise' && <Building className="h-8 w-8 text-purple-600" />}
                </div>
                <CardTitle className="text-2xl font-bold capitalize">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    {typeof plan.price === 'number' ? `$${plan.price}` : 'Custom'}
                  </span>
                  {typeof plan.price === 'number' && (
                    <span className="text-muted-foreground">/month</span>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="flex-grow px-6">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span><strong>{plan.features.shipments === -1 ? 'Unlimited' : plan.features.shipments}</strong> shipments per month</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span><strong>{plan.features.drivers === -1 ? 'Unlimited' : plan.features.drivers}</strong> drivers/vehicles</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span><strong>{plan.features.depots === -1 ? 'Unlimited' : plan.features.depots}</strong> warehouse{plan.features.depots !== 1 ? 's' : ''}</span>
                  </li>
                  <li className="flex items-start">
                    {plan.features.api ? (
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    ) : (
                      <X className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                    )}
                    <span>API Access</span>
                  </li>
                  <li className="flex items-start">
                    {(planKey === 'growth' || planKey === 'enterprise') ? (
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    ) : (
                      <X className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                    )}
                    <span>AI Recommendations</span>
                  </li>
                  
                  {plan.dedicatedSupport && (
                    <li className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span>Dedicated Support</span>
                    </li>
                  )}
                  
                  {plan.integrationHelp && (
                    <li className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span>Integration Assistance</span>
                    </li>
                  )}
                  
                  {plan.SLA && (
                    <li className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span>99.9% SLA Guarantee</span>
                    </li>
                  )}
                </ul>
              </CardContent>
              
              <CardFooter className="pt-0">
                <Button 
                  className="w-full" 
                  variant={isCurrentPlan ? "outline" : (isPopular ? "default" : "outline")}
                  disabled={isCurrentPlan}
                  onClick={() => planKey === 'enterprise' ? window.location.href = "mailto:sales@freightmind.co" : handleSelectPlan(planKey)}
                >
                  {isCurrentPlan ? "Current Plan" : planKey === 'enterprise' ? "Contact Sales" : "Select Plan"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Pay-Per-Use Add-ons */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Pay-Per-Use Add-ons</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="text-center">
            <CardHeader>
              <Package className="h-8 w-8 mx-auto text-blue-500 mb-2" />
              <CardTitle className="text-lg">Extra Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${config.shipment?.toFixed(2) || '0.10'}</p>
              <p className="text-sm text-muted-foreground">per additional shipment</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Truck className="h-8 w-8 mx-auto text-green-500 mb-2" />
              <CardTitle className="text-lg">Extra Vehicles</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${config.vehicle?.toFixed(2) || '4.99'}</p>
              <p className="text-sm text-muted-foreground">per additional driver/vehicle</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Building className="h-8 w-8 mx-auto text-purple-500 mb-2" />
              <CardTitle className="text-lg">Extra Warehouses</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${config.warehouse?.toFixed(2) || '29.00'}</p>
              <p className="text-sm text-muted-foreground">per additional warehouse</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Zap className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
              <CardTitle className="text-lg">AI Engine</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${config.aiEngine?.toFixed(2) || '0.07'}</p>
              <p className="text-sm text-muted-foreground">per AI-powered shipment</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Feature Comparison</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white dark:bg-gray-900 rounded-lg shadow">
            <thead>
              <tr className="border-b bg-gray-50 dark:bg-gray-800">
                <th className="text-left p-4 font-semibold">Feature</th>
                <th className="p-4 text-center font-semibold">Starter</th>
                <th className="p-4 text-center font-semibold">Growth</th>
                <th className="p-4 text-center font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-4 flex items-center">
                  <Package className="h-4 w-4 mr-2" />
                  <span>Monthly Shipments</span>
                </td>
                <td className="p-4 text-center">50</td>
                <td className="p-4 text-center">200</td>
                <td className="p-4 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-4 flex items-center">
                  <Truck className="h-4 w-4 mr-2" />
                  <span>Drivers/Vehicles</span>
                </td>
                <td className="p-4 text-center">5</td>
                <td className="p-4 text-center">20</td>
                <td className="p-4 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-4 flex items-center">
                  <Building className="h-4 w-4 mr-2" />
                  <span>Warehouses</span>
                </td>
                <td className="p-4 text-center">1</td>
                <td className="p-4 text-center">3</td>
                <td className="p-4 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-4 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  <span>API Access</span>
                </td>
                <td className="p-4 text-center"><X className="h-4 w-4 mx-auto text-red-500" /></td>
                <td className="p-4 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
                <td className="p-4 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
              </tr>
              <tr className="border-b">
                <td className="p-4 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  <span>AI Recommendations</span>
                </td>
                <td className="p-4 text-center"><X className="h-4 w-4 mx-auto text-red-500" /></td>
                <td className="p-4 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
                <td className="p-4 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Section */}
      <div className="text-center bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-2">Need a custom solution?</h2>
        <p className="text-muted-foreground mb-6">
          Contact our sales team for enterprise pricing, custom integrations, and dedicated support.
        </p>
        <Button onClick={() => window.location.href = "mailto:sales@freightmind.co"}>
          Contact Sales Team
        </Button>
      </div>
    </div>
  );
};

export default SubscriptionPlansPage;