import { useState, type ReactNode, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Cloud, Navigation, AlertTriangle, DollarSign, Package, Truck,
  Zap, Shield, CheckCircle, Clock, TrendingUp, BarChart3, Loader2,
  ChevronDown, ChevronUp, Copy, FileText
} from 'lucide-react';

interface ShippingRecommendation {
  recommendedShipmentType: string;
  estimatedCost: {
    min: number;
    max: number;
    currency?: string;
    breakdown?: { baseCost: number; fuelSurcharge: number; weatherRiskPremium: number; totalEstimate: number };
  };
  estimatedDeliveryDays: {
    min: number;
    max: number;
    optimistic?: number;
    pessimistic?: number;
    confidence?: 'high' | 'medium' | 'low';
  };
  weatherAnalysis?: {
    originConditions: string;
    destinationConditions: string;
    routeRiskLevel: 'low' | 'medium' | 'high' | 'critical';
    weatherImpactOnDelivery: string;
    specificAlerts: string[];
    recommendations: string[];
  };
  trafficAnalysis?: {
    currentCongestionLevel: 'low' | 'medium' | 'high';
    estimatedDelayMinutes: number;
    delayImpactDescription: string;
    alternativeRoutes: Array<{ routeName: string; advantage: string; estimatedTimeSaving: string }>;
    bestDepartureWindow: string;
    recommendations: string[];
  };
  routeOptimizations: Array<{ priority: string; action: string; reason: string; estimatedImpact: string }>;
  riskAssessment?: {
    overallRiskScore: number;
    risks: Array<{ category: string; severity: string; description: string; mitigation: string; probability: number }>;
  };
  packagingRecommendations: Array<{ requirement: string; reason: string; urgency: string }>;
  costOptimization: Array<{ strategy: string; estimatedSaving: string; tradeoff: string }>;
  carrierRecommendations?: Array<{ type: string; reason: string; reliability: string }>;
  historicalInsights?: string;
  executiveSummary?: string;
  confidenceScore: number;
  generatedAt?: string;
}

const TEAL = '#00C9B1';
const NAVY = '#0B1629';
const ORANGE = '#FF6B35';

function RiskBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    low: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-orange-500/20 text-orange-400',
    critical: 'bg-red-500/20 text-red-400',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide ${colors[level] ?? colors.low}`}>
      {level}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    low: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-orange-500/20 text-orange-400',
    critical: 'bg-red-500/20 text-red-400',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${colors[severity] ?? colors.low}`}>
      {severity}
    </span>
  );
}

function CongestionBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    low: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-red-500/20 text-red-400',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${colors[level] ?? colors.low}`}>
      {level}
    </span>
  );
}

function Section({ icon, title, children, badge }: { icon: ReactNode; title: string; children: ReactNode; badge?: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-3">
          <span style={{ color: TEAL }}>{icon}</span>
          <h3 className="font-semibold text-white">{title}</h3>
          {badge}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      {open && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

function StatBox({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  );
}

function PriorityIcon({ priority }: { priority: string }) {
  if (priority === 'critical') return <span className="text-red-400">🔴</span>;
  if (priority === 'recommended') return <span className="text-yellow-400">🟡</span>;
  return <span className="text-green-400">🟢</span>;
}

export default function AIRecommendationsPage() {
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    weight: '',
    dimensions: '',
    shipmentType: 'standard',
    language: 'en',
  });
  const [report, setReport] = useState<ShippingRecommendation | null>(null);
  const [copied, setCopied] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest('POST', '/api/ai/recommendations', {
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        weight: Number(form.weight),
        dimensions: form.dimensions.trim() || null,
        shipmentType: form.shipmentType,
        language: form.language,
      }),
    onSuccess: (data: any) => {
      setReport(data.recommendations ?? data);
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.origin || !form.destination || !form.weight) return;
    setReport(null);
    mutation.mutate();
  };

  const copyReport = () => {
    if (!report) return;
    navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confidencePct = report ? Math.round((report.confidenceScore ?? 0) * 100) : 0;

  return (
    <div className="min-h-screen p-4 sm:p-6" style={{ backgroundColor: NAVY }}>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: TEAL }}>
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Freight Intelligence</h1>
            <p className="text-sm text-gray-400">Real-time weather, traffic & route analysis powered by Claude</p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white mb-1">Shipment Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Origin *</label>
              <input
                value={form.origin}
                onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
                placeholder="e.g. Amsterdam, Netherlands"
                required
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Destination *</label>
              <input
                value={form.destination}
                onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
                placeholder="e.g. Lagos, Nigeria"
                required
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Weight (kg) *</label>
              <input
                type="number"
                min="0.1"
                value={form.weight}
                onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
                placeholder="e.g. 500"
                required
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Dimensions (optional)</label>
              <input
                value={form.dimensions}
                onChange={e => setForm(f => ({ ...f, dimensions: e.target.value }))}
                placeholder="e.g. 120×80×60 cm"
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Transport Mode *</label>
              <select
                value={form.shipmentType}
                onChange={e => setForm(f => ({ ...f, shipmentType: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-teal-400"
              >
                <option value="standard">Ground / Road</option>
                <option value="air">Air Freight</option>
                <option value="maritime">Maritime / Sea</option>
                <option value="express">Express / Overnight</option>
                <option value="multimodal">Multimodal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Report Language</label>
              <select
                value={form.language}
                onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-teal-400"
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="es">Español</option>
                <option value="ar">العربية</option>
                <option value="zh">中文</option>
                <option value="tr">Türkçe</option>
                <option value="nl">Nederlands</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-opacity disabled:opacity-50"
            style={{ backgroundColor: TEAL }}
          >
            {mutation.isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Analysing route…</>
            ) : (
              <><Zap className="h-4 w-4" /> Generate Intelligence Report</>
            )}
          </button>
          {mutation.isError && (
            <p className="text-sm text-red-400 bg-red-500/10 px-3 py-2 rounded-lg mt-2">
              Failed to generate report. Make sure you're signed in with a Business plan or higher.
            </p>
          )}
        </form>

        {/* Loading skeleton */}
        {mutation.isPending && (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-1/3 mb-3" />
                <div className="h-3 bg-white/5 rounded w-full mb-2" />
                <div className="h-3 bg-white/5 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Report */}
        {report && !mutation.isPending && (
          <div className="space-y-5">
            {/* Report header bar */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">
                  {form.origin} → {form.destination} · {new Date(report.generatedAt ?? Date.now()).toLocaleTimeString()}
                </p>
              </div>
              <button
                onClick={copyReport}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white border border-white/10 rounded-lg px-3 py-1.5 transition-colors"
              >
                {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>

            {/* Executive Summary */}
            {report.executiveSummary && (
              <div className="border rounded-2xl p-5" style={{ backgroundColor: `${TEAL}12`, borderColor: `${TEAL}30` }}>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4" style={{ color: TEAL }} />
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: TEAL }}>Executive Summary</p>
                </div>
                <p className="text-sm text-white leading-relaxed">{report.executiveSummary}</p>
              </div>
            )}

            {/* Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatBox
                label="Recommended type"
                value={report.recommendedShipmentType}
              />
              <StatBox
                label="Estimated cost"
                value={`$${report.estimatedCost.min}–${report.estimatedCost.max}`}
                sub={report.estimatedCost.currency ?? 'USD'}
              />
              <StatBox
                label="Delivery window"
                value={`${report.estimatedDeliveryDays.min}–${report.estimatedDeliveryDays.max} days`}
                sub={report.estimatedDeliveryDays.confidence ? `Confidence: ${report.estimatedDeliveryDays.confidence}` : undefined}
              />
              <StatBox
                label="AI confidence"
                value={`${confidencePct}%`}
                sub={confidencePct >= 80 ? 'High' : confidencePct >= 60 ? 'Medium' : 'Low'}
              />
            </div>

            {/* Cost Breakdown */}
            {report.estimatedCost.breakdown && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="h-5 w-5" style={{ color: TEAL }} />
                  <h3 className="font-semibold text-white">Cost Breakdown</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Base cost', val: report.estimatedCost.breakdown.baseCost },
                    { label: 'Fuel surcharge', val: report.estimatedCost.breakdown.fuelSurcharge },
                    { label: 'Weather premium', val: report.estimatedCost.breakdown.weatherRiskPremium },
                    { label: 'Total estimate', val: report.estimatedCost.breakdown.totalEstimate },
                  ].map(({ label, val }) => (
                    <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
                      <p className="text-lg font-bold text-white">${val}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weather Analysis */}
            {report.weatherAnalysis && (
              <Section
                icon={<Cloud className="h-5 w-5" />}
                title="Weather Analysis"
                badge={<RiskBadge level={report.weatherAnalysis.routeRiskLevel} />}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1 uppercase tracking-wide">Origin</p>
                    <p className="text-sm text-white">{report.weatherAnalysis.originConditions}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1 uppercase tracking-wide">Destination</p>
                    <p className="text-sm text-white">{report.weatherAnalysis.destinationConditions}</p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-3 mb-4">
                  <p className="text-xs text-gray-400 mb-1">Delivery impact</p>
                  <p className="text-sm text-white">{report.weatherAnalysis.weatherImpactOnDelivery}</p>
                </div>

                {report.weatherAnalysis.specificAlerts.length > 0 && (
                  <div className="rounded-xl p-3 mb-4" style={{ backgroundColor: `${ORANGE}15`, border: `1px solid ${ORANGE}30` }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: ORANGE }}>⚠ Active Alerts</p>
                    {report.weatherAnalysis.specificAlerts.map((alert, i) => (
                      <p key={i} className="text-xs text-orange-300">{alert}</p>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  {report.weatherAnalysis.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span style={{ color: TEAL }} className="mt-0.5 shrink-0">→</span> {rec}
                    </p>
                  ))}
                </div>
              </Section>
            )}

            {/* Traffic Analysis */}
            {report.trafficAnalysis && (
              <Section
                icon={<Navigation className="h-5 w-5" />}
                title="Traffic Analysis"
                badge={<CongestionBadge level={report.trafficAnalysis.currentCongestionLevel} />}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-white">{report.trafficAnalysis.estimatedDelayMinutes}</p>
                    <p className="text-xs text-gray-400">min delay</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center sm:col-span-2">
                    <p className="text-sm font-semibold" style={{ color: TEAL }}>{report.trafficAnalysis.bestDepartureWindow}</p>
                    <p className="text-xs text-gray-400">best departure window</p>
                  </div>
                </div>

                <p className="text-sm text-gray-300 mb-4">{report.trafficAnalysis.delayImpactDescription}</p>

                {report.trafficAnalysis.alternativeRoutes.length > 0 && (
                  <div className="space-y-2 mb-4">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Alternative Routes</p>
                    {report.trafficAnalysis.alternativeRoutes.map((route, i) => (
                      <div key={i} className="bg-white/5 rounded-xl p-3">
                        <p className="text-sm font-medium text-white">{route.routeName}</p>
                        <p className="text-xs text-gray-400">{route.advantage} · saves {route.estimatedTimeSaving}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  {report.trafficAnalysis.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span style={{ color: TEAL }} className="mt-0.5 shrink-0">→</span> {rec}
                    </p>
                  ))}
                </div>
              </Section>
            )}

            {/* Risk Assessment */}
            {report.riskAssessment && (
              <Section
                icon={<AlertTriangle className="h-5 w-5" />}
                title="Risk Assessment"
                badge={
                  <div
                    className="text-sm font-bold ml-auto"
                    style={{
                      color: report.riskAssessment.overallRiskScore > 7 ? '#FF3B5C'
                        : report.riskAssessment.overallRiskScore > 4 ? ORANGE
                        : TEAL
                    }}
                  >
                    {report.riskAssessment.overallRiskScore}/10
                  </div>
                }
              >
                <div className="space-y-3">
                  {report.riskAssessment.risks.map((risk, i) => (
                    <div
                      key={i}
                      className={`rounded-xl p-3 border ${
                        risk.severity === 'critical' ? 'bg-red-500/10 border-red-500/20'
                          : risk.severity === 'high' ? 'bg-orange-500/10 border-orange-500/20'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wide">{risk.category}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">{Math.round(risk.probability * 100)}% prob.</span>
                          <SeverityBadge severity={risk.severity} />
                        </div>
                      </div>
                      <p className="text-sm text-white mb-1">{risk.description}</p>
                      <p className="text-xs flex items-center gap-1" style={{ color: TEAL }}>
                        <Shield className="h-3 w-3 shrink-0" /> {risk.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Route Optimizations */}
            {report.routeOptimizations.length > 0 && (
              <Section icon={<TrendingUp className="h-5 w-5" />} title="Route Optimizations">
                <div className="space-y-3">
                  {report.routeOptimizations.map((opt, i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-3">
                      <div className="flex items-start gap-2 mb-1">
                        <PriorityIcon priority={opt.priority} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white">{opt.action}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{opt.reason}</p>
                        </div>
                      </div>
                      <p className="text-xs ml-5" style={{ color: TEAL }}>Impact: {opt.estimatedImpact}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Packaging */}
            {report.packagingRecommendations.length > 0 && (
              <Section icon={<Package className="h-5 w-5" />} title="Packaging Requirements">
                <div className="space-y-3">
                  {report.packagingRecommendations.map((pkg, i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-white">{pkg.requirement}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                          pkg.urgency === 'mandatory' ? 'bg-red-500/20 text-red-400'
                            : pkg.urgency === 'recommended' ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-white/10 text-gray-400'
                        }`}>
                          {pkg.urgency}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{pkg.reason}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Cost Optimization */}
            {report.costOptimization.length > 0 && (
              <Section icon={<BarChart3 className="h-5 w-5" />} title="Cost Optimization Strategies">
                <div className="space-y-3">
                  {report.costOptimization.map((item, i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-3">
                      <p className="text-sm font-medium text-white mb-0.5">{item.strategy}</p>
                      <div className="flex items-center gap-3 text-xs mt-1">
                        <span className="text-green-400 font-medium">Save: {item.estimatedSaving}</span>
                        <span className="text-gray-500">Tradeoff: {item.tradeoff}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Carrier Recommendations */}
            {report.carrierRecommendations && report.carrierRecommendations.length > 0 && (
              <Section icon={<Truck className="h-5 w-5" />} title="Carrier Recommendations">
                <div className="space-y-3">
                  {report.carrierRecommendations.map((carrier, i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">{carrier.type}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{carrier.reason}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                        carrier.reliability === 'high' ? 'bg-green-500/20 text-green-400'
                          : carrier.reliability === 'medium' ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {carrier.reliability}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Historical Insights */}
            {report.historicalInsights && (
              <Section icon={<Clock className="h-5 w-5" />} title="Historical Insights">
                <p className="text-sm text-gray-300 leading-relaxed">{report.historicalInsights}</p>
              </Section>
            )}

            <p className="text-center text-xs text-gray-600 pt-2">
              Report generated {report.generatedAt ? new Date(report.generatedAt).toLocaleString() : 'just now'} · Claude claude-sonnet-4-20250514 · FreightMind AI
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
