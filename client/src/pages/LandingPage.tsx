import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import {
  Navigation, Smartphone, BarChart2, Globe, Shield, Truck, Zap,
  CheckCircle2, Lock, Building2, ChevronDown, Menu, X,
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';

/* ─── Motion variants ────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

/* ─── Static data ─────────────────────────────────────────────────────── */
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

/* ─── CSS injected once ───────────────────────────────────────────────── */
const GLOBAL_STYLES = `
  @keyframes bounceDown {
    0%, 100% { transform: translateY(0);   opacity: 0.6; }
    50%       { transform: translateY(6px); opacity: 1;   }
  }
  .fm-scroll-arrow { animation: bounceDown 2s ease-in-out infinite; }

  ::-webkit-scrollbar       { width: 4px; }
  ::-webkit-scrollbar-track { background: #050D1A; }
  ::-webkit-scrollbar-thumb { background: rgba(0,212,255,0.3); border-radius: 2px; }
`;

/* ═══════════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [scrolled, setScrolled]           = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [mobileBarDismissed, setMobileBarDismissed] = useState(
    () => sessionStorage.getItem('fm_bar_dismissed') === '1',
  );
  const [openFaq, setOpenFaq]         = useState<number | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      setShowMobileBar(window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Close mobile nav when clicking outside */
  useEffect(() => {
    if (!mobileNavOpen) return;
    const handler = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileNavOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [mobileNavOpen]);

  const dismissMobileBar = () => {
    sessionStorage.setItem('fm_bar_dismissed', '1');
    setMobileBarDismissed(true);
  };

  const handleNav = (href: string) => {
    setMobileNavOpen(false);
    if (href.startsWith('#')) {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setLocation(href);
    }
  };

  /* ── Plan border / glow helpers ─────────────────────────────────────── */
  const planBorderStyle = (plan: typeof PLANS[0]) => {
    if (plan.popular)       return { border: '1px solid #00D4FF', boxShadow: '0 0 20px rgba(0,212,255,0.12)' };
    if (plan.color === 'orange') return { border: '1px solid rgba(255,107,53,0.3)' };
    if (plan.color === 'gold')   return { border: '1px solid rgba(255,107,53,0.5)', boxShadow: '0 0 20px rgba(255,107,53,0.08)' };
    return { border: '1px solid rgba(255,255,255,0.08)' };
  };
  const planAmountColor = (plan: typeof PLANS[0]) => {
    if (plan.popular)            return '#00D4FF';
    if (plan.color === 'orange') return '#FF6B35';
    if (plan.color === 'gold')   return '#FF6B35';
    return '#8BA3BE';
  };
  const planDotColor = (plan: typeof PLANS[0]) => {
    if (plan.popular)            return '#00D4FF';
    if (plan.color === 'orange') return '#FF6B35';
    if (plan.color === 'gold')   return '#FF6B35';
    return '#4A6380';
  };

  /* ─── Divider component ─────────────────────────────────────────────── */
  const Divider = () => (
    <div style={{
      background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.25), transparent)',
      height: '1px', width: '100%', border: 'none', margin: 0,
    }} />
  );

  return (
    <>
      {/* Inject global keyframes + scrollbar */}
      <style>{GLOBAL_STYLES}</style>

      <div className="min-h-screen text-white font-sans overflow-x-hidden" style={{ background: '#050D1A' }}>

        {/* ── NAV ──────────────────────────────────────────────────────── */}
        <header
          ref={navRef}
          className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
          style={{
            background: scrolled ? 'rgba(5,13,26,0.96)' : 'transparent',
            backdropFilter: scrolled ? 'blur(10px)' : 'none',
            borderBottom: scrolled ? '1px solid rgba(0,212,255,0.08)' : '1px solid transparent',
            boxShadow: scrolled ? '0 1px 20px rgba(0,212,255,0.08)' : 'none',
          }}
        >
          <div className="px-4 sm:px-8 py-3 flex items-center justify-between">
            <span className="text-white font-extrabold text-lg tracking-wide">
              Freight<span style={{ color: '#00C9B1' }}>Mind</span>
            </span>

            {/* Desktop nav links */}
            <nav className="hidden md:flex items-center gap-7 text-sm" style={{ color: '#8BA3BE' }}>
              {NAV_LINKS.map(({ label, href }) => (
                <button key={label} onClick={() => handleNav(href)} className="hover:text-white transition-colors">
                  {label}
                </button>
              ))}
              <button onClick={() => setLocation('/login')} className="hover:text-white transition-colors">
                Login
              </button>
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSelector />

              {/* Hamburger — mobile only */}
              <button
                className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg transition-colors hover:bg-white/10"
                onClick={() => setMobileNavOpen((o) => !o)}
                aria-label="Toggle menu"
              >
                {mobileNavOpen
                  ? <X className="w-5 h-5 text-white" />
                  : <Menu className="w-5 h-5 text-white" />}
              </button>

              <button
                onClick={() => setLocation('/login')}
                className="font-bold px-4 sm:px-5 py-2 rounded-full text-sm transition-colors"
                style={{ background: '#00C9B1', color: '#050D1A' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#00b39e')}
                onMouseLeave={e => (e.currentTarget.style.background = '#00C9B1')}
              >
                Start Free Trial
              </button>
            </div>
          </div>

          {/* Mobile dropdown */}
          <div
            className="md:hidden overflow-hidden transition-all duration-300"
            style={{
              maxHeight: mobileNavOpen ? '280px' : '0',
              background: '#080F1E',
              borderBottom: mobileNavOpen ? '1px solid rgba(0,212,255,0.1)' : 'none',
            }}
          >
            <div className="px-6 py-4 flex flex-col gap-4 text-sm" style={{ color: '#8BA3BE' }}>
              {NAV_LINKS.map(({ label, href }) => (
                <button key={label} onClick={() => handleNav(href)} className="text-left hover:text-white transition-colors py-1">
                  {label}
                </button>
              ))}
              <button onClick={() => { setMobileNavOpen(false); setLocation('/login'); }} className="text-left hover:text-white transition-colors py-1">
                Login
              </button>
            </div>
          </div>
        </header>

        {/* ── HERO ─────────────────────────────────────────────────────── */}
        <section
          className="pt-32 pb-16 px-4 sm:px-6 text-center"
          style={{
            background: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,102,255,0.15) 0%, transparent 60%), #050D1A`,
          }}
        >
          <div className="max-w-4xl mx-auto">
            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight"
              style={{ textShadow: '0 0 40px rgba(0,212,255,0.15)' }}
            >
              Manage Your Fleet.<br />
              <span style={{ color: '#00D4FF' }}>Pay One Flat Price.</span><br />
              Scale Without Limits.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.15 }}
              className="text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-[1.7]"
              style={{ color: '#8BA3BE' }}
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
                className="px-8 py-4 rounded-full font-bold text-lg transition-colors"
                style={{ background: '#00C9B1', color: '#050D1A', boxShadow: '0 0 20px rgba(0,201,177,0.3)' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#00b39e')}
                onMouseLeave={e => (e.currentTarget.style.background = '#00C9B1')}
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
              className="text-sm mb-8"
              style={{ color: '#4A6380' }}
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
                { Icon: Globe,  label: '8 Languages Supported' },
                { Icon: Truck,  label: 'Unlimited Trucks on Every Plan' },
                { Icon: Zap,    label: 'Live in Under 5 Minutes' },
              ].map(({ Icon, label }) => (
                <motion.span
                  key={label}
                  variants={fadeUp}
                  className="inline-flex items-center gap-1.5 text-white text-[11px] font-medium px-3 py-1.5 rounded-full"
                  style={{
                    background: 'rgba(0,212,255,0.05)',
                    border: '1px solid rgba(0,212,255,0.3)',
                    boxShadow: '0 0 12px rgba(0,212,255,0.08)',
                  }}
                >
                  <Icon className="w-3 h-3" style={{ color: '#00D4FF' }} />
                  {label}
                </motion.span>
              ))}
            </motion.div>

            {/* Scroll arrow */}
            <div
              className="flex flex-col items-center gap-2 mt-10 mb-2 cursor-pointer"
              onClick={() => document.querySelector('#social-proof')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <span
                className="text-[11px] font-medium tracking-[0.12em] uppercase"
                style={{ color: '#4A6380' }}
              >
                Discover what's inside
              </span>
              <div
                className="fm-scroll-arrow flex items-center justify-center rounded-full"
                style={{
                  width: 36, height: 36,
                  border: '1px solid rgba(0,212,255,0.25)',
                  background: 'rgba(0,212,255,0.05)',
                }}
              >
                <ChevronDown className="w-4 h-4" style={{ color: '#00D4FF', strokeWidth: 2 }} />
              </div>
            </div>
          </div>
        </section>

        <Divider />

        {/* ── SOCIAL PROOF BAR ─────────────────────────────────────────── */}
        <section id="social-proof" className="py-8 px-4 sm:px-6" style={{ background: '#080F1E' }}>
          <div className="max-w-5xl mx-auto text-center">
            <p className="text-sm mb-5 leading-[1.7]" style={{ color: '#8BA3BE' }}>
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
                  className="inline-flex items-center text-[11px] font-medium px-4 py-2 rounded-md"
                  style={{
                    background: 'rgba(0,212,255,0.08)',
                    border: '1px solid rgba(0,212,255,0.25)',
                    color: '#8BA3BE',
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        <Divider />

        {/* ── FEATURES ─────────────────────────────────────────────────── */}
        <section id="features-section" className="py-16 sm:py-20 px-4 sm:px-6" style={{ background: '#050D1A' }}>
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
                <span style={{ color: '#00D4FF' }}>Nothing You Don't.</span>
              </h2>
              <p className="text-base sm:text-lg max-w-2xl mx-auto leading-[1.7]" style={{ color: '#8BA3BE' }}>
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
                  className="relative rounded-xl p-6 group"
                  style={{
                    background: 'linear-gradient(135deg, #0D1929 0%, #080F1E 100%)',
                    borderLeft: '3px solid #00D4FF',
                    borderTop: '1px solid rgba(0,212,255,0.1)',
                    borderRight: '1px solid rgba(0,212,255,0.05)',
                    borderBottom: '1px solid rgba(0,212,255,0.05)',
                    transition: 'box-shadow 0.3s ease',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 0 24px rgba(0,212,255,0.12)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                  }}
                >
                  {badge && (
                    <span
                      className="absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: 'rgba(0,212,255,0.15)',
                        color: '#00D4FF',
                        border: '1px solid rgba(0,212,255,0.4)',
                      }}
                    >
                      {badge}
                    </span>
                  )}
                  <Icon className="w-9 h-9 mb-4" style={{ color: '#00D4FF' }} />
                  <h3 className="font-bold text-lg text-white mb-3 leading-snug">{title}</h3>
                  <p className="text-sm leading-[1.7]" style={{ color: '#8BA3BE' }}>{description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <Divider />

        {/* ── STATS ────────────────────────────────────────────────────── */}
        <section
          className="py-16 sm:py-20 px-4 sm:px-6"
          style={{ background: 'linear-gradient(135deg, #050D1A 0%, #0A1A2E 100%)' }}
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
                <span style={{ color: '#00D4FF' }}>Serious About Growth</span>
              </h2>
              <p className="text-base leading-[1.7]" style={{ color: '#8BA3BE' }}>
                Numbers that matter to your operation.
              </p>
            </motion.div>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {[
                { value: '30%',    label: 'Fuel cost reduction on mountain routes with 3D routing' },
                { value: '< 5 min', label: 'Average time from signup to first live shipment' },
                { value: '8',       label: 'Languages supported across the full platform' },
                { value: '$0',      label: 'Extra cost per truck as your fleet grows' },
              ].map(({ value, label }) => (
                <motion.div
                  key={value}
                  variants={fadeUp}
                  className="rounded-xl p-7 text-center"
                  style={{
                    background: 'linear-gradient(135deg, #0D1929 0%, #0A1520 100%)',
                    border: '1px solid rgba(0,212,255,0.2)',
                    boxShadow: '0 0 30px rgba(0,212,255,0.06), inset 0 1px 0 rgba(0,212,255,0.1)',
                  }}
                >
                  <div
                    className="font-extrabold leading-none mb-3"
                    style={{
                      fontSize: 52,
                      fontWeight: 800,
                      color: '#00D4FF',
                      textShadow: '0 0 30px rgba(0,212,255,0.5)',
                    }}
                  >
                    {value}
                  </div>
                  <p className="text-white text-sm leading-[1.6]">{label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <Divider />

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <section className="py-16 sm:py-20 px-4 sm:px-6" style={{ background: '#080F1E' }}>
          <div className="max-w-3xl mx-auto">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
              <p className="text-base leading-[1.7]" style={{ color: '#8BA3BE' }}>
                Everything you need to know before getting started.
              </p>
            </motion.div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.05 }}
                  className="rounded-xl overflow-hidden transition-all duration-200"
                  style={{
                    background: openFaq === i ? '#0A1520' : '#0D1929',
                    border: openFaq === i
                      ? '1px solid rgba(0,212,255,0.25)'
                      : '1px solid rgba(0,212,255,0.08)',
                  }}
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                  >
                    <span className="font-medium text-white text-base">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 flex-shrink-0 transition-transform duration-300 ${
                        openFaq === i ? 'rotate-180' : ''
                      }`}
                      style={{ color: '#00D4FF' }}
                    />
                  </button>
                  {openFaq === i && (
                    <div className="px-6 pb-5">
                      <p
                        className="text-[15px] leading-[1.7] border-l-2 pl-4"
                        style={{ color: '#8BA3BE', borderColor: 'rgba(0,212,255,0.4)' }}
                      >
                        {item.a}
                      </p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <Divider />

        {/* ── PRICING ──────────────────────────────────────────────────── */}
        <section className="py-16 sm:py-20 px-4 sm:px-6" style={{ background: '#050D1A' }}>
          <div className="max-w-6xl mx-auto">
            <div
              className="rounded-xl px-6 py-3 text-center mb-10"
              style={{
                background: 'rgba(0,212,255,0.08)',
                border: '1px solid rgba(0,212,255,0.25)',
              }}
            >
              <p className="text-sm font-semibold" style={{ color: '#00D4FF' }}>
                Every plan includes unlimited trucks &amp; unlimited shipments. Your price never changes as your fleet grows.
              </p>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-3">
              One Flat Price.{' '}
              <span style={{ color: '#00D4FF' }}>Unlimited Fleet.</span>
            </h2>
            <p className="text-center mb-10 text-sm" style={{ color: '#8BA3BE' }}>
              No usage limits. No overages. Just the right features for your fleet.
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="rounded-xl p-5"
                  style={{ background: '#0D1929', ...planBorderStyle(plan) }}
                >
                  {plan.popular && (
                    <span className="block text-[10px] font-bold mb-2" style={{ color: '#00D4FF' }}>
                      ⭐ Most Popular
                    </span>
                  )}
                  <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 my-2">
                    <span className="text-2xl font-bold" style={{ color: planAmountColor(plan) }}>
                      ${plan.price}
                    </span>
                    <span className="text-xs" style={{ color: '#4A6380' }}>/mo</span>
                  </div>
                  <ul className="space-y-1.5 mt-3">
                    {plan.features.map((f) => (
                      <li key={f} className="text-xs flex items-center gap-1.5" style={{ color: '#8BA3BE' }}>
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ background: planDotColor(plan) }}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Trust row */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-5 text-sm mb-8" style={{ color: 'rgba(255,255,255,0.8)' }}>
              {[
                'No credit card to start',
                'Cancel anytime',
                'Price locked — no per-truck fees ever',
              ].map((txt) => (
                <span key={txt} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: '#00D4FF' }} />
                  {txt}
                </span>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => setLocation('/pricing')}
                className="inline-flex items-center gap-2 font-bold px-8 py-3 rounded-full transition-colors"
                style={{ background: '#00C9B1', color: '#050D1A' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#00b39e')}
                onMouseLeave={e => (e.currentTarget.style.background = '#00C9B1')}
              >
                View full pricing →
              </button>
            </div>
          </div>
        </section>

        <Divider />

        {/* ── FINAL CTA ────────────────────────────────────────────────── */}
        <section
          className="relative py-20 px-6 text-center overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #050D1A 0%, #0A1A2E 40%, #051520 100%)' }}
        >
          {/* Radial glow behind headline */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: 0, left: '50%', transform: 'translateX(-50%)',
              width: 600, height: 300,
              background: 'radial-gradient(ellipse, rgba(0,212,255,0.08) 0%, transparent 70%)',
            }}
          />

          <div className="relative max-w-4xl mx-auto">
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
              className="max-w-2xl mx-auto mb-8 text-lg leading-[1.7]"
              style={{ color: 'rgba(255,255,255,0.85)' }}
            >
              FreightMind gives you unlimited trucks, real-time GPS tracking, 3D elevation routing,
              and 8-language support — at one flat price. Your 30-day free trial starts the moment you sign up.
            </motion.p>

            <div className="flex justify-center gap-4 flex-wrap mb-5">
              <button
                onClick={() => setLocation('/login')}
                className="px-8 py-4 rounded-full font-bold text-lg transition-colors"
                style={{
                  background: '#00C9B1', color: '#050D1A',
                  boxShadow: '0 0 20px rgba(0,201,177,0.3)',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#00b39e')}
                onMouseLeave={e => (e.currentTarget.style.background = '#00C9B1')}
              >
                Start Free Trial →
              </button>
              <button
                onClick={() => setLocation('/pricing')}
                className="border-2 border-white/40 px-8 py-4 rounded-full text-white hover:bg-white/10 transition-colors font-medium text-lg"
              >
                View Pricing
              </button>
            </div>

            <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>
              No credit card required · 30-day free trial · Cancel anytime
            </p>

            <div className="flex flex-wrap justify-center gap-6 text-sm" style={{ color: '#4A6380' }}>
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4" style={{ color: '#00D4FF' }} /> Encrypted &amp; Secure
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4" style={{ color: '#00D4FF' }} /> Wyoming, USA Company
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4" style={{ color: '#00D4FF' }} /> Live in 5 Minutes
              </span>
            </div>
          </div>
        </section>

        <Divider />

        {/* ── FOOTER ───────────────────────────────────────────────────── */}
        <footer className="text-sm py-14 px-6" style={{ background: '#050D1A', color: '#8BA3BE' }}>
          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">

            {/* Col 1 — Brand */}
            <div>
              <h3 className="text-white font-extrabold text-xl mb-4">
                Freight<span style={{ color: '#00C9B1' }}>Mind</span>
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
                  { label: 'Features',       href: '#features-section', isHash: true },
                  { label: 'Pricing',        href: '/pricing',          isHash: false },
                  { label: 'Partners',       href: '/affiliate',        isHash: false },
                  { label: 'Documentation',  href: '/docs',             isHash: false },
                  { label: 'Login',          href: '/login',            isHash: false },
                ].map(({ label, href, isHash }) => (
                  <li key={label}>
                    <button
                      onClick={() => isHash ? handleNav(href) : setLocation(href)}
                      className="text-left transition-colors hover:text-white"
                      style={{ color: '#8BA3BE' }}
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3 — Company */}
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a href="mailto:support@freightmind.co" className="transition-colors hover:text-white" style={{ color: '#8BA3BE' }}>
                    Support
                  </a>
                </li>
                <li>
                  <a href="/privacy" className="transition-colors hover:text-white" style={{ color: '#8BA3BE' }}>Privacy Policy</a>
                </li>
                <li>
                  <a href="/terms" className="transition-colors hover:text-white" style={{ color: '#8BA3BE' }}>Terms of Use</a>
                </li>
              </ul>
            </div>

            {/* Col 4 — Trust */}
            <div>
              <h4 className="text-white font-semibold mb-4">Trust</h4>
              <ul className="space-y-2.5 text-[13px]">
                <li className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#00D4FF' }} />
                  USHTC Wyoming LLC
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#00D4FF' }} />
                  AWS Infrastructure
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#00D4FF' }} />
                  Stripe Payments
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-xs flex-shrink-0" style={{ color: '#00D4FF' }}>✉</span>
                  support@freightmind.co
                </li>
              </ul>
            </div>
          </div>

          <div className="max-w-6xl mx-auto pt-8" style={{ borderTop: '1px solid rgba(0,212,255,0.12)' }}>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-xs" style={{ color: '#4A6380' }}>
                © 2026 FreightMind · USHTC Wyoming LLC. All rights reserved.
              </span>
              <div className="flex gap-6 text-xs" style={{ color: '#4A6380' }}>
                <a
                  href="https://web.facebook.com/profile.php?id=61577620719269"
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >Facebook</a>
                <a
                  href="https://linkedin.com/showcase/freightmind"
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >LinkedIn</a>
                <a
                  href="https://www.instagram.com/freightmind?utm_source=qr&igsh=Z3F6amtlcGV6d3gy"
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >Instagram</a>
              </div>
            </div>
          </div>
        </footer>

        {/* ── STICKY MOBILE CTA BAR ────────────────────────────────────── */}
        {showMobileBar && !mobileBarDismissed && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="sm:hidden fixed bottom-0 left-0 right-0 z-50 px-4 py-3 flex items-center gap-3"
            style={{
              background: 'linear-gradient(90deg, #00A693 0%, #00C9B1 50%, #00A693 100%)',
              boxShadow: '0 -4px 20px rgba(0,201,177,0.2)',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            }}
          >
            <button
              onClick={() => setLocation('/login')}
              className="flex-1 font-bold py-2.5 rounded-full text-sm text-center"
              style={{ background: '#050D1A', color: '#00C9B1' }}
            >
              Start Free Trial — No Card Required
            </button>
            <button
              onClick={dismissMobileBar}
              className="text-xl font-light px-1"
              style={{ color: '#050D1A', opacity: 0.7 }}
              aria-label="Dismiss"
            >
              ×
            </button>
          </motion.div>
        )}

      </div>
    </>
  );
}
