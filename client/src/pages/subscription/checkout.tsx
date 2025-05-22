import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSubscriptionPlans, useCurrentSubscription, useStripePayment, usePayPalPayment } from "@/hooks/use-subscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CreditCard, ChevronsUp, DollarSign, Landmark } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import StripePaymentForm from "@/components/subscription/StripePaymentForm";
import PayPalButton from "@/components/subscription/PayPalButton";
import PlaidLinkButton from "@/components/subscription/PlaidLinkButton";

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

const SubscriptionCheckoutPage = () => {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  
  // Get URL parameters
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  const planIdParam = searchParams.get('planId');
  // Default to plan ID 1 if no plan ID is provided
  const planId = planIdParam ? parseInt(planIdParam) : 1;
  const cycle = searchParams.get('cycle') || 'monthly';
  
  // State
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'stripe' | 'paypal' | 'bank'>('stripe');
  const [clientSecret, setClientSecret] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Add-ons state
  const [additionalVehicles, setAdditionalVehicles] = useState(0);
  const [additionalWarehouses, setAdditionalWarehouses] = useState(0); 
  const [additionalShipments, setAdditionalShipments] = useState(0);
  
  // Hooks
  const { plans, addons, isLoading: plansLoading } = useSubscriptionPlans();
  const { subscription, isLoading: subscriptionLoading } = useCurrentSubscription();
  const { createPaymentIntent, isCreatingPaymentIntent: isStripePending } = useStripePayment();
  const { createOrder, isLoadingClientToken: isPayPalPending, isPayPalEnabled } = usePayPalPayment();
  
  // Find the selected plan
  const selectedPlan = plans?.find(p => p.id === planId);
  
  // Find available add-ons by type
  const vehicleAddons = addons?.filter(a => a.type === 'vehicle') || [];
  const warehouseAddons = addons?.filter(a => a.type === 'warehouse') || [];
  const shipmentAddons = addons?.filter(a => a.type === 'shipment') || [];
  
  // Calculate add-on prices
  const singleVehiclePrice = vehicleAddons.find(a => a.name.includes('supplémentaire'))?.unitPrice || 9.99;
  const warehousePrice = warehouseAddons.find(a => a.name.includes('supplémentaire'))?.unitPrice || 19.99;
  const shipmentPackPrice = shipmentAddons.find(a => a.name.includes('50'))?.unitPrice || 24.99;
  
  // Calculate total add-on cost
  const vehiclesCost = additionalVehicles * singleVehiclePrice;
  const warehousesCost = additionalWarehouses * warehousePrice;
  const shipmentsCost = Math.ceil(additionalShipments / 50) * shipmentPackPrice;
  const addonsCost = vehiclesCost + warehousesCost + shipmentsCost;
  
  // Calculate base price
  const basePrice = cycle === 'yearly' 
    ? (selectedPlan?.yearlyPrice || (selectedPlan?.monthlyPrice ? selectedPlan.monthlyPrice * 10 : 0)) 
    : (selectedPlan?.monthlyPrice || 0);
    
  // Total price
  const price = basePrice + addonsCost;
  
  useEffect(() => {
    // Only check after plans have loaded
    if (plansLoading) return;
    
    // If plans loaded but selected plan not found, redirect to plans page
    if (plans && plans.length > 0 && !selectedPlan) {
      console.log("Plan selection issue - planId:", planId, "plans:", plans);
      // Find the first available plan
      const defaultPlan = plans[0];
      if (defaultPlan) {
        // Automatically use the first available plan
        const newParams = new URLSearchParams(searchParams);
        newParams.set('planId', defaultPlan.id.toString());
        navigate(`/subscription/checkout?${newParams.toString()}`);
        return;
      }
      
      toast({
        title: "Plan selection issue",
        description: "Please select a subscription plan from our available options.",
        variant: "destructive",
      });
      navigate("/subscription/plans");
      return;
    }
    
    // If user already has a subscription, confirm they want to change
    if (subscription && subscription.planId !== planId && !searchParams.get('confirmed')) {
      const confirmed = window.confirm(
        `You already have an active ${subscription.plan?.name} subscription. Do you want to change to the ${selectedPlan.name} plan?`
      );
      
      if (!confirmed) {
        navigate("/subscription/plans");
        return;
      } else {
        // Add confirmed parameter to URL to prevent future confirmations
        searchParams.set('confirmed', 'true');
        navigate(`/subscription/checkout?${searchParams.toString()}`);
      }
    }
    
    // If using Stripe, initialize payment intent
    if (selectedPaymentMethod === 'stripe' && selectedPlan && price) {
      createPaymentIntent({
        planId: selectedPlan.id,
        billingCycle: cycle as 'monthly' | 'yearly',
        amount: price,
        additionalVehicles,
        additionalWarehouses,
        additionalShipments
      }).then(data => {
        if (data?.clientSecret) {
          setClientSecret(data.clientSecret);
        }
      }).catch(error => {
        toast({
          title: "Payment initialization failed",
          description: error.message || "Could not initialize payment. Please try again.",
          variant: "destructive",
        });
      });
    }
  }, [planId, selectedPlan, selectedPaymentMethod, cycle, price]);
  
  const isLoading = plansLoading || subscriptionLoading || isStripePending || isPayPalPending;
  
  if (isLoading && !selectedPlan) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!selectedPlan) {
    return (
      <div className="container py-10 max-w-4xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-4">Plan Not Found</h1>
        <p className="mb-6">The subscription plan you selected was not found.</p>
        <Button onClick={() => navigate("/subscription/plans")}>
          Return to Plans
        </Button>
      </div>
    );
  }
  
  return (
    <div className="container py-10 max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column - Customize Plan */}
        <div className="md:col-span-1">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Personnaliser votre abonnement</CardTitle>
              <CardDescription>Ajoutez des ressources supplémentaires selon vos besoins</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-2">Véhicules (déjà inclus: {selectedPlan.maxDrivers || 0})</h4>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      disabled={additionalVehicles <= 0}
                      onClick={() => setAdditionalVehicles(Math.max(0, additionalVehicles - 1))}
                    >
                      <span>-</span>
                    </Button>
                    <span className="w-10 text-center">{additionalVehicles}</span>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setAdditionalVehicles(additionalVehicles + 1)}
                    >
                      <span>+</span>
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      ${singleVehiclePrice.toFixed(2)} / véhicule
                    </span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Entrepôts (déjà inclus: {selectedPlan.maxWarehouses || 0})</h4>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      disabled={additionalWarehouses <= 0}
                      onClick={() => setAdditionalWarehouses(Math.max(0, additionalWarehouses - 1))}
                    >
                      <span>-</span>
                    </Button>
                    <span className="w-10 text-center">{additionalWarehouses}</span>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setAdditionalWarehouses(additionalWarehouses + 1)}
                    >
                      <span>+</span>
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      ${warehousePrice.toFixed(2)} / entrepôt
                    </span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Expéditions (déjà incluses: {selectedPlan.maxShipmentsPerMonth || 0} / mois)</h4>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      disabled={additionalShipments <= 0}
                      onClick={() => setAdditionalShipments(Math.max(0, additionalShipments - 50))}
                    >
                      <span>-</span>
                    </Button>
                    <span className="w-10 text-center">{additionalShipments}</span>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setAdditionalShipments(additionalShipments + 50)}
                    >
                      <span>+</span>
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      ${shipmentPackPrice.toFixed(2)} / 50 expéditions
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        
          <Card>
            <CardHeader>
              <CardTitle>Résumé de la commande</CardTitle>
              <CardDescription>Détails de l'abonnement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="font-medium">{selectedPlan.name} Plan</span>
                  <span>${basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Billing Cycle</span>
                  <span>{cycle === 'yearly' ? 'Annual' : 'Monthly'}</span>
                </div>
                
                {additionalVehicles > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>{additionalVehicles} véhicule{additionalVehicles > 1 ? 's' : ''} supplémentaire{additionalVehicles > 1 ? 's' : ''}</span>
                    <span>${vehiclesCost.toFixed(2)}</span>
                  </div>
                )}
                
                {additionalWarehouses > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>{additionalWarehouses} entrepôt{additionalWarehouses > 1 ? 's' : ''} supplémentaire{additionalWarehouses > 1 ? 's' : ''}</span>
                    <span>${warehousesCost.toFixed(2)}</span>
                  </div>
                )}
                
                {additionalShipments > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>{additionalShipments} expédition{additionalShipments > 1 ? 's' : ''} supplémentaire{additionalShipments > 1 ? 's' : ''}</span>
                    <span>${shipmentsCost.toFixed(2)}</span>
                  </div>
                )}
                
                {cycle === 'yearly' && selectedPlan.yearlyPrice && selectedPlan.monthlyPrice && (
                  <div className="bg-muted p-2 rounded text-sm mt-4">
                    <div className="flex items-center text-green-600 mb-1">
                      <ChevronsUp className="h-4 w-4 mr-1" />
                      <span className="font-medium">Économies annuelles</span>
                    </div>
                    <p>
                      Économisez ${selectedPlan.monthlyPrice * 12 - selectedPlan.yearlyPrice} 
                      par an par rapport à la facturation mensuelle
                    </p>
                  </div>
                )}
                
                <Separator className="my-2" />
                
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>${price.toFixed(2)} / {cycle === 'yearly' ? 'an' : 'mois'}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col items-start space-y-2 text-sm text-muted-foreground">
              <p>
                Your subscription will renew automatically until cancelled.
              </p>
              <p>
                You can manage your subscription anytime from your account settings.
              </p>
            </CardFooter>
          </Card>
        </div>
        
        {/* Right column - Payment */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
              <CardDescription>Complete your subscription purchase</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                value={selectedPaymentMethod}
                onValueChange={(value) => setSelectedPaymentMethod(value as 'stripe' | 'paypal' | 'bank')}
                className="mb-6 space-y-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="stripe" id="stripe" />
                  <Label htmlFor="stripe" className="flex items-center">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Credit / Debit Card
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value="paypal" 
                    id="paypal" 
                    disabled={!isPayPalEnabled}
                  />
                  <Label 
                    htmlFor="paypal" 
                    className={`flex items-center ${!isPayPalEnabled ? 'text-muted-foreground cursor-not-allowed' : ''}`}
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    PayPal {!isPayPalEnabled && "(Currently Unavailable)"}
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank" id="bank" />
                  <Label htmlFor="bank" className="flex items-center">
                    <Landmark className="mr-2 h-4 w-4" />
                    Bank Account (ACH)
                  </Label>
                </div>
              </RadioGroup>
              
              <div className="mt-4">
                {selectedPaymentMethod === 'stripe' && clientSecret && (
                  <Elements 
                    stripe={stripePromise} 
                    options={{ clientSecret, appearance: { theme: 'stripe' } }}
                  >
                    <StripePaymentForm 
                      planId={planId} 
                      billingCycle={cycle as 'monthly' | 'yearly'}
                      additionalVehicles={additionalVehicles}
                      additionalWarehouses={additionalWarehouses}
                      additionalShipments={additionalShipments}
                    />
                  </Elements>
                )}
                
                {selectedPaymentMethod === 'stripe' && !clientSecret && (
                  <div className="flex items-center justify-center p-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                    <span>Loading payment form...</span>
                  </div>
                )}
                
                {selectedPaymentMethod === 'paypal' && (
                  <div className="mt-8">
                    <PayPalButton 
                      amount={price?.toString() || "0"} 
                      currency="USD" 
                      intent={`CAPTURE`}
                      onApprove={(data: any) => {
                        // This will be handled by the PayPal component
                        console.log("PayPal payment approved", data);
                        // Redirect to success page after approval
                        navigate("/subscription/success");
                      }}
                    />
                    <p className="text-sm text-muted-foreground mt-4 text-center">
                      You'll be redirected to PayPal to complete your purchase securely.
                    </p>
                  </div>
                )}
                
                {selectedPaymentMethod === 'bank' && (
                  <div className="mt-8">
                    <PlaidLinkButton 
                      planId={planId}
                      billingCycle={cycle as 'monthly' | 'yearly'}
                      onSuccess={(accountInfo) => {
                        console.log("Bank account connected successfully", accountInfo);
                        toast({
                          title: "Bank Account Connected",
                          description: "Your subscription has been set up with your bank account.",
                        });
                        navigate("/subscription/success");
                      }}
                      onError={(error) => {
                        console.error("Bank connection error", error);
                        toast({
                          title: "Connection Error",
                          description: "There was an issue connecting your bank account. Please try again.",
                          variant: "destructive",
                        });
                      }}
                    />
                    <p className="text-sm text-muted-foreground mt-4 text-center">
                      Connect your bank account for direct payments. Your information is secured with bank-level encryption.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="block text-sm text-muted-foreground border-t pt-4">
              <p className="mb-2">
                By subscribing, you agree to our Terms of Service and Privacy Policy.
              </p>
              <p>
                Have questions? <a href="mailto:support@freightmind.co" className="text-primary underline">Contact our support team</a>.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCheckoutPage;