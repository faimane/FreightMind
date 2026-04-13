import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { TrendingUp, Loader2, Clock } from 'lucide-react';
import { useLocation } from 'wouter';

export default function AffiliateLoginPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isPending, setIsPending] = useState(false);

  const loginMutation = useMutation({
    mutationFn: () =>
      apiRequest('POST', '/api/affiliate/auth', {
        email: email.trim(),
        code: code.trim().toLowerCase(),
      }),
    onSuccess: () => {
      setError('');
      setIsPending(false);
      // Invalidate any cached (failed) dashboard query so it re-fetches with the new session
      queryClient.invalidateQueries({ queryKey: ['/api/affiliate/dashboard'] });
      setLocation('/affiliate/dashboard');
    },
    onError: (err: any) => {
      const msg: string = err?.message ?? '';
      if (msg.includes('under review') || msg.includes('pending')) {
        setIsPending(true);
        setError('');
      } else {
        setIsPending(false);
        const clean = msg
          .replace(/^POST \/api\/affiliate\/auth:\s*/i, '')
          .replace(/^HTTP error! status: \d+\s*/i, '')
          .trim();
        setError(clean || 'Invalid email or affiliate code');
      }
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;
    setError('');
    setIsPending(false);
    loginMutation.mutate();
  };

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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Affiliate code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="your-name-abc123"
                required
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-teal-400 text-sm"
              />
            </div>

            {isPending && (
              <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 px-4 py-3 rounded-lg">
                <Clock className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-yellow-300 text-sm font-medium">Application under review</p>
                  <p className="text-yellow-400/80 text-xs mt-0.5">
                    Your application is still being reviewed. You'll be able to sign in once it's approved — usually within 24 hours.
                  </p>
                </div>
              </div>
            )}

            {error && !isPending && (
              <p className="text-red-400 text-sm bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending || !email || !code}
              className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: '#00C9B1' }}
            >
              {loginMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
              ) : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Not an affiliate yet?{' '}
            <a href="/affiliate" className="text-teal-400 hover:text-teal-300">
              Apply here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
