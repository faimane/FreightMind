import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Copy, TrendingUp, Users, DollarSign, ExternalLink, LogOut, CheckCircle } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
interface AffiliateDashboardData {
  affiliate: {
    id: number;
    name: string;
    email: string;
    code: string;
    totalEarned: string;
    totalPaid: string;
    referralLink: string;
  };
  stats: {
    totalReferrals: number;
    activeSubscriptions: number;
    pendingCommission: string;
    totalEarned: string;
    totalPaid: string;
  };
  referrals: Array<{
    id: number;
    plan: string;
    mrr: string;
    commissionAmount: string;
    status: string;
    convertedAt: string | null;
    createdAt: string;
  }>;
  payouts: Array<{
    id: number;
    amount: string;
    period: string;
    status: string;
    method: string;
    paidAt: string | null;
    createdAt: string;
  }>;
}

// ─── Auth Form ────────────────────────────────────────────────────────────────
function AffiliateLoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const loginMutation = useMutation({
    mutationFn: () =>
      apiRequest('POST', '/api/affiliate/auth', { email: email.trim(), code: code.trim().toLowerCase() }),
    onSuccess: () => {
      setError('');
      onSuccess();
    },
    onError: async (err: any) => {
      const body = await err?.response?.json?.().catch(() => ({}));
      setError(body?.error ?? 'Invalid email or affiliate code');
    },
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: '#0B1629' }}>
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00C9B1' }}>
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">FreightMind Affiliates</span>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <h1 className="text-xl font-semibold text-white mb-2">Sign in to your dashboard</h1>
          <p className="text-gray-400 text-sm mb-6">Enter your affiliate email and referral code</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Affiliate code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="your-code-abc123"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              onClick={() => loginMutation.mutate()}
              disabled={loginMutation.isPending || !email || !code}
              className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
              style={{ backgroundColor: '#00C9B1' }}
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm mt-6">
            Not an affiliate yet?{' '}
            <a href="/affiliate/apply" className="text-teal-400 hover:text-teal-300">
              Apply here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: accent + '22' }}>
          <span style={{ color: accent }}>{icon}</span>
        </div>
        <span className="text-gray-400 text-sm">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
function DashboardContent() {
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery<AffiliateDashboardData>({
    queryKey: ['/api/affiliate/dashboard'],
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/affiliate/logout', {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['/api/affiliate/dashboard'] }),
  });

  const copyLink = () => {
    if (!data?.affiliate.referralLink) return;
    navigator.clipboard.writeText(data.affiliate.referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0B1629' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: '#00C9B1' }} />
      </div>
    );
  }

  if (error || !data) {
    return null;
  }

  const { affiliate, stats, referrals, payouts } = data;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0B1629' }}>
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00C9B1' }}>
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <span className="text-white font-semibold">FreightMind Affiliates</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">{affiliate.name}</span>
          <button
            onClick={() => logoutMutation.mutate()}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Referral link */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <p className="text-gray-400 text-sm mb-2">Your referral link</p>
          <div className="flex items-center gap-3">
            <span className="text-white font-mono text-sm truncate flex-1 bg-white/5 px-3 py-2 rounded-lg">
              {affiliate.referralLink}
            </span>
            <button
              onClick={copyLink}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ backgroundColor: copied ? '#16a34a22' : '#00C9B1', color: copied ? '#4ade80' : '#fff' }}
            >
              {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <a
              href={affiliate.referralLink}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Total referrals"
            value={stats.totalReferrals}
            icon={<Users className="h-4 w-4" />}
            accent="#00C9B1"
          />
          <StatCard
            label="Active subscribers"
            value={stats.activeSubscriptions}
            icon={<TrendingUp className="h-4 w-4" />}
            accent="#3b82f6"
          />
          <StatCard
            label="Pending commission"
            value={`$${stats.pendingCommission}`}
            icon={<DollarSign className="h-4 w-4" />}
            accent="#f59e0b"
          />
          <StatCard
            label="Total earned"
            value={`$${stats.totalEarned}`}
            icon={<DollarSign className="h-4 w-4" />}
            accent="#22c55e"
          />
        </div>

        {/* Referrals table */}
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-white font-semibold">Referrals</h2>
          </div>
          {referrals.length === 0 ? (
            <div className="px-6 py-10 text-center text-gray-500 text-sm">
              No referrals yet. Share your link to start earning!
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs uppercase">
                  <th className="px-6 py-3 text-left">Plan</th>
                  <th className="px-6 py-3 text-left">MRR</th>
                  <th className="px-6 py-3 text-left">Commission</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((r) => (
                  <tr key={r.id} className="border-t border-white/5 hover:bg-white/5">
                    <td className="px-6 py-3 text-white capitalize">{r.plan}</td>
                    <td className="px-6 py-3 text-gray-300">${r.mrr}</td>
                    <td className="px-6 py-3 text-green-400">${r.commissionAmount}</td>
                    <td className="px-6 py-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor:
                            r.status === 'active' ? '#16a34a22' : r.status === 'pending' ? '#f59e0b22' : '#ef444422',
                          color:
                            r.status === 'active' ? '#4ade80' : r.status === 'pending' ? '#fbbf24' : '#f87171',
                        }}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-400">
                      {r.convertedAt ? new Date(r.convertedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Payouts table */}
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-white font-semibold">Payouts</h2>
          </div>
          {payouts.length === 0 ? (
            <div className="px-6 py-10 text-center text-gray-500 text-sm">
              No payouts yet. Commission accumulates monthly.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs uppercase">
                  <th className="px-6 py-3 text-left">Period</th>
                  <th className="px-6 py-3 text-left">Amount</th>
                  <th className="px-6 py-3 text-left">Method</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Paid on</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p.id} className="border-t border-white/5 hover:bg-white/5">
                    <td className="px-6 py-3 text-white">{p.period}</td>
                    <td className="px-6 py-3 text-green-400 font-medium">${p.amount}</td>
                    <td className="px-6 py-3 text-gray-300 capitalize">{p.method}</td>
                    <td className="px-6 py-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: p.status === 'paid' ? '#16a34a22' : '#f59e0b22',
                          color: p.status === 'paid' ? '#4ade80' : '#fbbf24',
                        }}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-400">
                      {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs">
          Commission rate: 17% of MRR (monthly plans) · 23% of MRR (annual plans). Paid monthly via PayPal.
        </p>
      </div>
    </div>
  );
}

// ─── Root: detect auth state ──────────────────────────────────────────────────
export default function AffiliateDashboard() {
  const qc = useQueryClient();
  const [authed, setAuthed] = useState<boolean | null>(null);

  const { isLoading, isError } = useQuery<AffiliateDashboardData>({
    queryKey: ['/api/affiliate/dashboard'],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0B1629' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: '#00C9B1' }} />
      </div>
    );
  }

  if (isError) {
    return (
      <AffiliateLoginForm
        onSuccess={() => qc.invalidateQueries({ queryKey: ['/api/affiliate/dashboard'] })}
      />
    );
  }

  return <DashboardContent />;
}
