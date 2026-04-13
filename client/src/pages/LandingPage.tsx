import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { Map, FileCheck, Share2, Users } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';

export default function LandingPage() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [mobileBarDismissed, setMobileBarDismissed] = useState(
    () => sessionStorage.getItem('fm_bar_dismissed') === '1'
  );

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 80);
      setShowMobileBar(window.scrollY > 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dismissMobileBar = () => {
    sessionStorage.setItem('fm_bar_dismissed', '1');
    setMobileBarDismissed(true);
  };

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const slideInVariants = {
    hidden: { opacity: 0, x: -60 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans overflow-x-hidden">

      {/* Sticky Nav — appears after 80px scroll */}
      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: isScrolled ? 0 : -60, opacity: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 z-50 bg-[#0f172a]/95 backdrop-blur-sm border-b border-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between"
      >
        <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text font-extrabold text-lg tracking-wide">
          FreightMind
        </span>
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button
            onClick={() => setLocation('/login')}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 rounded-full font-bold text-white text-sm hover:from-cyan-600 hover:to-blue-700 transition-all"
          >
            {t('landing.hero.startFreeTrial')}
          </button>
        </div>
      </motion.div>

      {/* Language Selector - Fixed position (visible when nav not scrolled) */}
      <motion.div
        animate={{ opacity: isScrolled ? 0 : 1, pointerEvents: isScrolled ? 'none' : 'auto' }}
        transition={{ duration: 0.2 }}
        className="fixed top-4 right-4 z-40"
      >
        <LanguageSelector />
      </motion.div>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#0f172a] to-[#1e293b] text-white py-12 sm:py-16 lg:py-20 px-4 sm:px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <motion.div
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex justify-center mb-8"
          >
            <img
              src="/freightmind-landing-logo.png"
              alt="FreightMind - Smart Logistics Management"
              className="h-32 sm:h-40 w-auto object-contain filter brightness-110"
            />
          </motion.div>
          <motion.h1
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 sm:mb-6 tracking-wide leading-tight"
          >
            <span className="text-white block sm:inline">{t('landing.hero.smart')}</span>{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text block sm:inline">
              {t('landing.hero.logistics')}
            </span>{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text block sm:inline">
              {t('landing.hero.management')}
            </span>
          </motion.h1>
          <motion.p
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl max-w-2xl mx-auto text-slate-300 mb-8 leading-relaxed"
          >
            {t('landing.hero.description')}
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex justify-center gap-4 flex-wrap"
          >
            <motion.button
              variants={fadeUpVariants}
              onClick={() => setLocation('/login')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 rounded-full font-bold text-white hover:from-cyan-600 hover:to-blue-700 shadow-lg transition-all hover:scale-105 transform text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.hero.startFreeTrial')} →
            </motion.button>
            <motion.button
              variants={fadeUpVariants}
              onClick={() => {
                const featuresSection = document.querySelector('#features-section');
                featuresSection?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="border-2 border-white px-8 py-4 rounded-full text-white hover:bg-white hover:text-[#0f172a] transition-all hover:scale-105 transform font-medium"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.hero.learnMore')}
            </motion.button>
          </motion.div>
          <motion.p
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.5 }}
            className="mt-4 text-sm text-slate-400"
          >
            {t('landing.hero.noCreditCard')}
          </motion.p>
        </div>
      </section>

      {/* Social Proof Trust Bar */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="bg-[#1e293b] border-y border-gray-700/50 py-4 px-4 sm:px-6"
      >
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-sm text-slate-300">
          <span className="font-medium">
            🚀 {t('landing.socialProof.earlyAccess')}
          </span>
          <div className="flex items-center gap-5 text-slate-400">
            <span>🔒 {t('landing.socialProof.secure')}</span>
            <span>🌍 {t('landing.socialProof.multiCurrency')}</span>
            <span>📱 {t('landing.socialProof.mobileApp')}</span>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features-section" className="bg-[#111827] text-white py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto text-center">
          <motion.h2
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 tracking-wide"
          >
            {t('landing.features.title')}{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
              {t('landing.features.ai')}
            </span>
          </motion.h2>
          <motion.p
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 max-w-2xl mx-auto mb-8 sm:mb-12 text-base sm:text-lg px-4"
          >
            {t('landing.features.description')} The only platform combining AI route optimization with real terrain elevation data — designed for Morocco, MENA, Spain and France.
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto"
          >
            <motion.div
              variants={fadeUpVariants}
              className="bg-[#1f2937] p-6 sm:p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all border border-gray-700 hover:border-cyan-500/50 group"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                className="text-4xl sm:text-5xl mb-4"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Map className="w-10 h-10 sm:w-12 sm:h-12 mx-auto" />
              </motion.div>
              <h3 className="font-bold text-lg sm:text-xl mb-3 text-white">AI 3D Route Optimization</h3>
              <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
                The only logistics AI that thinks in 3D. Our engine factors real-time traffic, weather AND terrain elevation data — cutting fuel costs by up to 30% on mountainous routes. Built for Atlas, Pyrenees, Sierra Nevada and beyond.
              </p>
            </motion.div>
            <motion.div
              variants={fadeUpVariants}
              className="bg-[#1f2937] p-6 sm:p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all border border-gray-700 hover:border-cyan-500/50 group"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                className="text-4xl sm:text-5xl mb-4"
                whileHover={{ scale: 1.1, rotate: -5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Users className="w-10 h-10 sm:w-12 sm:h-12 mx-auto" />
              </motion.div>
              <h3 className="font-bold text-lg sm:text-xl mb-3 text-white">Customer Management</h3>
              <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
                Comprehensive CRM system to manage customers, track interactions, and maintain detailed contact information for efficient relationship management.
              </p>
            </motion.div>
            <motion.div
              variants={fadeUpVariants}
              className="bg-[#1f2937] p-6 sm:p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all border border-gray-700 hover:border-cyan-500/50 group"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                className="text-4xl sm:text-5xl mb-4"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <FileCheck className="w-10 h-10 sm:w-12 sm:h-12 mx-auto" />
              </motion.div>
              <h3 className="font-bold text-lg sm:text-xl mb-3 text-white">{t('landing.features.documentation.title')}</h3>
              <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
                Generate shipping labels, customs forms and cross-border compliance documents automatically — adapted to each destination country's regulations. One click, zero errors.
              </p>
            </motion.div>
            <motion.div
              variants={fadeUpVariants}
              className="bg-[#1f2937] p-6 sm:p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all border border-gray-700 hover:border-cyan-500/50 group"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                className="text-4xl sm:text-5xl mb-4"
                whileHover={{ scale: 1.1, rotate: -5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Share2 className="w-10 h-10 sm:w-12 sm:h-12 mx-auto" />
              </motion.div>
              <h3 className="font-bold text-xl mb-3 text-white">{t('landing.features.bookingSharing.title')}</h3>
              <p className="text-slate-400 leading-relaxed">
                Share your load availability directly to Facebook, LinkedIn and X in one click. Turn your fleet into a live marketplace and fill empty trucks faster.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-[#0f172a] text-white py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-wide"
          >
            {t('landing.faq.title')}
          </motion.h2>
          <motion.p
            variants={fadeUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-center mb-12 text-lg"
          >
            {t('landing.faq.subtitle')}
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="space-y-4"
          >
            {[
              {
                questionKey: 'landing.faq.questions.efficiency.question',
                answerKey: 'landing.faq.questions.efficiency.answer'
              },
              {
                questionKey: 'landing.faq.questions.roi.question',
                answerKey: 'landing.faq.questions.roi.answer'
              },
              {
                questionKey: 'landing.faq.questions.scalability.question',
                answerKey: 'landing.faq.questions.scalability.answer'
              },
              {
                questionKey: 'landing.faq.questions.implementation.question',
                answerKey: 'landing.faq.questions.implementation.answer'
              },
              {
                questionKey: 'landing.faq.questions.analytics.question',
                answerKey: 'landing.faq.questions.analytics.answer'
              },
              {
                questionKey: 'landing.faq.questions.automation.question',
                answerKey: 'landing.faq.questions.automation.answer'
              },
              {
                questionKey: 'landing.faq.questions.modes.question',
                answerKey: 'landing.faq.questions.modes.answer'
              },
              {
                questionKey: 'landing.faq.questions.warehouse.question',
                answerKey: 'landing.faq.questions.warehouse.answer'
              },
              {
                questionKey: 'landing.faq.questions.mobile.question',
                answerKey: 'landing.faq.questions.mobile.answer'
              },
              {
                questionKey: 'landing.faq.questions.pricing.question',
                answerKey: 'landing.faq.questions.pricing.answer'
              }
            ].map((faq, i) => (
              <motion.details
                key={i}
                variants={fadeUpVariants}
                className="bg-[#1f2937] p-6 rounded-xl border border-gray-700 hover:border-cyan-500/30 transition-all group"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <summary className="cursor-pointer text-lg font-medium text-white hover:text-cyan-400 transition-colors flex items-center justify-between">
                  {t(faq.questionKey)}
                  <motion.span
                    className="ml-4 text-cyan-500"
                    animate={{ rotate: 0 }}
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.3 }}
                  >
                    ▼
                  </motion.span>
                </summary>
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.3 }}
                  className="text-slate-400 mt-4 leading-relaxed pl-4 border-l-2 border-cyan-500/30"
                >
                  {t(faq.answerKey)}
                </motion.p>
              </motion.details>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="bg-[#0F172A] py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-[#0EA5E9]/20 to-[#F97316]/10 border border-[#0EA5E9]/20 rounded-xl px-6 py-3 text-center mb-10">
            <p className="text-[#0EA5E9] text-sm font-semibold">
              All plans — unlimited trucks & shipments. Pay only for the features you need.
            </p>
          </div>
          <h2 className="text-3xl font-bold text-white text-center mb-3">Simple, Feature-Based Pricing</h2>
          <p className="text-slate-400 text-center mb-10 text-sm">No usage limits. No overages. Just the right features for your fleet.</p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { name: "Starter", price: 49, color: "slate", features: ["Basic route optimization", "Mobile app", "Standard dashboard"] },
              { name: "Pro", price: 99, color: "teal", features: ["3D Elevation + weather", "CRM (500 customers)", "Priority support"], popular: true },
              { name: "Business", price: 199, color: "orange", features: ["AI predictive engine", "Full API + webhooks", "8 languages"] },
              { name: "Enterprise", price: 499, color: "gold", features: ["White label", "Dedicated manager", "99.9% SLA"], contact: true },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`bg-slate-900 rounded-xl p-5 border ${
                  plan.popular ? "border-[#0EA5E9] shadow-[0_0_20px_rgba(14,165,233,0.15)]" :
                  plan.color === "gold" ? "border-[#F59E0B]/30" :
                  plan.color === "orange" ? "border-[#F97316]/30" :
                  "border-slate-700"
                }`}
              >
                {plan.popular && (
                  <span className="block text-xs font-bold text-[#0EA5E9] mb-2">⭐ Most Popular</span>
                )}
                <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                <div className="flex items-baseline gap-1 my-2">
                  {plan.contact ? (
                    <span className="text-slate-300 text-sm font-semibold">from $499/mo</span>
                  ) : (
                    <>
                      <span className={`text-2xl font-bold ${
                        plan.popular ? "text-[#0EA5E9]" :
                        plan.color === "orange" ? "text-[#F97316]" :
                        plan.color === "gold" ? "text-[#F59E0B]" :
                        "text-white"
                      }`}>${plan.price}</span>
                      <span className="text-slate-500 text-xs">/mo</span>
                    </>
                  )}
                </div>
                <ul className="space-y-1.5 mt-3">
                  {plan.features.map((f) => (
                    <li key={f} className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        plan.popular ? "bg-[#0EA5E9]" :
                        plan.color === "orange" ? "bg-[#F97316]" :
                        plan.color === "gold" ? "bg-[#F59E0B]" :
                        "bg-slate-500"
                      }`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => setLocation('/pricing')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0EA5E9] to-[#0284c7] text-white px-8 py-3 rounded-full font-semibold hover:from-[#0284c7] hover:to-[#0369a1] transition-all"
            >
              View full pricing →
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
        className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-20 px-6 text-center"
      >
        <div className="max-w-4xl mx-auto">
          <motion.h2
            variants={fadeUpVariants}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 tracking-wide"
          >
            {t('landing.cta.title')}
          </motion.h2>
          <motion.p
            variants={fadeUpVariants}
            className="max-w-2xl mx-auto text-white/90 mb-8 text-lg leading-relaxed"
          >
            {t('landing.cta.description')}
          </motion.p>
          <motion.div
            variants={staggerContainer}
            className="flex justify-center gap-4 flex-wrap"
          >
            <motion.button
              variants={fadeUpVariants}
              onClick={() => setLocation('/login')}
              className="bg-white text-blue-700 px-8 py-4 rounded-full font-bold hover:bg-blue-50 shadow-lg transition-all hover:scale-105 transform text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.cta.startTrial')} →
            </motion.button>
            <motion.button
              variants={fadeUpVariants}
              onClick={() => setLocation('/pricing')}
              className="border-2 border-white px-8 py-4 rounded-full text-white hover:bg-white/10 transition-all hover:scale-105 transform font-medium text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.cta.viewPricing')}
            </motion.button>
          </motion.div>
          <motion.p
            variants={fadeUpVariants}
            className="mt-5 text-white/70 text-sm"
          >
            {t('landing.hero.noCreditCard')}
          </motion.p>
        </div>
      </motion.section>

      {/* Footer Section */}
      <motion.footer
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
        className="bg-[#0e0e10] text-slate-400 text-sm py-12 px-6"
      >
        <div className="max-w-6xl mx-auto grid sm:grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div variants={slideInVariants} className="space-y-4">
            <h3 className="text-white text-xl font-bold mb-4 tracking-wide">
              <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
                {t('landing.footer.company.title')}
              </span>
            </h3>
            <p className="leading-relaxed max-w-sm">
              {t('landing.footer.company.description')}
            </p>
            <div className="space-y-2">
              <p className="text-xs">
                <span className="text-slate-300">{t('landing.footer.company.email')}:</span> support@freightmind.co
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={fadeUpVariants}
          className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-800"
        >
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>{t('landing.footer.copyright')}</span>
              <span className="hidden sm:inline">·</span>
              <a href="/privacy" className="hover:text-cyan-400 transition-colors underline underline-offset-2">{t('landing.footer.legal.privacy')}</a>
              <a href="/terms" className="hover:text-cyan-400 transition-colors underline underline-offset-2">{t('landing.footer.legal.terms')}</a>
              <a href="/docs" className="hover:text-cyan-400 transition-colors underline underline-offset-2">Documentation</a>
              <a href="/affiliate" className="hover:text-cyan-400 transition-colors underline underline-offset-2">Become a Partner</a>
            </div>
            <div className="flex gap-6">
              <motion.a
                href="https://web.facebook.com/profile.php?id=61577620719269"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-cyan-400 transition-colors"
                whileHover={{ scale: 1.1, y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {t('landing.footer.social.facebook')}
              </motion.a>
              <motion.a
                href="https://linkedin.com/showcase/freightmind"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-cyan-400 transition-colors"
                whileHover={{ scale: 1.1, y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {t('landing.footer.social.linkedin')}
              </motion.a>
              <motion.a
                href="https://www.instagram.com/freightmind?utm_source=qr&igsh=Z3F6amtlcGV6d3gy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-cyan-400 transition-colors"
                whileHover={{ scale: 1.1, y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {t('landing.footer.social.github')}
              </motion.a>
            </div>
          </div>
        </motion.div>
      </motion.footer>

      {/* Sticky Mobile Bottom Bar */}
      {showMobileBar && !mobileBarDismissed && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0f172a] border-t border-gray-700 px-4 py-3 flex items-center gap-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            onClick={() => setLocation('/login')}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 py-3 rounded-full font-bold text-white text-sm hover:from-cyan-600 hover:to-blue-700 transition-all"
          >
            {t('landing.stickyBar.cta')}
          </button>
          <button
            onClick={dismissMobileBar}
            className="text-slate-400 hover:text-white transition-colors p-1 text-lg leading-none"
            aria-label="Dismiss"
          >
            ×
          </button>
        </motion.div>
      )}
    </div>
  );
}
