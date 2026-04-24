import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import {
  Navigation, Smartphone, BarChart2, Globe, Shield, Truck, Zap,
  CheckCircle2, Lock, Building2, ChevronDown,
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const FAQ_ITEMS = [
  {
    q: 'How is FreightMind different from other fleet software?',
    a: 'Most fleet software charges per truck — so your bill grows every time you hire a driver. FreightMind charges one flat monthly price regardless of fleet size. We also offer 3D elevation-aware routing, which no other platform provides at this price point.',
  },
  {
    q: 'Do drivers need to install an app?',
    a: 'No. Drivers receive a WhatsApp link. They tap it and their phone browser opens a live tracking interface — no download, no app store, no device management. Works instantly on any smartphone.',
  },
  {
    q: 'What does unlimited trucks actually mean?',
    a: 'Every plan — including Starter at $49/mo — includes unlimited trucks and unlimited shipments. You will never pay an overage or per-vehicle fee. Your price is locked regardless of how fast your fleet grows.',
  },
  {
    q: 'How long does it take to get started?',
    a: 'Most fleet operators are fully live within one weekend. Import your data Friday, configure Saturday, brief your drivers Sunday, operational by Monday morning.',
  },
  {
    q: 'What languages does FreightMind support?',
    a: 'English, French, Arabic, Spanish, Portuguese, Russian, Turkish, and German. The full platform — dispatcher dashboard, driver PWA, and customer portal — switches language per user with one click.',
  },
  {
    q: 'Is there a free trial with no credit card?',
    a: 'Yes. Every plan starts with a full 30-day free trial. No credit card required. You get complete platform access — not a limited demo — so you can test with your real fleet.',
  },
  {
    q: 'What happens if I need to cancel?',
    a: 'Monthly plans can be cancelled anytime from your dashboard, no questions asked. Annual plans can be cancelled at renewal. No cancellation fees, ever.',
  },
  {
    q: 'Do you have a partner or affiliate program?',
    a: 'Yes. FreightMind pays 17% recurring commission on monthly referrals and 23% on annual referrals. Partners get a live dashboard showing all referrals and earnings. Apply at freightmind.co/partners.',
  },
  {
    q: 'What support is included?',
    a: 'All plans include email support and documentation. Pro and Business plans include priority support. Enterprise includes a dedicated account manager and 99.9% uptime SLA.',
  },
  {
    q: 'Is FreightMind secure?',
    a: 'FreightMind is built on AWS infrastructure with encrypted data storage, secure authentication, and role-based access control. Your fleet data is never shared or sold.',
  },
];

const PLANS = [
  {
    name: 'Starter', price: 49, color: 'slate',
    features: ['Basic route optimization', 'Driver PWA', 'Standard dashboard'],
  },
  {
    name: 'Pro', price: 99, color: 'teal', popular: true,
    features: ['3D Elevation routing', 'CRM (500 customers)', 'Priority support'],
  },
  {
    name: 'Business', price: 199, color: 'orange',
    features: ['AI predictive engine', 'Full API + webhooks', '8 languages'],
  },
  {
    name: 'Enterprise', price: 499, color: 'gold',
    features: ['White label', 'Dedicated manager', '99.9% SLA'],
  },
];

const NAV_LINKS = [
  { label: 'Features', href: '#features-section' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Partners', href: '/affiliate' },
];

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [mobileBarDismissed, setMobileBarDismissed] = useState(
    () => sessionStorage.getItem('fm_bar_dismissed') === '1',
  );
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      setShowMobileBar(window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dismissMobileBar = () => {
    sessionStorage.setItem('fm_bar_dismissed', '1');
    setMobileBarDismissed(true);
  };

  const handleNav = (href: string) => {
    if (href.startsWith('#')) {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setLocation(href);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1629] text-white font-sans overflow-x-hidden">

      {/* ── NAV — always fixed top ─────────────────────────────────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-3 flex items-center justify-between transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(11,22,41,0.96)' : 'transparent',
          backdropFilter: scrolled ? 'blur(8px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
        }}
      >
        <span className="text-white font-extrabold text-lg tracking-wide">
          Freight<span className="text-[#00C9B1]">Mind</span>
        </span>

        <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
          {NAV_LINKS.map(({ label, href }) => (
            <button
              key={label}
              onClick={() => handleNav(href)}
              className="hover:text-white transition-colors"
            >
              {label}
            </button>
          ))}
          <button onClick={() => setLocation('/login')} className="hover:text-white transition-colors">
            Login
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button
            onClick={() => setLocation('/login')}
            className="bg-[#00C9B1] hover:bg-[#00b39e] text-[#0B1629] font-bold px-5 py-2 rounded-full text-sm transition-colors"
          >
            Start Free Trial
          </button>
        </div>
      </header>

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-[#0B1629] to-[#0d1b2a] pt-32 pb-16 px-4 sm:px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight"
          >
            Manage Your Fleet.<br />
            <span className="text-[#00C9B1]">Pay One Flat Price.</span><br />
            Scale Without Limits.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.15 }}
            className="text-[#94a3b8] text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-[1.7]"
          >
            FreightMind gives fleet operators unlimited trucks, unlimited shipments,
            and 3D elevation-aware routing — at one flat monthly price.
            No per-truck fees. No surprises. No contracts.
          </motion.p>

          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex justify-center gap-4 flex-wrap mb-4"
          >
            <motion.button
              variants={fadeUp}
              onClick={() => setLocation('/login')}
              className="bg-[#00C9B1] hover:bg-[#00b39e] text-[#0B1629] px-8 py-4 rounded-full font-bold text-lg transition-colors shadow-lg"
            >
              Start Free Trial →
            </motion.button>
            <motion.button
              variants={fadeUp}
              onClick={() => handleNav('#features-section')}
              className="border-2 border-white/40 px-8 py-4 rounded-full text-white hover:bg-white/10 transition-colors font-medium text-lg"
            >
              Learn More
            </motion.button>
          </motion.div>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.4 }}
            className="text-sm text-slate-500 mb-8"
          >
            No credit card required · 30-day free trial · Cancel anytime
          </motion.p>

          {/* Trust badges */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap justify-center gap-3"
          >
            {[
              { Icon: Shield, label: 'SOC 2 Compliant' },
              { Icon: Globe, label: '8 Languages Supported' },
              { Icon: Truck, label: 'Unlimited Trucks on Every Plan' },
              { Icon: Zap, label: 'Live in Under 5 Minutes' },
            ].map(({ Icon, label }) => (
              <motion.span
                key={label}
                variants={fadeUp}
                className="inline-flex items-center gap-1.5 bg-[#1a2a3a] border border-[#00C9B1]/40 text-white text-[11px] font-medium px-3 py-1.5 rounded-full"
              >
                <Icon className="w-3 h-3 text-[#00C9B1]" />
                {label}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SOCIAL PROOF BAR ──────────────────────────────────────────── */}
      <section className="bg-[#0d1b2a] border-y border-white/5 py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-[#94a3b8] text-sm mb-5 leading-[1.7]">
            Trusted by fleet operators and freight brokers across{' '}
            <span className="text-white font-medium">North America, Europe &amp; the Middle East</span>
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              'Fleet Operator — USA',
              'Freight Broker — Canada',
              'Logistics Co. — France',
              'Transport Group — Germany',
              'Load Board — USA',
            ].map((label) => (
              <span
                key={label}
                className="inline-flex items-center bg-[#1e2d3d] text-white text-[11px] font-medium px-4 py-2 rounded-lg"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────────────── */}
      <section id="features-section" className="bg-[#0B1629] py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">
              Everything Your Fleet Needs.{' '}
              <span className="text-[#00C9B1]">Nothing You Don't.</span>
            </h2>
            <p className="text-[#94a3b8] text-base sm:text-lg max-w-2xl mx-auto leading-[1.7]">
              FreightMind combines the tools serious fleet operators actually use — real-time tracking,
              elevation-aware routing, and flat pricing that never punishes you for growing.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              {
                Icon: Navigation,
                title: '3D Elevation-Aware Routing',
                description: 'The only fleet platform that factors real terrain elevation. Avoid dangerous grades, protect your trucks, and cut fuel costs by up to 30% on mountain routes — automatically.',
                badge: 'Our #1 Differentiator',
              },
              {
                Icon: Smartphone,
                title: 'Driver PWA — Zero Install',
                description: 'Send drivers a WhatsApp link. They tap it, their browser opens, and live GPS tracking starts in seconds. No app store. No download. Works on any phone.',
              },
              {
                Icon: BarChart2,
                title: 'Real-Time Fleet Dashboard',
                description: 'All trucks. All shipments. All drivers. One live dashboard built for dispatchers — not engineers. See everything, manage everything, from any device.',
              },
              {
                Icon: Globe,
                title: '8-Language Platform',
                description: 'Your dispatcher speaks French. Your driver speaks Arabic. Your customer speaks English. FreightMind switches languages with one click — for every user on the platform.',
              },
            ].map(({ Icon, title, description, badge }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                className="relative bg-[#0d1b2a] border border-white/10 rounded-xl p-6 hover:border-[#00C9B1]/40 transition-colors"
              >
                {badge && (
                  <span className="absolute top-4 right-4 text-[10px] font-bold bg-[#00C9B1]/15 text-[#00C9B1] border border-[#00C9B1]/40 px-2 py-0.5 rounded-full">
                    {badge}
                  </span>
                )}
                <Icon className="w-9 h-9 text-[#00C9B1] mb-4" />
                <h3 className="font-bold text-lg text-white mb-3 leading-snug">{title}</h3>
                <p className="text-[#94a3b8] text-sm leading-[1.7]">{description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────────────────── */}
      <section
        className="py-16 sm:py-20 px-4 sm:px-6"
        style={{ background: 'linear-gradient(135deg, #0B1629 0%, #0d2137 100%)' }}
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">
              Built for Fleet Operators Who Are{' '}
              <span className="text-[#00C9B1]">Serious About Growth</span>
            </h2>
            <p className="text-[#94a3b8] text-base leading-[1.7]">Numbers that matter to your operation.</p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {[
              { value: '30%', label: 'Fuel cost reduction on mountain routes with 3D routing' },
              { value: '< 5 min', label: 'Average time from signup to first live shipment' },
              { value: '8', label: 'Languages supported across the full platform' },
              { value: '$0', label: 'Extra cost per truck as your fleet grows' },
            ].map(({ value, label }) => (
              <motion.div
                key={value}
                variants={fadeUp}
                className="bg-[#1a2a3a] rounded-xl p-7 text-center"
              >
                <div className="text-5xl font-extrabold text-[#00C9B1] leading-none mb-3">{value}</div>
                <p className="text-white text-sm leading-[1.6]">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────── */}
      <section className="bg-[#0d1b2a] py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-[#94a3b8] text-base leading-[1.7]">Everything you need to know before getting started.</p>
          </motion.div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                className="bg-[#0B1629] border border-white/10 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                >
                  <span className="font-medium text-white text-base">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#00C9B1] flex-shrink-0 transition-transform duration-300 ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-[#94a3b8] text-[15px] leading-[1.7] border-l-2 border-[#00C9B1]/40 pl-4">
                      {item.a}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────────────────────────────── */}
      <section className="bg-[#0B1629] py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-[#00C9B1]/10 border border-[#00C9B1]/30 rounded-xl px-6 py-3 text-center mb-10">
            <p className="text-[#00C9B1] text-sm font-semibold">
              Every plan includes unlimited trucks &amp; unlimited shipments. Your price never changes as your fleet grows.
            </p>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-3">
            One Flat Price.{' '}
            <span className="text-[#00C9B1]">Unlimited Fleet.</span>
          </h2>
          <p className="text-[#94a3b8] text-center mb-10 text-sm">
            No usage limits. No overages. Just the right features for your fleet.
          </p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`bg-[#0d1b2a] rounded-xl p-5 border ${
                  plan.popular
                    ? 'border-[#00C9B1] shadow-[0_0_24px_rgba(0,201,177,0.15)]'
                    : plan.color === 'gold'
                    ? 'border-amber-500/30'
                    : plan.color === 'orange'
                    ? 'border-orange-500/30'
                    : 'border-white/10'
                }`}
              >
                {plan.popular && (
                  <span className="block text-[10px] font-bold text-[#00C9B1] mb-2">⭐ Most Popular</span>
                )}
                <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                <div className="flex items-baseline gap-1 my-2">
                  <span
                    className={`text-2xl font-bold ${
                      plan.popular
                        ? 'text-[#00C9B1]'
                        : plan.color === 'orange'
                        ? 'text-orange-400'
                        : plan.color === 'gold'
                        ? 'text-amber-400'
                        : 'text-white'
                    }`}
                  >
                    ${plan.price}
                  </span>
                  <span className="text-slate-500 text-xs">/mo</span>
                </div>
                <ul className="space-y-1.5 mt-3">
                  {plan.features.map((f) => (
                    <li key={f} className="text-xs text-[#94a3b8] flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          plan.popular
                            ? 'bg-[#00C9B1]'
                            : plan.color === 'orange'
                            ? 'bg-orange-400'
                            : plan.color === 'gold'
                            ? 'bg-amber-400'
                            : 'bg-slate-500'
                        }`}
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Pricing trust row */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-5 text-sm text-white/80 mb-8">
            {[
              'No credit card to start',
              'Cancel anytime',
              'Price locked — no per-truck fees ever',
            ].map((txt) => (
              <span key={txt} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00C9B1] flex-shrink-0" />
                {txt}
              </span>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => setLocation('/pricing')}
              className="inline-flex items-center gap-2 bg-[#00C9B1] hover:bg-[#00b39e] text-[#0B1629] font-bold px-8 py-3 rounded-full transition-colors"
            >
              View full pricing →
            </button>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────────────── */}
      <section
        className="py-20 px-6 text-center"
        style={{ background: 'linear-gradient(135deg, #0B1629 0%, #00C9B1 100%)' }}
      >
        <div className="max-w-4xl mx-auto">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-4xl sm:text-5xl font-extrabold mb-6 leading-tight"
          >
            Stop Paying Per Truck. Start Today.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.1 }}
            className="max-w-2xl mx-auto text-white/85 mb-8 text-lg leading-[1.7]"
          >
            FreightMind gives you unlimited trucks, real-time GPS tracking, 3D elevation routing,
            and 8-language support — at one flat price. Your 30-day free trial starts the moment you sign up.
          </motion.p>

          <div className="flex justify-center gap-4 flex-wrap mb-5">
            <button
              onClick={() => setLocation('/login')}
              className="bg-white text-[#0B1629] px-8 py-4 rounded-full font-bold hover:bg-slate-100 shadow-lg transition-colors text-lg"
            >
              Start Free Trial →
            </button>
            <button
              onClick={() => setLocation('/pricing')}
              className="border-2 border-white px-8 py-4 rounded-full text-white hover:bg-white/10 transition-colors font-medium text-lg"
            >
              View Pricing
            </button>
          </div>

          <p className="text-white/60 text-sm mb-6">
            No credit card required · 30-day free trial · Cancel anytime
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/80">
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4" /> Encrypted &amp; Secure
            </span>
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" /> Wyoming, USA Company
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4" /> Live in 5 Minutes
            </span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────── */}
      <footer className="bg-[#070d17] text-[#94a3b8] text-sm py-14 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">

          {/* Col 1 — Brand */}
          <div>
            <h3 className="text-white font-extrabold text-xl mb-4">
              Freight<span className="text-[#00C9B1]">Mind</span>
            </h3>
            <p className="leading-[1.7] text-sm max-w-xs">
              Flat-rate fleet management with 3D elevation routing,
              real-time driver GPS, and 8-language support.
              Built for serious fleet operators worldwide.
            </p>
          </div>

          {/* Col 2 — Product */}
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              {[
                { label: 'Features', href: '#features-section', isHash: true },
                { label: 'Pricing', href: '/pricing', isHash: false },
                { label: 'Partners', href: '/affiliate', isHash: false },
                { label: 'Documentation', href: '/docs', isHash: false },
                { label: 'Login', href: '/login', isHash: false },
              ].map(({ label, href, isHash }) => (
                <li key={label}>
                  {isHash ? (
                    <button
                      onClick={() => handleNav(href)}
                      className="hover:text-[#00C9B1] transition-colors text-left"
                    >
                      {label}
                    </button>
                  ) : (
                    <button
                      onClick={() => setLocation(href)}
                      className="hover:text-[#00C9B1] transition-colors text-left"
                    >
                      {label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Company */}
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <a href="mailto:support@freightmind.co" className="hover:text-[#00C9B1] transition-colors">
                  Support
                </a>
              </li>
              <li>
                <a href="/privacy" className="hover:text-[#00C9B1] transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="/terms" className="hover:text-[#00C9B1] transition-colors">Terms of Use</a>
              </li>
            </ul>
          </div>

          {/* Col 4 — Trust */}
          <div>
            <h4 className="text-white font-semibold mb-4">Trust</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-[#00C9B1] flex-shrink-0" />
                USHTC Wyoming LLC
              </li>
              <li className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#00C9B1] flex-shrink-0" />
                AWS Infrastructure
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#00C9B1] flex-shrink-0" />
                Stripe Payments
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#00C9B1] text-xs flex-shrink-0">✉</span>
                support@freightmind.co
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 border-t border-white/8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="text-xs text-slate-500">
              © 2026 FreightMind · USHTC Wyoming LLC. All rights reserved.
            </span>
            <div className="flex gap-6 text-xs">
              <a
                href="https://web.facebook.com/profile.php?id=61577620719269"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00C9B1] transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://linkedin.com/showcase/freightmind"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00C9B1] transition-colors"
              >
                LinkedIn
              </a>
              <a
                href="https://www.instagram.com/freightmind?utm_source=qr&igsh=Z3F6amtlcGV6d3gy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00C9B1] transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ── STICKY MOBILE CTA BAR ─────────────────────────────────────── */}
      {showMobileBar && !mobileBarDismissed && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0B1629] border-t border-white/10 px-4 py-3 flex items-center gap-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            onClick={() => setLocation('/login')}
            className="flex-1 bg-[#00C9B1] text-[#0B1629] font-bold py-2.5 rounded-full text-sm text-center"
          >
            Start Free Trial — No Card Required
          </button>
          <button
            onClick={dismissMobileBar}
            className="text-slate-500 hover:text-white text-xl font-light px-1"
            aria-label="Dismiss"
          >
            ×
          </button>
        </motion.div>
      )}

    </div>
  );
}
