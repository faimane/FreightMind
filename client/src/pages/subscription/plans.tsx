import React, { useState } from "react";
import { usePricing, usePricingEstimate } from "@/hooks/use-pricing";
import { useCurrentSubscription } from "@/hooks/use-subscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Shield, Zap, Building, Truck, Package, Globe, X, Loader2, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

  return (
    <div className="container py-10 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Subscription Plans</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Choose the plan that fits your business needs. All plans include our core 
          logistics management features, with more advanced features available in 
          higher tiers.
        </p>
      </div>

      <div className="flex justify-center mb-10">
        <Tabs defaultValue="monthly" className="w-[400px]" onValueChange={(v) => setBillingCycle(v as "monthly" | "yearly")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="monthly">Monthly Billing</TabsTrigger>
            <TabsTrigger value="yearly">
              Yearly Billing
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                Save 20%
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {plans?.map((plan) => {
          const isCurrentPlan = subscription?.planId === plan.id;
          const price = billingCycle === "yearly" ? (plan.yearlyPrice || plan.monthlyPrice * 10) : plan.monthlyPrice;
          const features = typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features;
          
          return (
            <Card 
              key={plan.id} 
              className={`flex flex-col ${plan.name === 'Pro' ? 'border-primary shadow-lg ring-2 ring-primary' : ''}`}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                    <CardDescription className="mt-1.5">{plan.description}</CardDescription>
                  </div>
                  {plan.name === 'Basic' && <Shield className="h-6 w-6 text-blue-500" />}
                  {plan.name === 'Pro' && <Zap className="h-6 w-6 text-yellow-500" />}
                  {plan.name === 'Enterprise' && <Building className="h-6 w-6 text-purple-600" />}
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="mb-6">
                  <p className="text-3xl font-bold">
                    ${price}
                    <span className="text-sm font-normal text-muted-foreground">
                      /{billingCycle === "yearly" ? "year" : "month"}
                    </span>
                  </p>
                </div>
                
                <Separator className="my-4" />
                
                <ul className="space-y-2.5">
                  {features?.map((feature: string, i: number) => (
                    <li key={i} className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                  
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span><strong>Device tracking:</strong> {plan.includesDeviceTracking ? 'Included' : 'Not included'}</span>
                  </li>
                  
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span><strong>AI recommendations:</strong> {plan.includesAiRecommendations ? 'Included' : 'Not included'}</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={isCurrentPlan ? "outline" : (plan.name === 'Pro' ? "default" : "outline")}
                  disabled={isCurrentPlan}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  {isCurrentPlan ? "Current Plan" : "Select Plan"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="mt-16 max-w-3xl mx-auto text-center">
        <h2 className="text-2xl font-bold mb-6">Feature Comparison</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Feature</th>
                <th className="p-3 text-center">Basic</th>
                <th className="p-3 text-center">Pro</th>
                <th className="p-3 text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Truck className="h-4 w-4 mr-2" />
                  <span>Drivers</span>
                </td>
                <td className="p-3 text-center">Up to 5</td>
                <td className="p-3 text-center">Up to 15</td>
                <td className="p-3 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Building className="h-4 w-4 mr-2" />
                  <span>Warehouses</span>
                </td>
                <td className="p-3 text-center">Up to 2</td>
                <td className="p-3 text-center">Up to 5</td>
                <td className="p-3 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Package className="h-4 w-4 mr-2" />
                  <span>Shipments per month</span>
                </td>
                <td className="p-3 text-center">Up to 100</td>
                <td className="p-3 text-center">Up to 500</td>
                <td className="p-3 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  <span>Integrations</span>
                </td>
                <td className="p-3 text-center">1</td>
                <td className="p-3 text-center">3</td>
                <td className="p-3 text-center">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  <span>AI Recommendations</span>
                </td>
                <td className="p-3 text-center"><X className="h-4 w-4 mx-auto text-red-500" /></td>
                <td className="p-3 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
                <td className="p-3 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
              </tr>
              <tr className="border-b">
                <td className="p-3 flex items-center">
                  <Shield className="h-4 w-4 mr-2" />
                  <span>Admin Dashboard</span>
                </td>
                <td className="p-3 text-center"><X className="h-4 w-4 mx-auto text-red-500" /></td>
                <td className="p-3 text-center"><X className="h-4 w-4 mx-auto text-red-500" /></td>
                <td className="p-3 text-center"><Check className="h-4 w-4 mx-auto text-green-500" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Need a custom plan?</h2>
        <p className="text-muted-foreground mb-6">
          Contact our sales team for a tailored solution for your business needs.
        </p>
        <Button variant="outline" onClick={() => window.location.href = "mailto:sales@freightmind.co"}>
          Contact Sales
        </Button>
      </div>
    </div>
  );
};

export default SubscriptionPlansPage;