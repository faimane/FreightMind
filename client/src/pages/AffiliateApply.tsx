import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { TrendingUp, CheckCircle } from 'lucide-react';

export default function AffiliateApply() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    paypal_email: '',
    linkedin_url: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const applyMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/affiliate/apply', form),
    onSuccess: () => setSubmitted(true),
  });

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: '#0B1629' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: '#00C9B1' }}>
          <CheckCircle className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Application received!</h1>
        <p className="text-gray-400 text-sm text-center max-w-sm">
          We'll review your application within 2–3 business days and reach out to you via email.
        </p>
        <a href="/" className="mt-8 text-teal-400 hover:text-teal-300 text-sm">
          ← Back to FreightMind
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ backgroundColor: '#0B1629' }}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00C9B1' }}>
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">Join Our Affiliate Program</span>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
          <p className="text-gray-300 text-sm leading-relaxed mb-2">
            Earn recurring commissions for every FreightMind customer you refer — for as long as they stay subscribed.
            Paid monthly via PayPal.
          </p>
          <div className="flex gap-4 mb-6">
            <div className="flex-1 bg-white/5 rounded-lg px-3 py-2 text-center">
              <p className="text-teal-400 font-bold text-lg">17%</p>
              <p className="text-gray-400 text-xs">Monthly plans</p>
            </div>
            <div className="flex-1 bg-white/5 rounded-lg px-3 py-2 text-center">
              <p className="text-teal-400 font-bold text-lg">23%</p>
              <p className="text-gray-400 text-xs">Annual plans</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Full name *</label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="Jane Smith"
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
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">PayPal email (for payouts)</label>
              <input
                type="email"
                value={form.paypal_email}
                onChange={set('paypal_email')}
                placeholder="paypal@example.com"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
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
              <label className="block text-sm text-gray-300 mb-1">How do you plan to promote FreightMind? *</label>
              <textarea
                value={form.message}
                onChange={set('message')}
                rows={4}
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
              onClick={() => applyMutation.mutate()}
              disabled={applyMutation.isPending || !form.name || !form.email || !form.message}
              className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
              style={{ backgroundColor: '#00C9B1' }}
            >
              {applyMutation.isPending ? 'Submitting...' : 'Submit application'}
            </button>
          </div>
        </div>

        <p className="text-center text-gray-600 text-xs">
          Already an affiliate?{' '}
          <a href="/affiliate/dashboard" className="text-teal-400 hover:text-teal-300">
            Sign in to your dashboard
          </a>
        </p>
      </div>
    </div>
  );
}
