import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PayPalButton from '@/components/PayPalButton';
import { CheckCircle, AlertCircle, CreditCard, DollarSign } from 'lucide-react';

export function PayPalTest() {
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [lastPayment, setLastPayment] = useState<string | null>(null);

  // Environment variables check
  const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;
  const PAYPAL_PLAN_ID = import.meta.env.VITE_PAYPAL_PLAN_ID;
  const PAYPAL_CURRENCY = import.meta.env.VITE_PAYPAL_CURRENCY;

  const envStatus = {
    clientId: !!PAYPAL_CLIENT_ID,
    planId: !!PAYPAL_PLAN_ID,
    currency: !!PAYPAL_CURRENCY
  };

  const handlePaymentSuccess = () => {
    setPaymentStatus('success');
    setLastPayment(new Date().toLocaleString());
  };

  const handlePaymentError = () => {
    setPaymentStatus('error');
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          PayPal Payment Test
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Test PayPal integration to verify payment processing works correctly
        </p>
      </div>

      {/* Environment Variables Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            PayPal Configuration Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              {envStatus.clientId ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Client ID: {envStatus.clientId ? 'Configured' : 'Missing'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {envStatus.planId ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Plan ID: {envStatus.planId ? 'Configured' : 'Missing'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {envStatus.currency ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm">
                Currency: {envStatus.currency ? PAYPAL_CURRENCY : 'Missing'}
              </span>
            </div>
          </div>
          
          {PAYPAL_CLIENT_ID && (
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
              <p className="text-sm text-green-700 dark:text-green-300">
                PayPal Client ID: {PAYPAL_CLIENT_ID.substring(0, 20)}...
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Test */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Test Payment Buttons */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Test Payment
            </CardTitle>
            <Badge variant="default" className="w-fit">
              {paymentStatus === 'success' ? 'Payment Successful' : 
               paymentStatus === 'error' ? 'Payment Failed' : 
               'Ready to Test'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {envStatus.clientId && envStatus.planId ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Test PayPal payment with a $25 test amount (Core Plan Monthly)
                </p>
                
                <PayPalButton
                  amount="25"
                  currency={PAYPAL_CURRENCY || "USD"}
                  intent="CAPTURE"
                  onSuccess={handlePaymentSuccess}
                />
                
                <div className="mt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setPaymentStatus('pending');
                      setLastPayment(null);
                    }}
                    className="w-full"
                  >
                    Reset Test
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-md">
                <p className="text-sm text-red-700 dark:text-red-300">
                  PayPal configuration incomplete. Please check environment variables.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Status */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {paymentStatus === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : paymentStatus === 'error' ? (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                ) : (
                  <div className="h-5 w-5 border-2 border-gray-300 rounded-full" />
                )}
                <span className="text-sm">
                  Status: {paymentStatus === 'success' ? 'Payment Successful' : 
                          paymentStatus === 'error' ? 'Payment Failed' : 
                          'Awaiting Payment'}
                </span>
              </div>
              
              {lastPayment && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Last successful payment: {lastPayment}
                  </p>
                </div>
              )}
              
              {paymentStatus === 'error' && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-md">
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Payment failed. Please check console for error details.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>• This page tests PayPal payment integration with a $25 test amount</p>
            <p>• For testing, you can use PayPal's sandbox accounts or real PayPal accounts</p>
            <p>• Check that all environment variables are properly configured above</p>
            <p>• Click the PayPal button to initiate a test payment</p>
            <p>• Monitor the browser console for any PayPal SDK errors</p>
            <p>• Verify that the payment status updates correctly after completion</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}