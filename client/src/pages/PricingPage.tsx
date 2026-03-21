import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Check, X, Star, Truck, Zap, BarChart3, Globe, Building2,
  Shield, Headphones, ChevronDown, ChevronUp
} from "lucide-react";
import ContactSalesModal from "@/components/ContactSalesModal";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    badge: "For Independent Drivers",
    monthlyPrice: 49,
    accent: "slate",
    popular: false,
    gold: false,
    cta: "Start Free Trial",
    ctaHref: "/signup?plan=starter",
    features: [
      { label: "Unlimited trucks & drivers", included: true },
      { label: "Unlimited shipments", included: true },
      { label: "Basic route optimization", included: true },
      { label: "Export documents", included: true },
      { label: "Standard dashboard", included: true },
      { label: "3D Elevation analysis", included: false },
      { label: "Live weather & traffic", included: false },
      { label: "AI predictive engine", included: false },
      { label: "Advanced analytics", included: false },
      { label: "API access", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most Popular",
    monthlyPrice: 99,
    accent: "teal",
    popular: true,
    gold: false,
    cta: "Start Free Trial",
    ctaHref: "/signup?plan=pro",
    features: [
      { label: "Everything in Starter", included: true },
      { label: "3D Elevation terrain analysis", included: true },
      { label: "Live weather + smart rerouting", included: true },
      { label: "Real-time traffic avoidance", included: true },
      { label: "Fuel consumption prediction", included: true },
      { label: "CRM up to 500 customers", included: true },
      { label: "Exportable reports", included: true },
      { label: "Priority email support", included: true },
      { label: "AI predictive engine", included: false },
      { label: "API access", included: false },
    ],
  },
  {
    id: "business",
    name: "Business",
    badge: "For Growing Fleets",
    monthlyPrice: 199,
    accent: "orange",
    popular: false,
    gold: false,
    cta: "Start Free Trial",
    ctaHref: "/signup?plan=business",
    features: [
      { label: "Everything in Pro", included: true },
      { label: "AI predictive engine (ETA, alerts, cost forecast)", included: true },
      { label: "Advanced analytics & benchmarking", included: true },
      { label: "Full API access + webhooks", included: true },
      { label: "8 languages supported", included: true },
      { label: "Unlimited CRM customers", included: true },
      { label: "Priority support + SLA", included: true },
      { label: "Integration assistance", included: true },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    badge: "For Large Fleets",
    monthlyPrice: 499,
    accent: "gold",
    popular: false,
    gold: true,
    cta: "Contact Sales",
    ctaHref: null,
    features: [
      { label: "Everything in Business", included: true },
      { label: "White label (your domain + logo)", included: true },
      { label: "Dedicated account manager", included: true },
      { label: "99.9% uptime SLA (contract)", included: true },
      { label: "WhatsApp support < 2h response", included: true },
      { label: "Custom onboarding (2 sessions)", included: true },
      { label: "Team training included", included: true },
      { label: "Data migration assistance", included: true },
      { label: "AWS Marketplace billing available", included: true },
    ],
  },
];

const COMPARISON_FEATURES = [
  { label: "Unlimited trucks & drivers",    starter: true,  pro: true,  business: true,  enterprise: true },
  { label: "Unlimited shipments",           starter: true,  pro: true,  business: true,  enterprise: true },
  { label: "Basic route optimization",      starter: true,  pro: true,  business: true,  enterprise: true },
  { label: "3D Elevation analysis",         starter: false, pro: true,  business: true,  enterprise: true },
  { label: "Live weather & traffic",        starter: false, pro: true,  business: true,  enterprise: true },
  { label: "CRM",                           starter: false, pro: "500 customers", business: "Unlimited", enterprise: "Unlimited" },
  { label: "AI predictive engine",          starter: false, pro: false, business: true,  enterprise: true },
  { label: "Advanced analytics",            starter: false, pro: false, business: true,  enterprise: true },
  { label: "API access",                    starter: false, pro: false, business: true,  enterprise: true },
  { label: "Multilingual (8 languages)",    starter: false, pro: false, business: true,  enterprise: true },
  { label: "White label",                   starter: false, pro: false, business: false, enterprise: true },
  { label: "99.9% uptime SLA",             starter: false, pro: false, business: false, enterprise: true },
  { label: "Dedicated account manager",     starter: false, pro: false, business: false, enterprise: true },
  { label: "WhatsApp support < 2h",         starter: false, pro: false, business: false, enterprise: true },
  { label: "Custom onboarding sessions",    starter: false, pro: false, business: false, enterprise: true },
];

function CardAccent({ accent, popular, gold }: { accent: string; popular: boolean; gold: boolean }) {
  if (popular) return <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0EA5E9] to-[#38bdf8] rounded-t-2xl" />;
  if (gold) return <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F59E0B] to-[#fbbf24] rounded-t-2xl" />;
  if (accent === "orange") return <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F97316] to-[#fb923c] rounded-t-2xl" />;
  return <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-slate-600 to-slate-500 rounded-t-2xl" />;
}

function FeatureRow({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="w-5 h-5 text-[#0EA5E9] mx-auto" />;
  if (value === false) return <X className="w-4 h-4 text-slate-600 mx-auto" />;
  return <span className="text-xs text-[#0EA5E9] font-medium">{value}</span>;
}

export default function PricingPage() {
  const [, setLocation] = useLocation();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [showComparison, setShowComparison] = useState(false);
  const [showSalesModal, setShowSalesModal] = useState(false);

  const { data: user } = useQuery<{ id: number; subscriptionStatus?: string; subscriptionPlan?: string; isSubscribed?: boolean; isTrial?: boolean } | null>({
    queryKey: ['/api/user'],
    retry: false,
  });

  const isLoggedIn = !!user?.id;
  const trialExpired = isLoggedIn && (user?.subscriptionStatus === 'expired' || (!user?.isTrial && !user?.isSubscribed));
  const currentPlan = user?.subscriptionPlan?.toLowerCase();

  function getPlanCta(plan: typeof PLANS[0]): string {
    if (plan.ctaHref === null) return 'Contact Sales';
    if (!isLoggedIn) return 'Start 30-Day Free Trial';
    if (trialExpired) return 'Subscribe Now';
    if (currentPlan === plan.id && user?.isSubscribed) return 'Current Plan';
    if (user?.isSubscribed) return 'Switch Plan';
    return 'Upgrade Now';
  }

  function getPrice(monthly: number) {
    return billing === "annual" ? monthly * 10 : monthly;
  }

  function handleCta(plan: typeof PLANS[0]) {
    if (plan.ctaHref === null) {
      setShowSalesModal(true);
      return;
    }
    if (!isLoggedIn) {
      setLocation(plan.ctaHref);
      return;
    }
    setLocation(`/billing?plan=${plan.id}&period=${billing}`);
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0EA5E9] to-[#0369a1] py-3 text-center">
        <p className="text-sm font-medium text-white">
          All plans include unlimited trucks, drivers & shipments — 30-day free trial, no credit card required
        </p>
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Simple, Transparent{" "}
          <span className="bg-gradient-to-r from-[#0EA5E9] to-[#38bdf8] bg-clip-text text-transparent">
            Pricing
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
          Differentiated by features, not usage limits. Scale your fleet without worrying about overages.
        </p>

        {/* Billing Toggle */}
        <div className="inline-flex items-center gap-4 bg-slate-800 border border-slate-700 rounded-full px-6 py-3">
          <button
            onClick={() => setBilling("monthly")}
            className={`text-sm font-semibold transition-colors ${billing === "monthly" ? "text-white" : "text-slate-400 hover:text-slate-300"}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling(billing === "monthly" ? "annual" : "monthly")}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
              billing === "annual" ? "bg-[#0EA5E9]" : "bg-slate-600"
            }`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${billing === "annual" ? "translate-x-7" : "translate-x-1"}`} />
          </button>
          <button
            onClick={() => setBilling("annual")}
            className={`text-sm font-semibold transition-colors ${billing === "annual" ? "text-white" : "text-slate-400 hover:text-slate-300"}`}
          >
            Annual{" "}
            <span className="text-[#0EA5E9] ml-1">Save 2 months free</span>
          </button>
        </div>

        {billing === "annual" && (
          <p className="text-slate-400 text-sm mt-3">
            Annual billing — equivalent to 2 months free
          </p>
        )}
      </div>

      {/* Plan Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-slate-900 rounded-2xl p-6 flex flex-col border transition-all ${
                plan.popular
                  ? "border-[#0EA5E9] shadow-[0_0_30px_rgba(14,165,233,0.2)]"
                  : plan.gold
                  ? "border-[#F59E0B]/40 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
                  : "border-slate-700 hover:border-slate-600"
              }`}
            >
              <CardAccent accent={plan.accent} popular={plan.popular} gold={plan.gold} />

              {/* Badge */}
              <div className="mb-4 pt-1">
                {plan.popular ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#0EA5E9] text-white text-xs font-bold px-3 py-1 rounded-full">
                    <Star className="w-3 h-3" />
                    Most Popular
                  </span>
                ) : (
                  <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                    plan.gold ? "bg-[#F59E0B]/20 text-[#F59E0B]" :
                    plan.accent === "orange" ? "bg-[#F97316]/20 text-[#F97316]" :
                    "bg-slate-700 text-slate-300"
                  }`}>
                    {plan.badge}
                  </span>
                )}
              </div>

              {/* Name & Price */}
              <h3 className="text-2xl font-bold text-white mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold text-white">${getPrice(plan.monthlyPrice).toLocaleString()}</span>
                <span className="text-slate-400 text-sm">/{billing === "annual" ? "year" : "month"}</span>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f.label} className="flex items-start gap-2.5">
                    {f.included ? (
                      <Check className="w-4 h-4 text-[#0EA5E9] mt-0.5 flex-shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" />
                    )}
                    <span className={`text-sm ${f.included ? "text-slate-300" : "text-slate-500"}`}>
                      {f.label}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                onClick={() => handleCta(plan)}
                disabled={currentPlan === plan.id && user?.isSubscribed}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                  plan.popular
                    ? "bg-gradient-to-r from-[#0EA5E9] to-[#0284c7] text-white hover:from-[#0284c7] hover:to-[#0369a1] shadow-lg"
                    : plan.gold
                    ? "bg-gradient-to-r from-[#F59E0B] to-[#d97706] text-white hover:from-[#d97706] hover:to-[#b45309] shadow-lg"
                    : plan.accent === "orange"
                    ? "bg-gradient-to-r from-[#F97316] to-[#ea580c] text-white hover:from-[#ea580c] hover:to-[#c2410c]"
                    : "bg-slate-700 text-white hover:bg-slate-600"
                }`}
              >
                {getPlanCta(plan)}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Comparison */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <button
          onClick={() => setShowComparison(!showComparison)}
          className="flex items-center gap-2 mx-auto text-[#0EA5E9] font-semibold text-sm hover:text-[#38bdf8] transition-colors"
        >
          {showComparison ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showComparison ? "Hide" : "View full"} feature comparison
        </button>

        {showComparison && (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 pr-4 text-slate-400 font-medium w-1/2">Feature</th>
                  {["Starter", "Pro", "Business", "Enterprise"].map((p) => (
                    <th key={p} className="text-center py-3 px-2 text-white font-semibold">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_FEATURES.map((row, i) => (
                  <tr key={row.label} className={`border-b border-slate-800 ${i % 2 === 0 ? "" : "bg-slate-900/40"}`}>
                    <td className="py-3 pr-4 text-slate-300">{row.label}</td>
                    <td className="py-3 px-2 text-center"><FeatureRow value={row.starter} /></td>
                    <td className="py-3 px-2 text-center"><FeatureRow value={row.pro} /></td>
                    <td className="py-3 px-2 text-center"><FeatureRow value={row.business} /></td>
                    <td className="py-3 px-2 text-center"><FeatureRow value={row.enterprise} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="text-2xl font-bold text-white text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            {
              q: "Can I change plans anytime?",
              a: "Yes, upgrade or downgrade at any time. Changes take effect immediately.",
            },
            {
              q: "What happens after the free trial?",
              a: "You'll be asked to choose a plan. No charge during trial — no credit card required to start.",
            },
            {
              q: "Is there a setup fee?",
              a: "No setup fee on any plan. You only pay the monthly or annual subscription.",
            },
          ].map((faq) => (
            <div key={faq.q} className="bg-slate-900 border border-slate-700 rounded-xl p-6">
              <h3 className="font-semibold text-white mb-2">{faq.q}</h3>
              <p className="text-slate-400 text-sm">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      <ContactSalesModal isOpen={showSalesModal} onClose={() => setShowSalesModal(false)} />
    </div>
  );
}
