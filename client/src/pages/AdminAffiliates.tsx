import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { TrendingUp, Users, DollarSign, Copy, CheckCircle, ExternalLink } from 'lucide-react';

interface AffiliateAdmin {
  id: number;
  name: string;
  email: string;
  code: string;
  status: string;
  totalEarned: string;
  totalPaid: string;
  referralLink: string;
  totalReferrals: number;
  activeSubscriptions: number;
  createdAt: string;
  linkedinUrl?: string;
  message?: string;
  paypalEmail?: string;
}

interface AffiliatePayout {
  id: number;
  affiliateId: number;
  amount: string;
  period: string;
  status: string;
  method: string;
  reference?: string;
  paidAt?: string;
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    active: { bg: '#16a34a22', text: '#4ade80' },
    pending: { bg: '#f59e0b22', text: '#fbbf24' },
    suspended: { bg: '#ef444422', text: '#f87171' },
    paid: { bg: '#16a34a22', text: '#4ade80' },
  };
  const c = colors[status] ?? { bg: '#6b728022', text: '#9ca3af' };
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {status}
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="p-1.5 rounded text-gray-400 hover:text-white transition-colors"
      title="Copy"
    >
      {copied ? <CheckCircle className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

export default function AdminAffiliates() {
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [payoutRef, setPayoutRef] = useState('');
  const [markingPayoutId, setMarkingPayoutId] = useState<number | null>(null);

  const { data: affiliates = [], isLoading } = useQuery<AffiliateAdmin[]>({
    queryKey: ['/api/affiliate/admin/list'],
  });

  const { data: payouts = [] } = useQuery<AffiliatePayout[]>({
    queryKey: ['/api/affiliate/admin', selectedId, 'payouts'],
    enabled: selectedId !== null,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest('PATCH', `/api/affiliate/admin/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['/api/affiliate/admin/list'] }),
  });

  const markPaidMutation = useMutation({
    mutationFn: ({ payoutId, reference }: { payoutId: number; reference: string }) =>
      apiRequest('PATCH', `/api/affiliate/admin/payouts/${payoutId}/mark-paid`, {
        reference,
        method: 'paypal',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['/api/affiliate/admin', selectedId, 'payouts'] });
      qc.invalidateQueries({ queryKey: ['/api/affiliate/admin/list'] });
      setMarkingPayoutId(null);
      setPayoutRef('');
    },
  });

  const selected = affiliates.find((a) => a.id === selectedId);

  const totalActiveAffiliates = affiliates.filter((a) => a.status === 'active').length;
  const totalPendingAffiliates = affiliates.filter((a) => a.status === 'pending').length;
  const totalEarned = affiliates.reduce((s, a) => s + parseFloat(a.totalEarned || '0'), 0);
  const totalReferrals = affiliates.reduce((s, a) => s + (a.totalReferrals ?? 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Affiliate Program</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Manage affiliates, approve applications, and process payouts.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active affiliates', value: totalActiveAffiliates, icon: <Users className="h-4 w-4" />, color: '#00C9B1' },
          { label: 'Pending approval', value: totalPendingAffiliates, icon: <TrendingUp className="h-4 w-4" />, color: '#f59e0b' },
          { label: 'Total referrals', value: totalReferrals, icon: <Users className="h-4 w-4" />, color: '#3b82f6' },
          { label: 'Total commissions', value: `$${totalEarned.toFixed(2)}`, icon: <DollarSign className="h-4 w-4" />, color: '#22c55e' },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: s.color }}>{s.icon}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{s.label}</span>
            </div>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Affiliate list */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">All Affiliates</h2>
            <span className="text-xs text-gray-400">{affiliates.length} total</span>
          </div>

          {affiliates.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">No affiliates yet.</div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {affiliates.map((a) => (
                <div
                  key={a.id}
                  onClick={() => setSelectedId(a.id === selectedId ? null : a.id)}
                  className={`px-6 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                    selectedId === a.id ? 'bg-teal-50 dark:bg-teal-900/20' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 dark:text-white text-sm">{a.name}</span>
                        <StatusBadge status={a.status} />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{a.email}</p>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">code: {a.code}</p>
                    </div>
                    <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                      <p>{a.totalReferrals} referrals</p>
                      <p>{a.activeSubscriptions} active</p>
                      <p className="text-green-500">${a.totalEarned} earned</p>
                    </div>
                  </div>

                  {selectedId === a.id && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-3">
                      {/* Referral link */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-400">Referral link:</span>
                        <span className="text-teal-500 font-mono truncate">{a.referralLink}</span>
                        <CopyButton text={a.referralLink} />
                        <a href={a.referralLink} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>

                      {a.paypalEmail && (
                        <p className="text-xs text-gray-400">PayPal: <span className="text-gray-300">{a.paypalEmail}</span></p>
                      )}
                      {a.message && (
                        <p className="text-xs text-gray-400 italic">"{a.message}"</p>
                      )}

                      {/* Status actions */}
                      <div className="flex gap-2">
                        {a.status !== 'active' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateStatusMutation.mutate({ id: a.id, status: 'active' }); }}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        {a.status !== 'suspended' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateStatusMutation.mutate({ id: a.id, status: 'suspended' }); }}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                          >
                            Suspend
                          </button>
                        )}
                        {a.status !== 'pending' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateStatusMutation.mutate({ id: a.id, status: 'pending' }); }}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 transition-colors"
                          >
                            Reset to pending
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payouts panel */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              {selected ? `${selected.name} — Payouts` : 'Payouts'}
            </h2>
          </div>

          {!selected ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">
              Select an affiliate to view payouts
            </div>
          ) : payouts.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">No payouts yet</div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {payouts.map((p) => (
                <div key={p.id} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{p.period}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-green-500 font-semibold">${p.amount}</span>
                    <span className="text-xs text-gray-400 capitalize">{p.method}</span>
                  </div>
                  {p.paidAt && (
                    <p className="text-xs text-gray-400 mt-0.5">Paid: {new Date(p.paidAt).toLocaleDateString()}</p>
                  )}
                  {p.reference && (
                    <p className="text-xs text-gray-400 font-mono">Ref: {p.reference}</p>
                  )}

                  {p.status === 'pending' && (
                    <div className="mt-2">
                      {markingPayoutId === p.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={payoutRef}
                            onChange={(e) => setPayoutRef(e.target.value)}
                            placeholder="PayPal transaction ID or reference"
                            className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => markPaidMutation.mutate({ payoutId: p.id, reference: payoutRef })}
                              disabled={markPaidMutation.isPending}
                              className="flex-1 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => { setMarkingPayoutId(null); setPayoutRef(''); }}
                              className="flex-1 py-1 text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setMarkingPayoutId(p.id)}
                          className="mt-1 px-3 py-1 text-xs font-medium bg-teal-500/10 text-teal-500 rounded hover:bg-teal-500/20 transition-colors"
                        >
                          Mark as paid
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
