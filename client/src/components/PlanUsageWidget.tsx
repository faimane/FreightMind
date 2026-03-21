import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Check, Lock, ArrowUpRight, Zap, Cloud, BarChart3,
  Globe, Tag, Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PLAN_COLORS: Record<string, string> = {
  starter:    "bg-slate-500",
  pro:        "bg-[#0EA5E9]",
  business:   "bg-[#F97316]",
  enterprise: "bg-[#F59E0B]",
};

const PLAN_PRICES: Record<string, number> = {
  starter: 49,
  pro: 99,
  business: 199,
  enterprise: 499,
};

const FEATURE_ROWS = [
  { key: "elevation_3d",      label: "3D Elevation",     icon: BarChart3, plans: ["pro", "business", "enterprise"] },
  { key: "weather_live",      label: "Live Weather",     icon: Cloud,     plans: ["pro", "business", "enterprise"] },
  { key: "ai_predictive",     label: "AI Predictive",    icon: Zap,       plans: ["business", "enterprise"] },
  { key: "api_access",        label: "API Access",       icon: Shield,    plans: ["business", "enterprise"] },
  { key: "white_label",       label: "White Label",      icon: Tag,       plans: ["enterprise"] },
];

export default function PlanUsageWidget() {
  const { data: subscription, isLoading } = useQuery({
    queryKey: ["/api/subscription/status"],
    queryFn: async () => {
      const r = await fetch("/api/subscription/status", { credentials: "include" });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    staleTime: 60_000,
  });

  const planId: string = subscription?.plan?.toLowerCase() ?? subscription?.subscriptionPlan?.toLowerCase() ?? "starter";
  const planName = planId.charAt(0).toUpperCase() + planId.slice(1);
  const price = PLAN_PRICES[planId] ?? 49;
  const isEnterprise = planId === "enterprise";

  const badgeColor = PLAN_COLORS[planId] ?? PLAN_COLORS.starter;

  function hasFeature(plans: string[]) {
    return plans.includes(planId);
  }

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-3" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium mb-1">
            Current Plan
          </p>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{planName}</h3>
            <Badge className={`${badgeColor} text-white text-xs`}>{planName}</Badge>
          </div>
          {isEnterprise ? (
            <p className="text-xs text-[#F59E0B] mt-0.5 font-medium">Enterprise Active</p>
          ) : (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              ${price}/month
            </p>
          )}
        </div>
        {isEnterprise && (
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">Your account manager</p>
            <a
              href="mailto:support@freightmind.co"
              className="text-xs text-[#0EA5E9] hover:underline"
            >
              support@freightmind.co
            </a>
          </div>
        )}
      </div>

      {/* Feature access indicators */}
      <div className="space-y-2 mb-4">
        {FEATURE_ROWS.map(({ key, label, icon: Icon, plans }) => {
          const active = hasFeature(plans);
          return (
            <div key={key} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${active ? "text-[#0EA5E9]" : "text-gray-400 dark:text-gray-600"}`} />
                <span className={`text-sm ${active ? "text-gray-700 dark:text-gray-200" : "text-gray-400 dark:text-gray-500"}`}>
                  {label}
                </span>
              </div>
              {active ? (
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-gray-400 dark:text-gray-600">
                  <Lock className="w-3.5 h-3.5" />
                  Locked
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Upgrade CTA */}
      {!isEnterprise && (
        <Link href="/subscription">
          <Button
            variant="outline"
            size="sm"
            className="w-full border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white transition-colors text-xs"
          >
            <ArrowUpRight className="w-3.5 h-3.5 mr-1.5" />
            Upgrade Plan
          </Button>
        </Link>
      )}
    </div>
  );
}
