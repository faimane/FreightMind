import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useCurrentSubscription } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import { queryClient } from "@/lib/queryClient";

const SubscriptionSuccessPage = () => {
  const [, setLocation] = useLocation();
  const { subscription, isLoading, error } = useCurrentSubscription();
  const { toast } = useToast();
  
  // Parse URL params for info about transaction
  const searchParams = new URLSearchParams(window.location.search);
  const paymentIntentId = searchParams.get('payment_intent');
  const paypalOrderId = searchParams.get('order_id'); 
  
  useEffect(() => {
    // Refresh subscription data
    queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
    
    // Notify user of success if coming from payment
    if (paymentIntentId || paypalOrderId) {
      toast({
        title: "Payment successful",
        description: "Your subscription has been activated successfully",
      });
    }
  }, []);
  
  if (isLoading) {
    return (
      <div className="container py-10 max-w-4xl mx-auto text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4 mx-auto"></div>
          <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
          <div className="h-64 bg-muted rounded w-full max-w-lg mx-auto"></div>
        </div>
      </div>
    );
  }
  
  if (error || !subscription) {
    return (
      <div className="container py-10 max-w-4xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-4">Subscription Status</h1>
        <p className="mb-6 text-muted-foreground">
          We're having trouble retrieving your subscription details.
        </p>
        <Button onClick={() => setLocation("/subscription/plans")}>
          View Subscription Plans
        </Button>
      </div>
    );
  }
  
  return (
    <div className="container py-10 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Subscription Activated!</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Your {subscription.plan?.name} plan has been successfully activated.
          You now have access to all the features included in your subscription.
        </p>
      </div>
      
      <Card className="max-w-lg mx-auto mb-8">
        <CardHeader>
          <CardTitle>Subscription Details</CardTitle>
          <CardDescription>Your current subscription information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="font-medium">Plan</span>
            <span>{subscription.plan?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Status</span>
            <span className="capitalize">{subscription.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Billing Cycle</span>
            <span className="capitalize">{subscription.billingCycle}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Current Period</span>
            <span>
              {subscription.currentPeriodStart && formatDate(subscription.currentPeriodStart)} - 
              {subscription.currentPeriodEnd && formatDate(subscription.currentPeriodEnd)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Price</span>
            <span>
              ${subscription.billingCycle === 'yearly' 
                ? subscription.plan?.yearlyPrice 
                : subscription.plan?.monthlyPrice
              }/{subscription.billingCycle === 'yearly' ? 'year' : 'month'}
            </span>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <p className="text-sm text-muted-foreground mb-2">
            You can manage your subscription at any time from your account settings.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 w-full">
            <Button variant="outline" className="w-full" asChild>
              <Link to="/settings">
                Manage Subscription
              </Link>
            </Button>
            <Button className="w-full" asChild>
              <Link to="/dashboard">
                <span>Dashboard</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
      
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-semibold mb-3">What's next?</h2>
        <p className="text-muted-foreground mb-6">
          Start exploring the new features you have access to with your {subscription.plan?.name} subscription.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subscription.plan?.includesDeviceTracking && (
            <Link to="/device-management" className="p-4 border rounded-lg hover:bg-muted transition-colors">
              <h3 className="font-medium mb-1">Device Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Set up and manage your device tracking features
              </p>
            </Link>
          )}
          
          {subscription.plan?.includesAiRecommendations && (
            <Link to="/shipping-recommendations" className="p-4 border rounded-lg hover:bg-muted transition-colors">
              <h3 className="font-medium mb-1">AI Recommendations</h3>
              <p className="text-sm text-muted-foreground">
                Get smart shipping recommendations for your routes
              </p>
            </Link>
          )}
          
          <Link to="/shipments" className="p-4 border rounded-lg hover:bg-muted transition-colors">
            <h3 className="font-medium mb-1">Shipments</h3>
            <p className="text-sm text-muted-foreground">
              Manage your shipments and tracking information
            </p>
          </Link>
          
          <Link to="/integrations" className="p-4 border rounded-lg hover:bg-muted transition-colors">
            <h3 className="font-medium mb-1">Integrations</h3>
            <p className="text-sm text-muted-foreground">
              Connect with external services and platforms
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionSuccessPage;