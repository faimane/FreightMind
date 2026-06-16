import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Truck, 
  Boxes, 
  FileText,
  CalendarDays,
  Activity,
  FileCheck,
  LineChart, 
  Brain, 
  CreditCard, 
  Settings, 
  Star,
  Menu,
  X,
  LogOut,
  Lock
} from "lucide-react";
import { hasFeature as planHasFeature } from './lib/pricing';
import { FleetManagement } from './components/FleetManagement';
import { Dashboard } from './components/Dashboard';
import { ContextualAIInsights } from './components/ContextualAIInsights';
import { SubscriptionErrorHandler } from './components/SubscriptionErrorHandler';
import AccountSettingsPage from './pages/AccountSettingsPage';
import { CustomersPageModern } from './components/CustomersPageModern';
import DarkModeToggle from './components/ui/DarkModeToggle';
import { LanguageSelector } from './components/LanguageSelector';
import WarehouseManagementPage from './pages/WarehouseManagementPage';
import BillingPage from './pages/BillingPage';
import SubscriptionPage from './pages/SubscriptionPage';
import SubscriptionWelcomePage from './pages/SubscriptionWelcomePage';
import PaymentRequiredPage from './pages/PaymentRequiredPage';

// Trial components removed - using new subscription enforcement system
// import ShipmentMapPage from './pages/ShipmentMapPage'; // DISABLED: Tracking feature temporarily disabled
import DocumentManagementPage from './pages/DocumentManagementPage';
import BookingsPage from './pages/BookingsPage';
import BookingFeedPage from './pages/BookingFeedPage';
import ProposalsPage from './pages/ProposalsPage';
import ShipmentManagementPage from './pages/ShipmentManagementPage';
import UIShowcasePage from './pages/UIShowcasePage';
import UIModernizationSummary from './pages/UIModernizationSummary';
import ModalConversionSummary from './pages/ModalConversionSummary';
import PublicBookingFeedPage from './pages/PublicBookingFeedPage';
import PublicBookingDetailPage from './pages/PublicBookingDetailPage';

import ModernFooter from './components/ModernFooter';
import TermsOfUsePage from './pages/TermsOfUsePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import ContactPage from './pages/ContactPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
const DriverApp = React.lazy(() => import('./pages/DriverApp'));
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DocsPage from './pages/DocsPage';
import AffiliateDashboard from './pages/AffiliateDashboard';
import AffiliateApply from './pages/AffiliateApply';
import AffiliateLoginPage from './pages/AffiliateLoginPage';
import AdminAffiliates from './pages/AdminAffiliates';
import { Route, Switch, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

// Referral tracking: when user lands with ?ref=CODE, call the track endpoint
// so the server can set the fm_ref httpOnly cookie before checkout.
function useReferralTracking() {
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref') || params.get('affiliate');
    if (!ref) return;
    fetch(`/api/affiliate/track?ref=${encodeURIComponent(ref)}`, { credentials: 'include' }).catch(() => {});
  }, []);
}

// QueryClient is now imported from @/lib/queryClient with proper default query function

function BottomNav() {
  const [location, setLocation] = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { label: t('navigation.shipments'), icon: <Package size={22} />, path: '/shipments' },
    { label: t('navigation.fleet'), icon: <Truck size={22} />, path: '/fleet' },
    { label: t('navigation.dashboard'), icon: <LayoutDashboard size={22} />, path: '/' },
    { label: t('navigation.bookings'), icon: <CalendarDays size={22} />, path: '/bookings' },
    { label: t('navigation.settings'), icon: <Settings size={22} />, path: '/settings' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 z-40 flex items-stretch safe-area-bottom" style={{ backgroundColor: 'var(--theme-nav)', borderTop: '1px solid var(--theme-border)' }}>
      {navItems.map((item) => {
        const isActive = item.path === '/' ? location === '/' : location.startsWith(item.path);
        return (
          <button
            key={item.path}
            onClick={() => setLocation(item.path)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              isActive
                ? 'text-[var(--theme-accent)]'
                : 'text-[var(--theme-text-body)] hover:text-[var(--theme-text)]'
            }`}
            aria-label={item.label}
          >
            <span className={`transition-transform ${isActive ? 'scale-110' : ''}`}>{item.icon}</span>
            <span className="text-[10px] font-medium leading-none truncate max-w-[56px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function ResponsiveSidebar({ isMobileMenuOpen, setIsMobileMenuOpen }: { isMobileMenuOpen: boolean; setIsMobileMenuOpen: (v: boolean) => void }) {
  const [location, setLocation] = useLocation();
  const { t } = useTranslation();
  const { logout, user } = useAuth();

  const userPlan: string = (user as any)?.subscriptionPlan || 'starter';

  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const menu: Array<{ label: string; icon: React.ReactNode; path: string; color?: string; feature?: string }> = [
    { label: t('navigation.dashboard'), icon: <LayoutDashboard size={20} />, path: "/" },
    { label: t('navigation.recommendations'), icon: <Brain size={20} />, path: "/contextual-insights", color: "text-purple-600", feature: "ai_predictive" },
    { label: t('navigation.shipments'), icon: <Package size={20} />, path: "/shipments" },
    { label: t('navigation.bookings'), icon: <CalendarDays size={20} />, path: "/bookings" },
    { label: t('navigation.bookingFeed'), icon: <Activity size={20} />, path: "/booking-feed" },
    { label: t('navigation.customers'), icon: <Users size={20} />, path: "/customers", feature: "crm" },
    { label: t('navigation.fleet'), icon: <Truck size={20} />, path: "/fleet" },
    { label: t('navigation.warehouses'), icon: <Boxes size={20} />, path: "/warehouses" },
    { label: t('navigation.documents'), icon: <FileText size={20} />, path: "/documents" },
  ];

  const accountMenu = [
    { label: t('navigation.billing'), icon: <CreditCard size={20} />, path: "/billing", color: "text-green-600" },
    { label: t('navigation.subscription'), icon: <Star size={20} />, path: "/subscription", color: "text-blue-600" },
    { label: t('navigation.settings'), icon: <Settings size={20} />, path: "/settings", color: "text-gray-600" },
  ];

  const handleNavClick = (path: string) => {
    setLocation(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-60 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar — mobile: full-width drawer, tablet: icon-only (w-14), desktop: full (w-64) */}
      <aside
        className={`
          shadow-xl z-50
          fixed top-16 left-0 h-[calc(100vh-4rem)] overflow-y-auto
          transition-all duration-300 ease-in-out
          w-64 p-4
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:w-14 md:p-2
          lg:w-64 lg:p-4
        `}
        style={{ backgroundColor: 'var(--theme-nav)', borderRight: '1px solid var(--theme-border)' }}
      >
        <nav className="space-y-1">
          {/* Main Menu */}
          {menu.map((item) => {
            const isLocked = item.feature
              ? !['admin'].includes((user as any)?.role ?? '') && !planHasFeature(userPlan, item.feature as any)
              : false;
            const isActive = item.path === '/' ? location === '/' : location === item.path;

            return (
              <div
                key={item.label}
                onClick={() => isLocked ? handleNavClick('/pricing') : handleNavClick(item.path)}
                title={item.label}
                className={`flex items-center gap-3 px-2 py-2.5 rounded-xl transition-all cursor-pointer group md:justify-center lg:justify-start md:px-2 lg:px-4 ${
                  isLocked
                    ? 'text-[var(--theme-text-muted)] opacity-60 hover:bg-[var(--theme-card)]'
                    : isActive
                      ? 'bg-[var(--theme-card)] text-[var(--theme-text)] shadow-lg border border-[var(--theme-border)]'
                      : 'text-[var(--theme-text-body)] hover:bg-[var(--theme-card)] hover:text-[var(--theme-text)]'
                }`}
              >
                <div className={`flex-shrink-0 group-hover:scale-110 transition-transform ${
                  isLocked ? 'text-[var(--theme-text-muted)]' : isActive ? 'text-[var(--theme-accent)]' : 'text-[var(--theme-cta)] group-hover:text-[var(--theme-accent)]'
                }`}>
                  {item.icon}
                </div>
                <span className="font-medium text-sm flex-1 hidden lg:block truncate">{item.label}</span>
                {isLocked && <Lock size={12} className="text-gray-400 dark:text-gray-600 flex-shrink-0 hidden lg:block" />}
              </div>
            );
          })}

          {/* Account Section */}
          <div className="mt-4 mb-1 text-xs tracking-widest px-2 hidden lg:block" style={{ color: 'var(--theme-text-muted)' }}>{t('navigation.accountSection')}</div>
          <div className="mt-4 mb-1 border-t border-[var(--theme-border)] lg:hidden" />
          {accountMenu.map((item) => {
            const isActive = location === item.path;
            return (
              <div
                key={item.label}
                onClick={() => handleNavClick(item.path)}
                title={item.label}
                className={`flex items-center gap-3 px-2 py-2.5 rounded-xl transition-all cursor-pointer group md:justify-center lg:justify-start md:px-2 lg:px-4 ${
                  isActive
                    ? 'bg-[var(--theme-card)] text-[var(--theme-text)] shadow-lg border border-[var(--theme-border)]'
                    : 'text-[var(--theme-text-body)] hover:bg-[var(--theme-card)] hover:text-[var(--theme-text)]'
                }`}
              >
                <div className={`flex-shrink-0 group-hover:scale-110 transition-transform ${
                  isActive ? 'text-[var(--theme-accent)]' : item.color
                }`}>
                  {item.icon}
                </div>
                <span className="font-medium text-sm hidden lg:block truncate">{item.label}</span>
              </div>
            );
          })}

          {/* Logout Button */}
          <div className="mt-4 pt-3 border-t border-[var(--theme-border)]">
            <div
              onClick={async () => {
                try {
                  setIsMobileMenuOpen(false);
                  await logout();
                } catch (error) {
                  console.error('Logout error:', error);
                  window.location.replace('/');
                }
              }}
              title={t('navigation.logout')}
              className="flex items-center gap-3 px-2 py-2.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all cursor-pointer group text-red-600 dark:text-red-400 md:justify-center lg:justify-start md:px-2 lg:px-4"
            >
              <div className="flex-shrink-0 group-hover:scale-110 transition-transform">
                <LogOut size={20} />
              </div>
              <span className="font-medium text-sm hidden lg:block">{t('navigation.logout')}</span>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  React.useEffect(() => {
    if (user && (user as any).role !== 'admin') {
      toast({ title: 'Access denied', description: 'This page is restricted to administrators.', variant: 'destructive' });
      setLocation('/');
    }
  }, [user]);

  if (!user) return null;
  if ((user as any).role !== 'admin') return null;
  return <Component />;
}

function FreightMindAuthenticatedApp({ user }: { user: any }) {
  const { logout } = useAuth();
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useTheme();

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ backgroundColor: 'var(--theme-bg)' }}>
      {/* Top Navigation - Responsive */}
      <div className="fixed top-0 w-full shadow-md z-50" style={{ backgroundColor: 'var(--theme-nav)', borderBottom: '1px solid var(--theme-border)' }}>
        <div className="px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Hamburger — mobile only, inside header */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden w-11 h-11 flex items-center justify-center rounded-lg hover:bg-[var(--theme-card)] transition-colors"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen
                  ? <X size={20} className="text-[var(--theme-text-body)]" />
                  : <Menu size={20} className="text-[var(--theme-text-body)]" />}
              </button>
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
                FreightMind
              </h1>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <LanguageSelector />
              <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
              <DarkModeToggle />
              <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.fullName?.charAt(0) || 'U'}
                  </span>
                </div>
                <span className="text-sm text-[var(--theme-text-body)] hidden md:block">
                  {user?.fullName || 'Demo User'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex pt-16">
        <ResponsiveSidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />

        {/* Main Content — responsive left-margin & bottom padding for bottom nav */}
        <main className="flex-1 ml-0 md:ml-14 lg:ml-64 p-4 sm:p-6 w-full min-w-0 pb-20 md:pb-6">

          <div className="max-w-full mx-auto">
            <Switch>
              <Route path="/shipments" component={ShipmentManagementPage} />
              <Route path="/bookings" component={BookingsPage} />
              <Route path="/booking-feed" component={BookingFeedPage} />
              <Route path="/proposals" component={() => <AdminRoute component={ProposalsPage} />} />
              <Route path="/customers" component={CustomersPageModern} />
              <Route path="/fleet" component={FleetManagement} />
              <Route path="/warehouses" component={WarehouseManagementPage} />
              <Route path="/documents" component={DocumentManagementPage} />

              <Route path="/billing" component={BillingPage} />
              <Route path="/subscription/welcome" component={SubscriptionWelcomePage} />
              <Route path="/subscription" component={SubscriptionPage} />
              <Route path="/payment-required" component={PaymentRequiredPage} />

              <Route path="/contextual-insights" component={ContextualAIInsights} />
              <Route path="/settings" component={AccountSettingsPage} />
              <Route path="/ui-showcase" component={UIShowcasePage} />
              <Route path="/ui-modernization" component={UIModernizationSummary} />
              <Route path="/modal-conversion" component={ModalConversionSummary} />

              <Route path="/admin/affiliates" component={AdminAffiliates} />

              <Route path="/landing" component={LandingPage} />
              <Route path="/" component={Dashboard} />
            </Switch>
          </div>
        </main>
      </div>

      {/* Bottom navigation — mobile only */}
      <BottomNav />
    </div>
  );
}

export function FreightMindApp() {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  useTheme();
  useReferralTracking();

  // Track page views with Meta Pixel on every route change
  React.useEffect(() => {
    if (typeof (window as any).fbq === 'function') {
      const eventId = `pv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      (window as any).fbq('track', 'PageView', {}, { eventID: eventId });
    }
  }, [location]);

  // When user logs in, re-init Pixel with hashed user data for better match rates
  React.useEffect(() => {
    if (!user || typeof (window as any).fbq !== 'function') return;

    const sha256 = async (str: string): Promise<string> => {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    (async () => {
      const nameParts = (user.fullName || '').trim().split(/\s+/);
      const fn = nameParts[0]?.toLowerCase() || '';
      const ln = nameParts.slice(1).join(' ').toLowerCase() || '';
      const em = (user.email || '').trim().toLowerCase();

      const userData: Record<string, string> = {};
      if (em)  userData.em = await sha256(em);
      if (fn)  userData.fn = await sha256(fn);
      if (ln)  userData.ln = await sha256(ln);

      (window as any).fbq('init', '2202376563842579', userData);
    })();
  }, [user?.id]);

  // Check for trial expiration and redirect if needed
  React.useEffect(() => {
    if (!user) return;

    const allowedPaths = ['/payment-required', '/subscription', '/billing', '/logout'];
    if (allowedPaths.includes(location) || location.startsWith('/docs')) return;

    // Case 1: user was on a trial that has now expired
    if (user.isTrial && user.trialEndsAt) {
      const trialEndDate = new Date(user.trialEndsAt);
      const now = new Date();
      if (now > trialEndDate && !user.isSubscribed) {
        setLocation('/pricing');
        return;
      }
    }

    // Case 2: user has no trial and no active subscription
    if (!user.isTrial && !user.isSubscribed && user.role !== 'admin') {
      // Affiliate-referred users go to /billing (pre-qualified, annual plan highlighted)
      // Everyone else goes to /pricing
      const dest = (user as any).acquisitionSource === 'affiliate' ? '/billing' : '/pricing';
      setLocation(dest);
    }
  }, [user, location, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D4FF] mx-auto"></div>
          <p className="mt-4 text-[var(--theme-text-body)]">Loading FreightMind...</p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users to landing page
  if (!user) {
    return (
      <div className="overflow-x-hidden">
        <Switch>
          <Route path="/welcome" component={LandingPage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/forgot-password" component={ForgotPasswordPage} />
          <Route path="/reset-password" component={ResetPasswordPage} />
          <Route path="/terms" component={TermsOfUsePage} />
          <Route path="/privacy" component={PrivacyPolicyPage} />
          <Route path="/refund-policy" component={RefundPolicyPage} />
          <Route path="/contact" component={ContactPage} />
          <Route path="/features" component={FeaturesPage} />
          <Route path="/pricing" component={PricingPage} />
          
          {/* Public booking pages - accessible without authentication */}
          <Route path="/feed" component={PublicBookingFeedPage} />
          <Route path="/feed/:slug" component={PublicBookingDetailPage} />
          <Route path="/public/booking/:id" component={PublicBookingDetailPage} />
          <Route path="/public/bookings" component={PublicBookingFeedPage} />

          {/* Subscription pages accessible even when session is missing (e.g. CloudFront drops cookie) */}
          <Route path="/subscription" component={SubscriptionPage} />
          <Route path="/payment-required" component={PaymentRequiredPage} />

          {/* Docs — public, no auth required */}
          <Route path="/docs/:section/:page" component={DocsPage} />
          <Route path="/docs" component={DocsPage} />

          {/* Driver app — public, token-based auth, no login required */}
          <Route path="/driver" component={() => (
            <React.Suspense fallback={<div className="flex items-center justify-center h-screen" style={{ background: '#0B1629', color: '#fff' }}>Loading Driver App...</div>}>
              <DriverApp />
            </React.Suspense>
          )} />

          {/* Affiliate pages — completely public, standalone auth (NOT connected to app auth) */}
          <Route path="/affiliate/login" component={AffiliateLoginPage} />
          <Route path="/affiliate/apply" component={AffiliateApply} />
          <Route path="/affiliate/dashboard" component={AffiliateDashboard} />
          <Route path="/affiliate" component={AffiliateApply} />

          {/* Redirect all other paths to landing page when not authenticated */}
          <Route path="/" component={LandingPage} />
          <Route component={() => {
            setLocation('/welcome');
            return null;
          }} />
        </Switch>
      </div>
    );
  }

  // Docs renders full-screen — outside the authenticated app shell
  if (location.startsWith('/docs')) {
    return <DocsPage />;
  }

  // Pricing renders full-screen — no sidebar/navbar for clean checkout experience
  if (location === '/pricing') {
    return <PricingPage />;
  }

  // Driver app renders full-screen — standalone PWA interface for drivers
  // Lazy-loaded so any error in DriverApp.tsx doesn't crash the main app
  if (location.startsWith('/driver')) {
    return (
      <React.Suspense fallback={<div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading Driver App...</div>}>
        <DriverApp />
      </React.Suspense>
    );
  }

  // Affiliate pages render full-screen (no sidebar/navbar)
  // These are completely separate from app auth — affiliates are NOT app users
  if (location.startsWith('/affiliate')) {
    if (location === '/affiliate' || location.startsWith('/affiliate/apply')) return <AffiliateApply />;
    if (location.startsWith('/affiliate/login')) return <AffiliateLoginPage />;
    if (location.startsWith('/affiliate/dashboard')) return <AffiliateDashboard />;
    return <AffiliateApply />;
  }

  return (
    <FreightMindAuthenticatedApp user={user} />
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SubscriptionErrorHandler />
      <FreightMindApp />
    </QueryClientProvider>
  );
}