import { useState, type FormEvent, type ChangeEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { TrendingUp, CheckCircle, Loader2, DollarSign } from 'lucide-react';

const TEAL = '#00C9B1';
const NAVY = '#0B1629';

const PLANS = [
  { plan: 'Starter', price: 49, monthly: 8, annual: 11 },
  { plan: 'Professional', price: 149, monthly: 25, annual: 34 },
  { plan: 'Business', price: 299, monthly: 51, annual: 69 },
  { plan: 'Enterprise', price: 499, monthly: 85, annual: 115 },
];

export default function AffiliateApply() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    paypal_email: '',
    wise_email: '',
    payout_preference: 'paypal' as 'paypal' | 'wise',
    linkedin_url: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [affiliateCode, setAffiliateCode] = useState('');

  const applyMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/affiliate/apply', form),
    onSuccess: (data: any) => {
      setAffiliateCode(data?.code ?? '');
      setSubmitted(true);
    },
  });

  const set =
    (field: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyMutation.mutate();
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: NAVY }}>
        <div className="w-full max-w-md text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6 mx-auto" style={{ backgroundColor: TEAL }}>
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Application received!</h1>
          <p className="text-gray-400 text-sm mb-6">
            Our team will review your application within 24 hours. Once approved you can sign in to your dashboard.
          </p>

          {affiliateCode && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-6 text-left">
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Your affiliate code</p>
              <p className="text-white font-mono text-lg font-semibold" style={{ color: TEAL }}>{affiliateCode}</p>
              <p className="text-gray-500 text-xs mt-2">Save this — you'll need it to sign in to your dashboard after approval.</p>
            </div>
          )}

          <a href="/affiliate/login" className="block w-full py-3 rounded-lg font-semibold text-white text-center mb-3" style={{ backgroundColor: TEAL }}>
            Go to affiliate login
          </a>
          <a href="/" className="text-sm" style={{ color: TEAL }}>
            ← Back to FreightMind
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-12" style={{ backgroundColor: NAVY }}>
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: TEAL }}>
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">FreightMind Partner Program</span>
        </div>

        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-white mb-3">
            Earn <span style={{ color: TEAL }}>17–23%</span> recurring commission
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Refer logistics companies to FreightMind and earn a recurring commission for every month they stay subscribed. No cap. Paid monthly.
          </p>
        </div>

        {/* Commission table */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-white/10 flex items-center gap-2">
            <DollarSign className="h-4 w-4" style={{ color: TEAL }} />
            <span className="text-white font-semibold text-sm">Commission by plan</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-3 text-gray-400 font-medium">Plan</th>
                  <th className="text-right px-6 py-3 text-gray-400 font-medium">Plan price</th>
                  <th className="text-right px-6 py-3 font-medium" style={{ color: TEAL }}>Monthly (17%)</th>
                  <th className="text-right px-6 py-3 font-medium" style={{ color: '#FF6B35' }}>Annual (23%)</th>
                </tr>
              </thead>
              <tbody>
                {PLANS.map((p, i) => (
                  <tr key={p.plan} className={i < PLANS.length - 1 ? 'border-b border-white/5' : ''}>
                    <td className="px-6 py-3 text-white font-medium">{p.plan}</td>
                    <td className="px-6 py-3 text-gray-400 text-right">${p.price}/mo</td>
                    <td className="px-6 py-3 text-right font-semibold" style={{ color: TEAL }}>${p.monthly}/mo</td>
                    <td className="px-6 py-3 text-right font-semibold" style={{ color: '#FF6B35' }}>${p.annual}/mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Application form */}
        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-5">
          <h2 className="text-white font-semibold text-lg mb-1">Apply to become a partner</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Full name *</label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="Jane Smith"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Email address *</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="jane@example.com"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">LinkedIn profile URL</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={set('linkedin_url')}
              placeholder="https://linkedin.com/in/yourprofile"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Preferred payout method *</label>
            <div className="flex gap-3">
              {(['paypal', 'wise'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, payout_preference: method }))}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    form.payout_preference === method
                      ? 'text-white border-transparent'
                      : 'border-white/20 text-gray-400 bg-transparent hover:border-white/40'
                  }`}
                  style={form.payout_preference === method ? { backgroundColor: TEAL, borderColor: TEAL } : {}}
                >
                  {method === 'paypal' ? 'PayPal' : 'Wise'}
                </button>
              ))}
            </div>
          </div>

          {form.payout_preference === 'paypal' && (
            <div>
              <label className="block text-sm text-gray-300 mb-1">PayPal email *</label>
              <input
                type="email"
                value={form.paypal_email}
                onChange={set('paypal_email')}
                placeholder="paypal@example.com"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
          )}

          {form.payout_preference === 'wise' && (
            <div>
              <label className="block text-sm text-gray-300 mb-1">Wise email *</label>
              <input
                type="email"
                value={form.wise_email}
                onChange={set('wise_email')}
                placeholder="wise@example.com"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-300 mb-1">How do you plan to promote FreightMind? *</label>
            <textarea
              value={form.message}
              onChange={set('message')}
              rows={4}
              required
              minLength={2}
              placeholder="Tell us about your audience, platform, and how you'd promote FreightMind..."
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm resize-none"
            />
          </div>

          {applyMutation.isError && (
            <p className="text-red-400 text-sm bg-red-500/10 px-3 py-2 rounded-lg">
              {(applyMutation.error as any)?.message ?? 'Something went wrong. Please try again.'}
            </p>
          )}

          <button
            type="submit"
            disabled={applyMutation.isPending || !form.name || !form.email || !form.message}
            className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ backgroundColor: TEAL }}
          >
            {applyMutation.isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
            ) : 'Submit application'}
          </button>
        </form>

        <p className="text-center text-gray-600 text-xs mt-6">
          Already a partner?{' '}
          <a href="/affiliate/login" className="hover:text-teal-300" style={{ color: TEAL }}>
            Sign in to your dashboard
          </a>
        </p>
      </div>
    </div>
  );
}
