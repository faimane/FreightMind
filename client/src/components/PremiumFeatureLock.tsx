import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Crown, Sparkles, FileText } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface PremiumFeatureLockProps {
  feature: 'ai_recommendations' | 'document_generation';
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PremiumFeatureLock({ feature, title, description, children }: PremiumFeatureLockProps) {
  const handleUpgrade = async () => {
    try {
      const response = await apiRequest('POST', '/api/subscription/create-checkout', {
        successUrl: `${window.location.origin}/dashboard?upgraded=true`,
        cancelUrl: `${window.location.origin}/dashboard?upgrade=cancelled`,
      });

      const data = await response.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
    }
  };

  const getFeatureIcon = () => {
    switch (feature) {
      case 'ai_recommendations':
        return <Sparkles className="w-12 h-12 text-blue-500" />;
      case 'document_generation':
        return <FileText className="w-12 h-12 text-purple-500" />;
      default:
        return <Crown className="w-12 h-12 text-yellow-500" />;
    }
  };

  const getFeatureDetails = () => {
    switch (feature) {
      case 'ai_recommendations':
        return {
          benefits: [
            'AI-powered route optimization',
            'Intelligent shipping recommendations',
            'Cost-saving suggestions',
            'Real-time traffic analysis',
            'Weather-aware routing'
          ],
          color: 'blue'
        };
      case 'document_generation':
        return {
          benefits: [
            'Automated bill of lading generation',
            'Professional invoices and receipts',
            'Shipping labels and documentation',
            'CMR and customs forms',
            'Multi-language document support'
          ],
          color: 'purple'
        };
      default:
        return {
          benefits: ['Premium features'],
          color: 'yellow'
        };
    }
  };

  const featureDetails = getFeatureDetails();

  return (
    <Card className="relative overflow-hidden">
      {/* Blur overlay for locked content */}
      {children && (
        <div className="relative">
          <div className="filter blur-sm pointer-events-none">
            {children}
          </div>
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm" />
        </div>
      )}

      {/* Lock overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/95 to-gray-50/95 backdrop-blur-sm">
        <div className="text-center p-8 max-w-md">
          <div className="flex justify-center mb-4">
            <div className="relative">
              {getFeatureIcon()}
              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-lg">
                <Lock className="w-4 h-4 text-gray-500" />
              </div>
            </div>
          </div>

          <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600 mb-4">{description}</p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-2">Unlock with FreightMind Pro:</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {featureDetails.benefits.map((benefit, index) => (
                <li key={index} className="flex items-center">
                  <Crown className="w-3 h-3 text-yellow-500 mr-2 flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleUpgrade}
              className="w-full inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-6 py-3 font-medium shadow-md text-[#f0fdf4]"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade to Pro - $29/month
            </Button>
            
            <div className="text-xs text-gray-500">
              7-day free trial • Cancel anytime • No setup fees
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}