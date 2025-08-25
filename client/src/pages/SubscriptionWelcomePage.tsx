import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  CheckCircle, 
  Star, 
  ArrowRight, 
  Package,
  Truck,
  BarChart,
  FileText,
  Globe,
  Zap,
  Users,
  Shield
} from 'lucide-react';

const welcomeFeatures = [
  {
    icon: Package,
    title: 'Unlimited Shipment Tracking',
    description: 'Track all your shipments in real-time across multiple carriers'
  },
  {
    icon: Truck,
    title: 'AI-Powered Route Optimization',
    description: 'Smart routing algorithms to reduce costs and delivery times'
  },
  {
    icon: FileText,
    title: 'Document Generation',
    description: 'Automated bills of lading, invoices, and customs forms'
  },
  {
    icon: BarChart,
    title: 'Advanced Analytics',
    description: 'Detailed reports and insights for better decision making'
  },
  {
    icon: Globe,
    title: 'Global Coverage',
    description: 'Manage shipments worldwide with multi-currency support'
  },
  {
    icon: Shield,
    title: 'Priority Support',
    description: '24/7 dedicated support for all your logistics needs'
  }
];

export default function SubscriptionWelcomePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showConfetti, setShowConfetti] = useState(true);

  // Fetch updated subscription status
  const { data: subscriptionStatus, isLoading } = useQuery({
    queryKey: ['/api/user/trial-status'],
    refetchInterval: 5000, // Check every 5 seconds for updates
    refetchOnMount: true,
  });

  useEffect(() => {
    // Invalidate relevant queries to refresh data
    queryClient.invalidateQueries({ queryKey: ['/api/user/trial-status'] });
    queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
    
    // Show success toast
    toast({
      title: "🎉 Welcome to FreightMind Core!",
      description: "Your subscription is now active. All features are unlocked!",
      duration: 5000,
    });

    // Hide confetti after animation
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, [queryClient, toast]);

  const handleGetStarted = () => {
    setLocation('/dashboard');
  };

  const handleManageBilling = () => {
    setLocation('/billing');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Confetti effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <div className="absolute inset-0 animate-pulse">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random() * 2}s`
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Success Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 animate-ping bg-green-400 rounded-full opacity-75"></div>
              <div className="relative p-4 bg-green-500 rounded-full">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            🎉 Welcome to FreightMind Core!
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-6">
            Your subscription is now active and all premium features are unlocked. 
            Let's get you started with your logistics management journey.
          </p>

          {/* Subscription Status */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <Badge variant="default" className="bg-green-100 text-green-800 px-4 py-2 text-base">
              <Star className="w-4 h-4 mr-2" />
              FreightMind Core Active
            </Badge>
            {subscriptionStatus?.subscriptionStatus === 'active' && (
              <Badge variant="outline" className="px-4 py-2">
                Paid Subscription
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="max-w-4xl mx-auto mb-8">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">What would you like to do first?</CardTitle>
            <CardDescription>
              Choose your next step to get the most out of FreightMind
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button 
                onClick={handleGetStarted}
                className="h-16 text-lg flex items-center justify-center gap-3"
                size="lg"
              >
                <Package className="w-6 h-6" />
                Start Managing Shipments
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button 
                onClick={handleManageBilling}
                variant="outline"
                className="h-16 text-lg flex items-center justify-center gap-3"
                size="lg"
              >
                <FileText className="w-6 h-6" />
                View Billing & Invoices
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Features Overview */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Your Premium Features Are Now Active
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Explore everything you can do with FreightMind Core
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {welcomeFeatures.map((feature, index) => (
              <Card key={index} className="border-2 border-transparent hover:border-blue-200 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <feature.icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Next Steps */}
        <Card className="max-w-4xl mx-auto mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold flex items-center justify-center gap-3">
              <Zap className="w-7 h-7 text-yellow-500" />
              Ready to Get Started?
            </CardTitle>
            <CardDescription className="text-base">
              Your FreightMind Core subscription includes everything you need for professional logistics management
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold">Unlimited Users</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Add your team members</p>
              </div>
              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                <Package className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold">Unlimited Shipments</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">No limits on tracking</p>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Truck, FileText, BarChart, Zap, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
      description: "Track performance with detailed insights and reporting"
    },
    {
      icon: <Zap className="h-5 w-5 text-yellow-600" />,
      title: "Real-time Tracking",
      description: "Monitor shipments and fleet vehicles in real-time"
    }
  ];

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="text-center space-y-6">
        {/* Success Header */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              🎉 Welcome to FreightMind!
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
              Your subscription is now active and ready to use
            </p>
          </div>
          
          {subscriptionStatus && (
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              {subscriptionStatus.planName || 'Pro Plan'} - Active
            </Badge>
          )}
        </div>

        {/* Features Overview */}
        <Card className="text-left">
          <CardHeader>
            <CardTitle className="text-center">Your Activated Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-shrink-0 mt-1">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{feature.title}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button 
                onClick={() => setLocation('/shipments')}
                className="flex items-center gap-2"
              >
                <Truck className="h-4 w-4" />
                Create Your First Shipment
                <ArrowRight className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => setLocation('/dashboard')}
                className="flex items-center gap-2"
              >
                <BarChart className="h-4 w-4" />
                View Dashboard
              </Button>
            </div>
            
            <div className="text-center pt-4 border-t">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Need help getting started? Contact our support team at{' '}
                <a href="mailto:support@freightmind.com" className="text-blue-600 hover:underline">
                  support@freightmind.com
                </a>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/ai-recommendations')}
          >
            Try AI Recommendations
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/documents')}
          >
            Generate Documents
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/fleet')}
          >
            Manage Fleet
          </Button>
        </div>
      </div>
    </div>
  );
}
