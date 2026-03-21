import { useAuth } from '../hooks/useAuth';
import { hasFeature, getRequiredPlan, PLAN_DISPLAY, type PlanFeaturesMap } from '../lib/pricing';
import { Link } from 'wouter';
import { Lock } from 'lucide-react';

interface FeatureGateProps {
  feature: keyof PlanFeaturesMap;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function FeatureGate({ feature, children, fallback }: FeatureGateProps) {
  const { user } = useAuth();
  const plan = (user as any)?.subscriptionPlan || 'starter';

  if (hasFeature(plan, feature)) {
    return <>{children}</>;
  }

  const requiredPlan = getRequiredPlan(feature);
  const featureLabel = (feature as string)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  if (fallback) return <>{fallback}</>;

  return (
    <div className="relative rounded-lg overflow-hidden">
      <div className="opacity-30 pointer-events-none select-none blur-sm">
        {children}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 rounded-lg p-4">
        <Lock className="w-8 h-8 text-teal-400 mb-2" />
        <p className="text-white text-sm font-semibold mb-1 text-center">{featureLabel}</p>
        <p className="text-gray-400 text-xs mb-4 text-center">
          Available on <span className="text-teal-300 font-medium">{PLAN_DISPLAY[requiredPlan]}</span> and above
        </p>
        <Link href="/subscription">
          <button className="px-4 py-1.5 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 transition-colors">
            Upgrade Plan
          </button>
        </Link>
      </div>
    </div>
  );
}
