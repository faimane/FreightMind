import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Truck, FileText, BarChart, Zap, ArrowRight, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const features = [
  {
    icon: <Truck className="h-5 w-5 text-blue-600" />,
    title: "AI Route Optimization",
    description: "Get intelligent route suggestions powered by machine learning"
  },
  {
    icon: <FileText className="h-5 w-5 text-green-600" />,
    title: "Document Generation",
    description: "Auto-generate bills of lading, invoices, and shipping documents"
  },
  {
    icon: <BarChart className="h-5 w-5 text-purple-600" />,
    title: "Advanced Analytics",
    description: "Deep insights into your logistics performance and costs"
  },
  {
    icon: <Zap className="h-5 w-5 text-yellow-600" />,
    title: "Real-time Tracking",
    description: "Live GPS tracking and delivery status updates"
  }
];

export default function SubscriptionWelcomePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Refresh user subscription status
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['/api/user/trial-status'] });
    queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
  }, [queryClient]);

  const { data: subscriptionStatus } = useQuery({
    queryKey: ['/api/subscription/status'],
    retry: 3,
    retryDelay: 1000,
  });

  const handleGetStarted = () => {
    toast({
      title: "🚀 Welcome to FreightMind!",
      description: "Redirecting to your dashboard...",
    });
    
    setTimeout(() => {
      setLocation('/dashboard');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto shadow-xl border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader className="text-center space-y-6 pb-8">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                🎉 Welcome to FreightMind!
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                Your subscription is now active. Let's get started with professional logistics management.
              </p>
            </div>

            {subscriptionStatus && (
              <div className="flex justify-center">
                <Badge variant="outline" className="px-4 py-2 text-sm bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700">
                  {subscriptionStatus.plan ? `${subscriptionStatus.plan} Plan Active` : 'Subscription Active'}
                </Badge>
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex-shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center space-y-6 pt-8 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Ready to revolutionize your logistics?
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                  <Truck className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Fleet Management</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Track and optimize your fleet</p>
                </div>
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                  <BarChart className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Smart Analytics</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Data-driven insights</p>
                </div>
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                  <Shield className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Priority Support</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">24/7 expert assistance</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={handleGetStarted}
                  size="lg"
                  className="px-8"
                >
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  onClick={() => setLocation('/help')}
                  variant="outline"
                  size="lg"
                  className="px-8"
                >
                  View Documentation
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}