/**
 * FreightMind Documentation Site
 * Route: /docs  and  /docs/:section/:page
 * Uses wouter for routing, inline styles for brand design, Tailwind for layout
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation } from 'wouter';

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const C = {
  navy:      '#0B1629',
  navyLight: '#112240',
  navyMid:   '#1a3358',
  teal:      '#00C9B1',
  orange:    '#FF6B35',
  text:      '#E8F0FE',
  muted:     '#7A9CC0',
  border:    'rgba(0,201,177,0.15)',
} as const;

const F = {
  heading: "'Syne', sans-serif",
  body:    "'DM Sans', sans-serif",
  mono:    "'JetBrains Mono', monospace",
} as const;

// ─── Font injection ────────────────────────────────────────────────────────────
function useFonts() {
  useEffect(() => {
    const id = 'fm-docs-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&family=JetBrains+Mono:wght@400&display=swap';
    document.head.appendChild(link);
  }, []);
}

// ─── Content helpers ──────────────────────────────────────────────────────────
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 style={{
    fontFamily: F.heading, fontWeight: 700, fontSize: '1.25rem',
    color: C.teal, marginTop: '2rem', marginBottom: '0.75rem',
    paddingBottom: '0.5rem', borderBottom: `1px solid ${C.border}`,
  }}>{children}</h2>
);

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 style={{
    fontFamily: F.heading, fontWeight: 600, fontSize: '1.05rem',
    color: C.orange, marginTop: '1.5rem', marginBottom: '0.5rem',
  }}>{children}</h3>
);

const UL = ({ items }: { items: React.ReactNode[] }) => (
  <ul style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0' }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.45rem', alignItems: 'flex-start' }}>
        <span style={{ color: C.teal, fontWeight: 700, flexShrink: 0, marginTop: '0.05rem' }}>›</span>
        <span style={{ color: C.text, fontFamily: F.body, fontSize: '0.95rem', lineHeight: 1.6 }}>{item}</span>
      </li>
    ))}
  </ul>
);

const OL = ({ items }: { items: React.ReactNode[] }) => (
  <ol style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0' }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.6rem', alignItems: 'flex-start' }}>
        <span style={{
          flexShrink: 0, width: '1.5rem', height: '1.5rem',
          borderRadius: '50%', background: C.teal, color: C.navy,
          fontFamily: F.heading, fontWeight: 700, fontSize: '0.78rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{i + 1}</span>
        <span style={{ color: C.text, fontFamily: F.body, fontSize: '0.95rem', lineHeight: 1.6 }}>{item}</span>
      </li>
    ))}
  </ol>
);

const Code = ({ children }: { children: React.ReactNode }) => (
  <code style={{
    fontFamily: F.mono, fontSize: '0.85em',
    color: C.teal, background: '#07101f',
    padding: '0.1em 0.4em', borderRadius: '4px',
  }}>{children}</code>
);

const CodeBlock = ({ children }: { children: string }) => (
  <pre style={{
    background: '#07101f', borderLeft: `3px solid ${C.teal}`,
    borderRadius: '8px', padding: '1rem 1.2rem',
    fontFamily: F.mono, fontSize: '0.85rem', color: C.teal,
    overflowX: 'auto', margin: '1rem 0',
  }}><code>{children}</code></pre>
);

const Note = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    background: 'rgba(0,201,177,0.07)', border: `1px solid ${C.border}`,
    borderLeft: `3px solid ${C.teal}`, borderRadius: '6px',
    padding: '0.8rem 1rem', margin: '1rem 0',
    color: C.text, fontFamily: F.body, fontSize: '0.9rem',
  }}>💡 {children}</div>
);

const Warn = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    background: 'rgba(255,107,53,0.08)', border: `1px solid rgba(255,107,53,0.25)`,
    borderLeft: `3px solid ${C.orange}`, borderRadius: '6px',
    padding: '0.8rem 1rem', margin: '1rem 0',
    color: C.text, fontFamily: F.body, fontSize: '0.9rem',
  }}>⚠️ {children}</div>
);

const P = ({ children }: { children: React.ReactNode }) => (
  <p style={{ color: C.text, fontFamily: F.body, fontSize: '0.95rem', lineHeight: 1.7, margin: '0.75rem 0' }}>
    {children}
  </p>
);

type Row = string[];
const Table = ({ headers, rows }: { headers: string[]; rows: Row[] }) => (
  <div style={{ overflowX: 'auto', margin: '1rem 0' }}>
    <table style={{ borderCollapse: 'collapse', width: '100%', fontFamily: F.body, fontSize: '0.88rem' }}>
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} style={{
              background: C.navyMid, color: C.teal, padding: '0.6rem 0.9rem',
              textAlign: 'left', fontFamily: F.heading, fontWeight: 700,
              border: `1px solid ${C.border}`,
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri} style={{ background: ri % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
            {row.map((cell, ci) => (
              <td key={ci} style={{
                padding: '0.55rem 0.9rem', color: C.text,
                border: `1px solid ${C.border}`, verticalAlign: 'top',
              }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const PlanCard = ({
  name, price, badge, includes, excludes,
}: {
  name: string; price: string; badge?: string;
  includes: string[]; excludes: string[];
}) => (
  <div style={{
    background: C.navyLight, borderRadius: '12px',
    border: badge ? `2px solid ${C.teal}` : `1px solid ${C.border}`,
    padding: '1.5rem', marginBottom: '1.25rem', position: 'relative',
  }}>
    {badge && (
      <span style={{
        position: 'absolute', top: '-12px', left: '1rem',
        background: C.teal, color: C.navy, fontFamily: F.heading,
        fontWeight: 700, fontSize: '0.72rem', padding: '0.2rem 0.7rem',
        borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>{badge}</span>
    )}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1rem' }}>
      <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.1rem', color: C.text, margin: 0 }}>{name}</h3>
      <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.5rem', color: C.teal }}>{price}</span>
    </div>
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: '0.8rem', color: C.muted, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Included</div>
      <UL items={includes} />
    </div>
    {excludes.length > 0 && (
      <div>
        <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: '0.8rem', color: C.muted, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Not included</div>
        <UL items={excludes.map(e => <span style={{ color: C.muted }}>{e}</span>)} />
      </div>
    )}
    <a href="https://freightmind.co" target="_blank" rel="noopener noreferrer" style={{
      display: 'inline-block', marginTop: '1rem',
      background: C.teal, color: C.navy,
      fontFamily: F.heading, fontWeight: 700, fontSize: '0.85rem',
      padding: '0.55rem 1.2rem', borderRadius: '6px', textDecoration: 'none',
    }}>Start 7-Day Free Trial</a>
  </div>
);

// ─── Docs data ─────────────────────────────────────────────────────────────────
interface DocPage {
  id: string;
  title: string;
  sectionId: string;
  headings: string[];
  searchText: string;
  content: () => React.ReactNode;
}
interface DocSection { id: string; label: string; emoji: string; pages: DocPage[]; }

const SECTIONS: DocSection[] = [
  {
    id: 'getting-started', label: 'Getting Started', emoji: '🚀',
    pages: [
      {
        id: 'what-is-freightmind', sectionId: 'getting-started',
        title: 'What is FreightMind',
        headings: ['What FreightMind Does', 'Core Modules', 'Plans & Pricing'],
        searchText: 'ai powered logistics platform road freight operators worldwide route planning elevation analysis fleet management subscription billing analytics google maps elevation api terrain gradients fuel consumption safety eta',
        content: () => (
          <div>
            <P>FreightMind is an AI-powered logistics management platform built for SME transporters, freight forwarders, and logistics operators globally — serving any market where road freight operates across complex terrain.</P>
            <P><strong style={{ color: C.teal }}>"FreightMind turns complex terrain into competitive advantage."</strong> By combining 3D elevation intelligence with real-time traffic and weather data, it delivers route plans that save fuel, protect vehicles, and keep drivers safe — all from a single dashboard.</P>
            <H2>What FreightMind Does</H2>
            <P>FreightMind's core differentiator is the <strong>Elevation Analysis Engine</strong>. It uses the Google Maps Elevation API to sample terrain gradients along every route. A mountainous 200 km route and a flat 200 km route are not the same cost — FreightMind knows the difference.</P>
            <P>Works anywhere Google Maps covers — no region restrictions.</P>
            <H2>Core Modules</H2>
            <UL items={[
              <><strong>Route Planning</strong> — Create and analyze routes with elevation, traffic, and distance data</>,
              <><strong>Elevation Analysis</strong> — Terrain gradient profiling for fuel, safety, and ETA accuracy</>,
              <><strong>Fleet Management</strong> — Vehicle tracking, driver assignment, and dispatch tools</>,
              <><strong>Subscription & Billing</strong> — Plan management and PayPal payment processing</>,
              <><strong>Analytics</strong> — Fleet KPIs, cost analysis, and reporting dashboards</>,
            ]} />
            <H2>Plans & Pricing</H2>
            <P>All plans include a 30-day free trial. No credit card required to start.</P>
            <Table
              headers={['Plan', 'Price', 'Best for']}
              rows={[
                ['Starter', '$49 / month', 'Independent drivers & small fleets'],
                ['Pro', '$99 / month', 'Growing logistics teams'],
                ['Business', '$199 / month', 'Established freight operations'],
                ['Enterprise', '$499 / month', 'Large-scale logistics providers'],
              ]}
            />
            <Note>All prices in USD. Cancel anytime. No credit card required for trial.</Note>
          </div>
        ),
      },
      {
        id: 'quick-start', sectionId: 'getting-started',
        title: 'Quick Start (5 min)',
        headings: ['Before You Begin', 'Setup Steps', 'First Route'],
        searchText: 'register freightmind email password 30 day free trial no credit card paypal depot location new route origin destination analyze elevation dispatch driver browser no installation',
        content: () => (
          <div>
            <P>Get from zero to your first analyzed route in under 5 minutes. No app installation required — FreightMind runs entirely in the browser.</P>
            <H2>Before You Begin</H2>
            <UL items={[
              'A modern web browser — Chrome 90+, Firefox 88+, or Safari 14+',
              'A stable internet connection (required for map tiles and elevation data)',
              'An email address to register',
            ]} />
            <Note>FreightMind works with any address worldwide that Google Maps can resolve.</Note>
            <H2>Setup Steps</H2>
            <OL items={[
              <><strong>Register</strong> at <a href="https://freightmind.co" target="_blank" rel="noopener noreferrer" style={{ color: C.teal }}>freightmind.co</a> with your email + password</>,
              <><strong>Start your 30-day free trial</strong> — no credit card required</>,
              <><strong>Choose a plan</strong> and pay via PayPal when your trial ends</>,
              <><strong>Set your depot location:</strong> Settings → Fleet → Depot</>,
              <><strong>Click "New Route"</strong>, enter origin + destination + optional stops</>,
              <><strong>Click "Analyze Route"</strong> → view elevation profile + map + ETA</>,
              <><strong>Save the route</strong> or dispatch it directly to a driver</>,
            ]} />
            <H2>First Route</H2>
            <P>After logging in, click <Code>New Route</Code> from the dashboard. Enter your starting point and destination — FreightMind accepts any address or coordinates that Google Maps can resolve.</P>
            <P>Once submitted, FreightMind simultaneously fetches:</P>
            <UL items={[
              'The route polyline, total distance, and estimated duration via Google Maps Directions API',
              'The terrain elevation profile via Google Maps Elevation API',
            ]} />
            <P>The result page shows an interactive map, an elevation profile chart, and a route summary card with fuel impact score.</P>
            <Note>No mobile app is required. The entire FreightMind dashboard is fully responsive and works from any modern browser.</Note>
          </div>
        ),
      },
      {
        id: 'system-requirements', sectionId: 'getting-started',
        title: 'System Requirements',
        headings: ['Browser Support', 'Network Requirements', 'Authentication & Security', 'Email Notifications'],
        searchText: 'browser chrome firefox safari internet connection jwt httponly cookie xss postmark resend email mobile responsive language english',
        content: () => (
          <div>
            <P>FreightMind is a fully browser-based platform. No software installation is required on any device.</P>
            <H2>Browser Support</H2>
            <Table
              headers={['Browser', 'Minimum Version']}
              rows={[
                ['Chrome', '90+'],
                ['Firefox', '88+'],
                ['Safari', '14+'],
              ]}
            />
            <P>No mobile app is required. The web dashboard is fully responsive and works on tablets and mobile browsers.</P>
            <P>Interface language: <strong>English</strong>. Additional languages are planned for future releases.</P>
            <H2>Network Requirements</H2>
            <UL items={[
              'A stable internet connection is required for Google Maps tile loading and real-time elevation data fetching',
              'Corporate firewalls should whitelist Google Maps tile servers for map display',
            ]} />
            <H2>Authentication & Security</H2>
            <UL items={[
              <>Authentication uses JWT tokens stored in <Code>httpOnly</Code> cookies — not <Code>localStorage</Code>. This prevents XSS token theft.</>,
              'Sessions are validated server-side on every request',
              <>Cookies are configured with <Code>SameSite=None; Secure</Code> for compatibility across all FreightMind services</>,
            ]} />
            <Note>Because FreightMind uses httpOnly cookies, your browser must allow cookies for freightmind.co. If sessions are lost after refresh, check your browser's third-party cookie settings.</Note>
            <H2>Email Notifications</H2>
            <UL items={[
              'FreightMind sends account and transactional emails using enterprise-grade email delivery infrastructure',
              'Check your spam folder if you do not receive the welcome or reset email',
            ]} />
          </div>
        ),
      },
    ],
  },

  {
    id: 'route-planning', label: 'Route Planning', emoji: '🗺️',
    pages: [
      {
        id: 'creating-a-route', sectionId: 'route-planning',
        title: 'Creating a Route',
        headings: ['Route Form Fields', 'What Happens on Submit', 'Saving Routes'],
        searchText: 'new route form origin destination stops reorderable google maps directions api polyline distance duration elevation api terrain save',
        content: () => (
          <div>
            <P>FreightMind's route creation flow combines Google Maps routing with real-time terrain analysis. Every route is analyzed for distance, duration, and elevation gradient — simultaneously.</P>
            <H2>Route Form Fields</H2>
            <UL items={[
              <><strong>Origin address</strong> — any street address or coordinates worldwide</>,
              <><strong>Destination address</strong> — any location Google Maps can resolve</>,
              <><strong>Intermediate stops</strong> (optional) — add multiple stops, reorder them as needed</>,
            ]} />
            <Note>FreightMind accepts any address or coordinates worldwide that Google Maps supports. There are no regional restrictions.</Note>
            <H2>What Happens on Submit</H2>
            <P>When you click <Code>Analyze Route</Code>, FreightMind makes two parallel requests:</P>
            <OL items={[
              <><strong>Google Maps Directions API</strong> → returns the route polyline, total distance (km), and estimated travel duration</>,
              <><strong>Google Maps Elevation API</strong> → receives the polyline coordinates and returns elevation (metres) for each sampled point</>,
            ]} />
            <P>The results are displayed simultaneously as:</P>
            <UL items={[
              'An interactive Google Map embed showing the full route with waypoints',
              'An elevation profile chart (distance on x-axis, elevation in metres on y-axis)',
              'A route summary card with distance, duration, elevation gain/loss, and fuel impact score',
            ]} />
            <H2>Saving Routes</H2>
            <P>After analyzing a route, you can:</P>
            <UL items={[
              <><strong>Save</strong> the route — stored securely with a timestamp for future reference</>,
              <><strong>Dispatch</strong> the route — assign it directly to a driver with one click</>,
            ]} />
          </div>
        ),
      },
      {
        id: 'elevation-analysis-engine', sectionId: 'route-planning',
        title: 'Elevation Analysis Engine',
        headings: ['How It Works', 'Reading the Elevation Chart', 'Fuel Impact', 'Why Elevation Matters'],
        searchText: 'elevation api google maps terrain gradient fuel consumption safety eta mountain hill grade caution high risk chart x axis distance y axis metres fuel impact score',
        content: () => (
          <div>
            <P>The Elevation Analysis Engine is FreightMind's core differentiator. It converts raw route data into terrain-aware intelligence — giving operators real cost visibility that standard navigation tools cannot provide.</P>
            <H2>How It Works</H2>
            <OL items={[
              'When a route is submitted, FreightMind extracts the full route polyline from Google Maps',
              'Sampled coordinates along the polyline are sent to the Google Maps Elevation API',
              'The API returns the elevation in metres for each sampled point',
              'FreightMind calculates grade percentages between consecutive points to identify steep segments',
              'High-grade segments (above threshold) are flagged as Caution or High-Risk',
            ]} />
            <Note>The Elevation Analysis Engine works on any terrain worldwide — mountains, hills, coastal roads, and passes — anywhere Google Maps has coverage.</Note>
            <H2>Reading the Elevation Chart</H2>
            <UL items={[
              <><strong>X-axis</strong> — distance in kilometres from the route origin</>,
              <><strong>Y-axis</strong> — elevation in metres above sea level</>,
              <><strong>Caution segments</strong> — visually flagged in amber (moderate grade)</>,
              <><strong>High-risk segments</strong> — flagged in red (steep grade, significant fuel and safety impact)</>,
            ]} />
            <H2>Fuel Impact</H2>
            <P>A truck climbing a 6% grade consumes 40–60% more fuel than on flat terrain. This applies to any mountain or hill road globally. The fuel impact score on the route summary card quantifies this penalty for the specific route.</P>
            <Table
              headers={['Grade (%)', 'Fuel Impact', 'Classification']}
              rows={[
                ['0–2%', 'Minimal', 'Normal'],
                ['2–5%', 'Moderate (+15–30%)', 'Caution'],
                ['5%+', 'High (+40–60%)', 'High-Risk'],
              ]}
            />
            <H2>Why Elevation Matters</H2>
            <P>Standard routing tools calculate distance and time but ignore terrain. FreightMind surfaces the terrain cost so operators can:</P>
            <UL items={[
              'Compare two routes of equal distance but different elevation profiles',
              'Pre-calculate fuel budgets more accurately',
              'Identify vehicle wear risk on steep descents',
              'Improve ETA accuracy on mountain routes where average speed drops significantly',
            ]} />
          </div>
        ),
      },
      {
        id: 'route-results', sectionId: 'route-planning',
        title: 'Route Results & Saving',
        headings: ['Route Summary Card', 'Map View', 'Saving & Dispatching'],
        searchText: 'route card total distance km duration minutes elevation gain loss efficiency indicator map polyline waypoints save database dispatch driver',
        content: () => (
          <div>
            <P>After FreightMind analyzes a route, the results page displays three components: a route summary card, an interactive map, and an elevation chart.</P>
            <H2>Route Summary Card</H2>
            <P>The summary card shows key metrics for the analyzed route:</P>
            <Table
              headers={['Field', 'Description']}
              rows={[
                ['Total Distance', 'Distance in kilometres'],
                ['Duration', 'Estimated travel time in minutes'],
                ['Elevation Gain', 'Total uphill climb in metres'],
                ['Elevation Loss', 'Total downhill descent in metres'],
                ['Efficiency Indicator', 'Overall terrain difficulty score'],
                ['Fuel Impact Score', 'Estimated fuel overhead vs flat-route baseline'],
              ]}
            />
            <H2>Map View</H2>
            <UL items={[
              'Interactive Google Map embed showing the full route polyline',
              'Waypoints (origin, stops, destination) marked with pins',
              'Zoom, pan, and switch between map/satellite views',
            ]} />
            <H2>Saving & Dispatching</H2>
            <UL items={[
              <><strong>Save route</strong> — stores the route securely with a timestamp. Accessible from your route history at any time.</>,
              <><strong>Dispatch to driver</strong> — assigns the route to a driver with one click. The driver receives the assignment through the dashboard.</>,
            ]} />
            <Note>Saved routes include the full elevation profile, so you can reference terrain data later without re-analyzing.</Note>
          </div>
        ),
      },
    ],
  },

  {
    id: 'billing', label: 'Subscriptions & Billing', emoji: '💳',
    pages: [
      {
        id: 'plans-pricing', sectionId: 'billing',
        title: 'Plans & Pricing',
        headings: ['Starter', 'Pro', 'Business', 'Enterprise', 'Free Trial'],
        searchText: 'starter 49 month pro 99 month business 199 month enterprise 499 month shipments tracking gps fleet warehouse ai route optimization 30 day free trial no credit card stripe paypal usd cancel anytime',
        content: () => (
          <div>
            <P>FreightMind offers four plans. All include a 30-day free trial with no credit card required. Pricing is in USD. Cancel anytime.</P>
            <Note>"No credit card required to start your free trial. Cancel anytime."</Note>
            <PlanCard
              name="Starter"
              price="$49 / month"
              includes={[
                'Fleet management & real-time tracking',
                'Basic route optimization',
                'BOL / POD document generation',
                'PWA driver mobile app',
                'Up to 3 depots · Up to 10 users',
                'Unlimited trucks & shipments',
              ]}
              excludes={[
                '3D Elevation routing',
                'Weather intelligence',
                'AI predictive engine',
                'CRM module',
              ]}
            />
            <PlanCard
              name="Pro"
              price="$99 / month"
              badge="Most Popular"
              includes={[
                'Everything in Starter',
                '3D Elevation terrain routing',
                'Live weather + smart rerouting',
                'AI fuel consumption predictions',
                'CRM (up to 500 customers)',
                'Up to 10 depots · Up to 25 users',
                'Priority email support',
              ]}
              excludes={[
                'Advanced AI analytics',
                'Full API access',
                'White-label options',
              ]}
            />
            <PlanCard
              name="Business"
              price="$199 / month"
              includes={[
                'Everything in Pro',
                'Advanced AI analytics & benchmarking',
                'Full API access + webhooks',
                'Unlimited CRM customers',
                'Unlimited depots & users',
                'White-label driver app',
                '8 languages supported',
                'SLA guarantee',
              ]}
              excludes={[
                'Dedicated account manager',
                'WhatsApp support',
                'AWS Marketplace billing',
              ]}
            />
            <PlanCard
              name="Enterprise"
              price="$499 / month"
              includes={[
                'Everything in Business',
                'White-label platform',
                'Dedicated account manager',
                'WhatsApp priority support',
                'AWS Marketplace billing',
                'Custom integrations & onboarding',
                '99.9% SLA guarantee',
                'Priority feature requests',
              ]}
              excludes={[]}
            />
            <H2>Free Trial</H2>
            <P>All plans start with a 30-day free trial. No credit card is required to begin. At the end of the trial, choose a plan and pay via Stripe or PayPal to continue. If you do not subscribe, your account is paused.</P>
          </div>
        ),
      },
      {
        id: 'payments', sectionId: 'billing',
        title: 'Payments',
        headings: ['Payment Method', 'Subscription Activation', 'Receipts & Confirmation'],
        searchText: 'paypal payment worldwide subscription activation expiry date server side receipt confirmation trial 30 days usd',
        content: () => (
          <div>
            <H2>Payment Method</H2>
            <P>Payments are processed via <strong>PayPal</strong>, accepted worldwide. All prices are in USD. No credit card is required for the free trial.</P>
            <H2>Subscription Activation</H2>
            <OL items={[
              'You complete payment through the PayPal checkout flow',
              'FreightMind backend receives the payment confirmation',
              'Your subscription is immediately activated and recorded server-side',
              'Your subscription expiry date is stored and validated server-side on every request',
            ]} />
            <Warn>If your subscription does not activate within 5 minutes of payment, check Settings → Billing, or contact support@freightmind.co with your PayPal transaction reference.</Warn>
            <H2>Receipts & Confirmation</H2>
            <UL items={[
              'A payment confirmation email is sent immediately after successful payment',
              'Receipts include the plan name, amount paid, and subscription period',
              'Trial period: 30 days, no payment required to start',
            ]} />
          </div>
        ),
      },
      {
        id: 'managing-subscription', sectionId: 'billing',
        title: 'Managing Your Subscription',
        headings: ['Viewing Your Plan', 'Upgrading or Downgrading', 'Cancellation Policy'],
        searchText: 'settings billing current plan expiry upgrade downgrade immediately next billing cycle cancel access 90 days data retention',
        content: () => (
          <div>
            <H2>Viewing Your Plan</H2>
            <P>To see your current plan, expiry date, and billing history, go to <Code>Settings → Billing</Code>.</P>
            <H2>Upgrading or Downgrading</H2>
            <Table
              headers={['Action', 'When it takes effect']}
              rows={[
                ['Upgrade to a higher plan', 'Immediately'],
                ['Downgrade to a lower plan', 'At the next billing cycle'],
              ]}
            />
            <H2>Cancellation Policy</H2>
            <UL items={[
              'You can cancel your subscription at any time from Settings → Billing',
              'After cancellation, your access continues until the end of the current paid period',
              'Your data is retained for 90 days after cancellation — contact support to recover data within this window',
            ]} />
            <Note>Cancellation only stops future billing — it does not immediately remove your access.</Note>
          </div>
        ),
      },
    ],
  },

  {
    id: 'account-security', label: 'Account & Security', emoji: '🔐',
    pages: [
      {
        id: 'authentication', sectionId: 'account-security',
        title: 'Authentication',
        headings: ['Registration & Login', 'Session Management', 'Password Reset'],
        searchText: 'register email password login jwt httponly cookie not localstorage xss password reset samesite none secure no oauth social login',
        content: () => (
          <div>
            <H2>Registration & Login</H2>
            <UL items={[
              'Register with email + password at freightmind.co',
              'No OAuth or social login (Google, GitHub, etc.) is available at this time',
              'Email address must be verified before full access is granted',
            ]} />
            <H2>Session Management</H2>
            <P>After login, FreightMind issues a JWT stored in an <Code>httpOnly</Code> cookie — not in <Code>localStorage</Code>. This prevents XSS-based token theft.</P>
            <Table
              headers={['Property', 'Value / Reason']}
              rows={[
                ['Storage', 'httpOnly cookie (XSS-safe)'],
                ['SameSite', 'None (required for cross-origin compatibility)'],
                ['Secure', 'Yes (HTTPS only)'],
                ['Scope', 'freightmind.co domain'],
              ]}
            />
            <Warn>If your session is lost after a browser refresh, ensure your browser allows cookies for freightmind.co. Some browsers block third-party cookies by default. Try Chrome with extensions disabled if the issue persists.</Warn>
            <H2>Password Reset</H2>
            <OL items={[
              <>Click "Forgot Password" on the login page</>,
              <>Enter your registered email address</>,
              <>A password reset link is sent to your email address</>,
              <>Click the link — it expires after a short window for security</>,
              <>Set your new password and log in</>,
            ]} />
          </div>
        ),
      },
      {
        id: 'email-notifications', sectionId: 'account-security',
        title: 'Email Notifications',
        headings: ['Email Delivery', 'Notification Events'],
        searchText: 'email delivery welcome email password reset subscription confirmation payment receipt expiry warning trial ending reminder',
        content: () => (
          <div>
            <H2>Email Delivery</H2>
            <P>FreightMind sends account and transactional emails via enterprise-grade email infrastructure with automatic failover to ensure reliable delivery worldwide.</P>
            <Note>If you do not receive an expected email, check your spam folder. If it is not there, contact support@freightmind.co.</Note>
            <H2>Notification Events</H2>
            <Table
              headers={['Trigger', 'Email Sent']}
              rows={[
                ['Account registration', 'Welcome email'],
                ['Forgot password request', 'Password reset link'],
                ['Successful PayPal payment', 'Subscription confirmation'],
                ['Payment processed', 'Payment receipt'],
                ['Subscription approaching expiry', 'Expiry warning'],
                ['Trial period ending soon', 'Trial ending reminder'],
              ]}
            />
          </div>
        ),
      },
    ],
  },

  {
    id: 'technical-reference', label: 'Security & Trust', emoji: '🔒',
    pages: [
      {
        id: 'security-reliability', sectionId: 'technical-reference',
        title: 'Security & Reliability',
        headings: ['Data Security', 'Backups & Recovery', 'Global Infrastructure', 'Uptime & Performance', 'Compliance'],
        searchText: 'security reliability encryption tls aes256 bcrypt pci dss stripe backup point-in-time recovery gdpr uptime monitoring compliance data privacy eu hosting redundancy',
        content: () => (
          <div>
            <H2>🔒 Data Security</H2>
            <UL items={[
              <><strong>Encryption in transit:</strong> All data is encrypted using TLS 1.3 between your browser, our servers, and your drivers' devices.</>,
              <><strong>Encryption at rest:</strong> All database storage and backups are encrypted using AES-256.</>,
              <><strong>Authentication:</strong> Passwords are hashed with bcrypt. Session tokens are short-lived and signed.</>,
              <><strong>Payment data:</strong> We never store credit card details. All payments are processed via Stripe (PCI DSS Level 1 certified).</>,
              <><strong>API isolation:</strong> Each customer account is data-isolated. No cross-tenant data access is possible.</>,
            ]} />
            <H2>🗄️ Backups & Recovery</H2>
            <UL items={[
              <><strong>Automatic backups:</strong> Your data is backed up continuously with point-in-time recovery up to 7 days.</>,
              <><strong>Geographic redundancy:</strong> Backups are replicated across multiple regions.</>,
              <><strong>Data export:</strong> You can export your shipments, customers, and documents at any time in CSV or JSON format.</>,
              <><strong>Right to deletion:</strong> You can delete your account and all associated data at any time (GDPR Article 17 compliance).</>,
            ]} />
            <H2>🌍 Global Infrastructure</H2>
            <UL items={[
              <><strong>Global content delivery:</strong> Static assets are served from edge locations worldwide for fast access regardless of where you or your drivers are located.</>,
              <><strong>Enterprise-grade cloud:</strong> FreightMind runs on top-tier cloud infrastructure with automatic failover and load balancing.</>,
              <><strong>Hosting region:</strong> Primary production infrastructure is hosted in the United States. EU data residency is available on Enterprise plans.</>,
            ]} />
            <H2>⏱️ Uptime & Performance</H2>
            <UL items={[
              <><strong>Target uptime:</strong> 99.9% availability for Business and Enterprise plans.</>,
              <><strong>Monitoring:</strong> Systems are monitored 24/7 with automated alerting and on-call response.</>,
              <><strong>Status page:</strong> Real-time service status available at <a href="https://status.freightmind.co" target="_blank" rel="noopener noreferrer" style={{ color: C.teal }}>status.freightmind.co</a>.</>,
            ]} />
            <H2>✅ Compliance</H2>
            <UL items={[
              <><strong>GDPR:</strong> Fully compliant with EU data protection regulations. Data Processing Agreement (DPA) available on request.</>,
              <><strong>Data privacy:</strong> We never sell or share customer data with third parties for marketing purposes.</>,
              <><strong>Sub-processors:</strong> A current list of sub-processors (payment, email, analytics) is available on request.</>,
            ]} />
            <div style={{ background: 'rgba(0,201,177,0.07)', border: `1px solid ${C.border}`, borderRadius: '10px', padding: '1.5rem', marginTop: '2rem' }}>
              <H3>Security questions?</H3>
              <P>For enterprise security reviews, custom DPAs, or detailed security questionnaires, contact our security team.</P>
              <P><a href="mailto:security@freightmind.co" style={{ color: C.teal, fontWeight: 700 }}>security@freightmind.co</a></P>
            </div>
          </div>
        ),
      },
      {
        id: 'google-maps-integration', sectionId: 'technical-reference',
        title: 'Google Maps Integration',
        headings: ['APIs Used', 'Coverage', 'API Key Security'],
        searchText: 'google maps javascript api directions api elevation api polyline distance duration elevation metres coverage all regions server side api key http referrer restricted not exposed client side backend',
        content: () => (
          <div>
            <P>FreightMind relies on three Google Maps APIs for its core functionality.</P>
            <H2>APIs Used</H2>
            <Table
              headers={['API', 'Purpose']}
              rows={[
                ['Google Maps JavaScript API', 'Renders the interactive route map in the browser'],
                ['Google Maps Directions API', 'Calculates route polyline, distance, and duration'],
                ['Google Maps Elevation API', 'Samples terrain elevation along the route polyline (core feature)'],
              ]}
            />
            <H2>Coverage</H2>
            <P>All three APIs support every region covered by Google Maps globally. FreightMind imposes no geographic restrictions — if Google Maps can route it, FreightMind can analyze it.</P>
            <H2>API Key Security</H2>
            <UL items={[
              'The Google Maps API key is server-side restricted by HTTP referrer and API type',
              'The key is NOT exposed in client-side code — all elevation and directions API calls are routed through the FreightMind backend',
              'Only the Maps JavaScript API (for rendering tiles) touches the browser, and it is referrer-restricted to freightmind.co',
            ]} />
            <Note>Never hardcode API keys in frontend code. FreightMind routes all sensitive API calls through the backend to prevent key exposure.</Note>
          </div>
        ),
      },
      {
        id: 'csp-tracking', sectionId: 'technical-reference',
        title: 'Content Security Policy & Tracking',
        headings: ['CSP Configuration', 'Facebook Pixel'],
        searchText: 'csp content security policy nodejs responses helmet facebook pixel 2202376563842579 connect-src facebook.com facebook.net script-src connect.facebook.net pixel events firing',
        content: () => (
          <div>
            <H2>CSP Configuration</H2>
            <P>Content Security Policy headers are configured on every Node.js response via the Helmet middleware. CSP restricts which external scripts, connections, and frames are permitted.</P>
            <H2>Facebook Pixel</H2>
            <P>FreightMind uses Facebook Pixel (ID: <Code>2202376563842579</Code>) for conversion tracking. For the Pixel to fire correctly, the following domains must be present in the CSP:</P>
            <Table
              headers={['CSP Directive', 'Required Domain']}
              rows={[
                ['connect-src', 'https://www.facebook.com'],
                ['connect-src', 'https://connect.facebook.net'],
                ['script-src', 'https://connect.facebook.net'],
                ['img-src', 'https://www.facebook.com'],
                ['frame-src', 'https://www.facebook.com'],
                ['form-action', 'https://www.facebook.com'],
              ]}
            />
            <Warn>If Pixel events stop firing in production, check the CSP headers first. Use your browser's DevTools → Network tab and filter by <Code>facebook</Code> to see blocked requests.</Warn>
          </div>
        ),
      },
    ],
  },

  {
    id: 'support', label: 'Support', emoji: '🛠️',
    pages: [
      {
        id: 'common-issues', sectionId: 'support',
        title: 'Common Issues & Fixes',
        headings: ['Route Analysis Spinning', 'Subscription Not Activating', 'Elevation Profile Flat', 'Session Lost After Refresh', 'Map Tiles Not Loading'],
        searchText: 'route analysis spin monthly shipment limit avoid tolls clear cache subscription not activating paypal 5 minutes settings billing elevation flat terrain report bug login session lost cookies chrome extensions map tiles grey ad blocker corporate firewall incognito',
        content: () => (
          <div>
            <H3>Route analysis spins but never returns results</H3>
            <UL items={[
              'Try disabling the "Avoid tolls" constraint and re-submit',
              'Clear your browser cache and retry',
              'Check your internet connection and try again',
            ]} />
            <H3>Subscription not activating after PayPal payment</H3>
            <UL items={[
              'Wait up to 5 minutes and hard-refresh the page (Ctrl+Shift+R / Cmd+Shift+R)',
              'Check Settings → Billing for payment status',
              <>Email <a href="mailto:support@freightmind.co" style={{ color: C.teal }}>support@freightmind.co</a> with your PayPal transaction reference</>,
            ]} />
            <H3>Elevation profile shows a completely flat line</H3>
            <UL items={[
              'Verify the route actually passes through terrain with elevation change (a route across a flat plain will correctly show as flat)',
              'If you believe this is an error, report it via Help → Report a Bug and include the Route ID shown in the URL',
            ]} />
            <H3>Login session lost after browser refresh</H3>
            <UL items={[
              <>FreightMind uses <Code>httpOnly</Code> cookies. Ensure your browser allows cookies for <Code>freightmind.co</Code></>,
              'Some browsers restrict cross-site cookies by default — check your privacy settings',
              'Try Chrome with browser extensions disabled to isolate the issue',
            ]} />
            <H3>Map tiles not loading (grey background, no roads)</H3>
            <UL items={[
              'Disable any active ad blockers or privacy extensions, then reload',
              'On a corporate network: your firewall may be blocking Google Maps tile servers — contact your IT team',
              'Try incognito mode to isolate whether a browser extension is causing the issue',
            ]} />
          </div>
        ),
      },
      {
        id: 'contact-support', sectionId: 'support',
        title: 'Contact & Support Tiers',
        headings: ['Support Tiers', 'Contact Details'],
        searchText: 'starter 48 72 hours email professional 24 hours business days enterprise 4 hours 24 7 dedicated support email support@freightmind.co status page roadmap help center',
        content: () => (
          <div>
            <H2>Support Tiers</H2>
            <Table
              headers={['Plan', 'Support Channel', 'Response Time']}
              rows={[
                ['Starter', 'Help Center self-service + email', '48–72 hours'],
                ['Professional', 'Email support', 'Under 24 hours (business days)'],
                ['Enterprise', 'Email + phone + 24/7 dedicated', 'Under 4 hours'],
              ]}
            />
            <H2>Contact Details</H2>
            <UL items={[
              <><strong>Support email:</strong> <a href="mailto:support@freightmind.co" style={{ color: C.teal }}>support@freightmind.co</a></>,
              <><strong>Status page:</strong> <a href="https://status.freightmind.co" target="_blank" rel="noopener noreferrer" style={{ color: C.teal }}>status.freightmind.co</a></>,
              <><strong>Roadmap:</strong> <a href="https://help.freightmind.co/roadmap" target="_blank" rel="noopener noreferrer" style={{ color: C.teal }}>help.freightmind.co/roadmap</a></>,
            ]} />
            <Note>For billing disputes, always include your PayPal transaction reference in your email to speed up resolution.</Note>
          </div>
        ),
      },
    ],
  },
];

// ─── Flat page list (for prev/next and search) ──────────────────────────────
const ALL_PAGES: DocPage[] = SECTIONS.flatMap(s => s.pages);

function findPage(sectionId: string, pageId: string): DocPage | undefined {
  return ALL_PAGES.find(p => p.sectionId === sectionId && p.id === pageId);
}

// ─── SearchDropdown ───────────────────────────────────────────────────────────
function SearchDropdown({ query, onClose }: { query: string; onClose: () => void }) {
  const [, nav] = useLocation();
  if (!query.trim()) return null;
  const q = query.toLowerCase();
  const results = ALL_PAGES
    .filter(p => p.title.toLowerCase().includes(q) || p.searchText.includes(q))
    .slice(0, 6);

  if (!results.length) return (
    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: C.navyLight, border: `1px solid ${C.border}`, borderRadius: '8px', marginTop: '4px', padding: '0.5rem', zIndex: 100 }}>
      <p style={{ color: C.muted, fontFamily: F.body, fontSize: '0.85rem', margin: '0.5rem', textAlign: 'center' }}>No results found</p>
    </div>
  );

  const sectionLabel = (sectionId: string) => SECTIONS.find(s => s.id === sectionId)?.label ?? '';

  return (
    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: C.navyLight, border: `1px solid ${C.border}`, borderRadius: '8px', marginTop: '4px', zIndex: 100, overflow: 'hidden' }}>
      {results.map(p => (
        <div
          key={p.id}
          onClick={() => { nav(`/docs/${p.sectionId}/${p.id}`); onClose(); }}
          style={{ padding: '0.65rem 1rem', cursor: 'pointer', borderBottom: `1px solid ${C.border}` }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,201,177,0.08)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <div style={{ color: C.text, fontFamily: F.body, fontSize: '0.88rem', fontWeight: 500 }}>{p.title}</div>
          <div style={{ color: C.muted, fontFamily: F.body, fontSize: '0.77rem', marginTop: '0.1rem' }}>{sectionLabel(p.sectionId)} › {p.title}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({
  currentSection, currentPage, sidebarOpen, onClose,
}: {
  currentSection: string; currentPage: string;
  sidebarOpen: boolean; onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    SECTIONS.forEach(s => { init[s.id] = s.id === currentSection; });
    return init;
  });

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const sidebarStyle: React.CSSProperties = {
    position: 'fixed', top: 60, left: 0, bottom: 0,
    width: 268, background: C.navyLight,
    borderRight: `1px solid ${C.border}`,
    overflowY: 'auto', padding: '1rem 0',
    transition: 'transform 0.25s ease', zIndex: 50,
    transform: sidebarOpen ? 'translateX(0)' : window.innerWidth < 768 ? 'translateX(-100%)' : 'translateX(0)',
  };

  return (
    <>
      {sidebarOpen && window.innerWidth < 768 && (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 49 }} />
      )}
      <nav style={sidebarStyle}>
        {SECTIONS.map(section => (
          <div key={section.id}>
            <button
              onClick={() => toggle(section.id)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '0.5rem 1.25rem',
                background: 'none', border: 'none', cursor: 'pointer',
                color: section.id === currentSection ? C.teal : C.muted,
                fontFamily: F.heading, fontWeight: 700, fontSize: '0.8rem',
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}
            >
              <span>{section.emoji} {section.label}</span>
              <span style={{ fontSize: '0.65rem', transition: 'transform 0.2s', transform: expanded[section.id] ? 'rotate(90deg)' : 'none' }}>▶</span>
            </button>
            {expanded[section.id] && section.pages.map(page => {
              const active = page.sectionId === currentSection && page.id === currentPage;
              return (
                <Link key={page.id} href={`/docs/${page.sectionId}/${page.id}`}>
                  <a
                    onClick={() => window.innerWidth < 768 && onClose()}
                    style={{
                      display: 'block', padding: '0.4rem 1.25rem 0.4rem 2rem',
                      color: active ? C.teal : C.muted,
                      fontFamily: F.body, fontSize: '0.88rem',
                      borderLeft: active ? `2px solid ${C.teal}` : '2px solid transparent',
                      textDecoration: 'none',
                      background: active ? 'rgba(0,201,177,0.06)' : 'transparent',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'; (e.currentTarget as HTMLElement).style.color = C.text; } }}
                    onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = C.muted; } }}
                  >
                    {page.title}
                  </a>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </>
  );
}

// ─── TOC Panel ────────────────────────────────────────────────────────────────
function TOCPanel({ headings }: { headings: string[] }) {
  return (
    <aside style={{
      position: 'fixed', top: 60, right: 0, width: 220, bottom: 0,
      padding: '1.5rem 1rem', overflowY: 'auto',
      borderLeft: `1px solid ${C.border}`,
    }}>
      <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: '0.72rem', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
        ON THIS PAGE
      </div>
      {headings.map(h => (
        <div key={h} style={{
          padding: '0.3rem 0.5rem',
          borderLeft: `2px solid ${C.border}`,
          marginBottom: '0.25rem',
          color: C.muted, fontFamily: F.body, fontSize: '0.82rem',
          cursor: 'default',
          transition: 'color 0.15s',
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = C.teal; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = C.muted; }}
        >{h}</div>
      ))}
      <div style={{
        marginTop: '1.5rem', background: C.navyLight, borderRadius: '10px',
        padding: '1rem', border: `1px solid ${C.border}`,
      }}>
        <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: '0.9rem', color: C.text, marginBottom: '0.4rem' }}>💬 Need help?</div>
        <div style={{ fontFamily: F.body, fontSize: '0.8rem', color: C.muted, marginBottom: '0.75rem', lineHeight: 1.5 }}>Our support team is here for you.</div>
        <a href="mailto:support@freightmind.co" style={{
          display: 'block', background: C.teal, color: C.navy,
          fontFamily: F.heading, fontWeight: 700, fontSize: '0.78rem',
          padding: '0.4rem 0.8rem', borderRadius: '6px', textDecoration: 'none', textAlign: 'center',
        }}>Contact Support</a>
      </div>
    </aside>
  );
}

// ─── Page footer ──────────────────────────────────────────────────────────────
function PageFooter({ prevPage, nextPage }: { prevPage?: DocPage; nextPage?: DocPage }) {
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  return (
    <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: `1px solid ${C.border}` }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {prevPage && (
          <Link href={`/docs/${prevPage.sectionId}/${prevPage.id}`}>
            <a style={{
              flex: 1, minWidth: 200, padding: '1rem 1.25rem',
              background: C.navyLight, borderRadius: '10px',
              border: `1px solid ${C.border}`, textDecoration: 'none',
              display: 'block', transition: 'border-color 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = C.teal}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = C.border}
            >
              <div style={{ color: C.muted, fontFamily: F.body, fontSize: '0.75rem', marginBottom: '0.25rem' }}>← Previous</div>
              <div style={{ color: C.teal, fontFamily: F.heading, fontWeight: 700, fontSize: '0.92rem' }}>{prevPage.title}</div>
            </a>
          </Link>
        )}
        {nextPage && (
          <Link href={`/docs/${nextPage.sectionId}/${nextPage.id}`}>
            <a style={{
              flex: 1, minWidth: 200, padding: '1rem 1.25rem',
              background: C.navyLight, borderRadius: '10px',
              border: `1px solid ${C.border}`, textDecoration: 'none',
              display: 'block', textAlign: 'right', transition: 'border-color 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = C.teal}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = C.border}
            >
              <div style={{ color: C.muted, fontFamily: F.body, fontSize: '0.75rem', marginBottom: '0.25rem' }}>Next →</div>
              <div style={{ color: C.teal, fontFamily: F.heading, fontWeight: 700, fontSize: '0.92rem' }}>{nextPage.title}</div>
            </a>
          </Link>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: C.muted, fontFamily: F.body, fontSize: '0.85rem' }}>Was this page helpful?</span>
          {(['up', 'down'] as const).map(v => (
            <button key={v} onClick={() => setFeedback(v)} style={{
              background: feedback === v ? (v === 'up' ? C.teal : C.orange) : 'transparent',
              border: `1px solid ${v === 'up' ? C.teal : C.orange}`, borderRadius: '6px',
              padding: '0.25rem 0.6rem', cursor: 'pointer', fontSize: '1rem',
              transition: 'all 0.2s',
            }}>{v === 'up' ? '👍' : '👎'}</button>
          ))}
          {feedback && <span style={{ color: C.teal, fontFamily: F.body, fontSize: '0.82rem' }}>Thanks for your feedback!</span>}
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <a href="mailto:support@freightmind.co?subject=Docs feedback" style={{ color: C.muted, fontFamily: F.body, fontSize: '0.82rem', textDecoration: 'none' }}>
            ✏️ Edit this page
          </a>
          <span style={{ color: C.muted, fontFamily: F.body, fontSize: '0.82rem' }}>Last updated: March 2025</span>
        </div>
      </div>
    </div>
  );
}

// ─── Site Footer ─────────────────────────────────────────────────────────────
function DocsFooter({ sidebarWidth, tocWidth }: { sidebarWidth: number; tocWidth: number }) {
  const year = new Date().getFullYear();
  const col: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '0.55rem' };
  const lnk = (href: string, label: string, external = false) => (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      style={{ color: C.muted, fontFamily: F.body, fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.15s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = C.teal}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = C.muted}
    >{label}</a>
  );

  return (
    <footer style={{
      marginLeft: sidebarWidth, marginRight: tocWidth,
      borderTop: `1px solid ${C.border}`,
      background: C.navyLight,
      padding: '3rem 3rem 2rem',
      transition: 'margin-left 0.25s ease',
    }}>
      {/* Top row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem', marginBottom: '2.5rem' }}>

        {/* Brand column */}
        <div style={{ flex: '1 1 220px', ...col }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.2rem', color: C.teal }}>Freight</span>
            <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.2rem', color: C.text }}>Mind</span>
          </div>
          <p style={{ color: C.muted, fontFamily: F.body, fontSize: '0.85rem', lineHeight: 1.6, margin: 0, maxWidth: 240 }}>
            Smart Routes. Real Terrain. Total Control.
          </p>
          <p style={{ color: C.muted, fontFamily: F.body, fontSize: '0.82rem', margin: 0 }}>
            AI-powered logistics platform for road freight operators worldwide.
          </p>
          <a href="https://freightmind.co" style={{
            display: 'inline-block', marginTop: '0.25rem',
            background: C.teal, color: C.navy,
            fontFamily: F.heading, fontWeight: 700, fontSize: '0.8rem',
            padding: '0.45rem 1rem', borderRadius: '6px', textDecoration: 'none',
          }}>Start Free Trial →</a>
        </div>

        {/* Docs column */}
        <div style={{ flex: '1 1 160px', ...col }}>
          <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: '0.78rem', color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>Documentation</div>
          {lnk('/docs/getting-started/what-is-freightmind', 'What is FreightMind')}
          {lnk('/docs/getting-started/quick-start', 'Quick Start')}
          {lnk('/docs/route-planning/elevation-analysis-engine', 'Elevation Analysis')}
          {lnk('/docs/billing/plans-pricing', 'Plans & Pricing')}
          {lnk('/docs/technical-reference/security-reliability', 'Security & Reliability')}
        </div>

        {/* Product column */}
        <div style={{ flex: '1 1 160px', ...col }}>
          <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: '0.78rem', color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>Product</div>
          {lnk('https://freightmind.co', 'Dashboard', true)}
          {lnk('https://freightmind.co/pricing', 'Pricing', true)}
          {lnk('https://freightmind.co/features', 'Features', true)}
          {lnk('https://freightmind.co/login', 'Sign In', true)}
        </div>

        {/* Support column */}
        <div style={{ flex: '1 1 160px', ...col }}>
          <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: '0.78rem', color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>Support</div>
          {lnk('mailto:support@freightmind.co', 'support@freightmind.co')}
          {lnk('https://status.freightmind.co', 'Status Page', true)}
          {lnk('https://help.freightmind.co/roadmap', 'Roadmap', true)}
          {lnk('/docs/support/common-issues', 'Common Issues')}
          {lnk('/docs/support/contact-support', 'Contact & Support Tiers')}
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: C.border, marginBottom: '1.25rem' }} />

      {/* Bottom row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ color: C.muted, fontFamily: F.body, fontSize: '0.8rem' }}>
          © {year} FreightMind. All rights reserved.
        </span>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {lnk('https://freightmind.co/privacy', 'Privacy Policy', true)}
          {lnk('https://freightmind.co/terms', 'Terms of Use', true)}
          <span style={{
            background: 'rgba(0,201,177,0.1)', border: `1px solid ${C.border}`,
            color: C.teal, fontFamily: F.heading, fontWeight: 700,
            fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '20px',
            letterSpacing: '0.04em',
          }}>DOCS v1.0</span>
        </div>
      </div>
    </footer>
  );
}

// ─── Main DocsPage ────────────────────────────────────────────────────────────
export default function DocsPage() {
  useFonts();
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Parse current section/page from URL
  const parts = location.replace(/^\/docs\/?/, '').split('/');
  const currentSection = parts[0] || 'getting-started';
  const currentPage   = parts[1] || 'what-is-freightmind';

  // Default redirect
  useEffect(() => {
    if (location === '/docs' || location === '/docs/') {
      navigate('/docs/getting-started/what-is-freightmind', { replace: true });
    }
  }, [location, navigate]);

  // Close search on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Scroll to top on page change
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [currentSection, currentPage]);

  // Escape key closes search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSearchOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const page = useMemo(() => findPage(currentSection, currentPage), [currentSection, currentPage]);
  const section = useMemo(() => SECTIONS.find(s => s.id === currentSection), [currentSection]);
  const pageIndex = useMemo(() => ALL_PAGES.findIndex(p => p.sectionId === currentSection && p.id === currentPage), [currentSection, currentPage]);
  const prevPage = pageIndex > 0 ? ALL_PAGES[pageIndex - 1] : undefined;
  const nextPage = pageIndex < ALL_PAGES.length - 1 ? ALL_PAGES[pageIndex + 1] : undefined;

  const isMobile = window.innerWidth < 768;
  const sidebarWidth = sidebarOpen && !isMobile ? 268 : 0;
  const tocWidth = !isMobile ? 220 : 0;

  return (
    <div style={{ minHeight: '100vh', background: C.navy, color: C.text, fontFamily: F.body }}>

      {/* ── Navbar ── */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 60,
        background: C.navyLight, borderBottom: `1px solid ${C.border}`,
        display: 'flex', alignItems: 'center', padding: '0 1.25rem', gap: '1rem',
      }}>
        {/* Hamburger */}
        <button onClick={() => setSidebarOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: '1.2rem', flexShrink: 0 }}>☰</button>

        {/* Logo */}
        <Link href="/docs/getting-started/what-is-freightmind">
          <a style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
            <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.1rem', color: C.teal }}>Freight</span>
            <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '1.1rem', color: C.text }}>Mind</span>
            <span style={{ background: 'rgba(120,156,192,0.2)', color: C.muted, fontFamily: F.body, fontWeight: 500, fontSize: '0.68rem', padding: '0.15rem 0.45rem', borderRadius: '20px', marginLeft: '0.35rem', letterSpacing: '0.06em' }}>DOCS</span>
          </a>
        </Link>

        {/* Search */}
        <div ref={searchRef} style={{ flex: 1, maxWidth: 420, position: 'relative' }}>
          <input
            type="text"
            placeholder="Search docs…"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.06)',
              border: `1px solid ${C.border}`, borderRadius: '8px',
              padding: '0.4rem 0.8rem', color: C.text,
              fontFamily: F.body, fontSize: '0.88rem', outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          {searchOpen && searchQuery && (
            <SearchDropdown query={searchQuery} onClose={() => { setSearchOpen(false); setSearchQuery(''); }} />
          )}
        </div>

        {/* Back to App */}
        <a href="https://freightmind.co" style={{
          color: C.muted, fontFamily: F.body, fontSize: '0.85rem',
          textDecoration: 'none', flexShrink: 0, whiteSpace: 'nowrap',
        }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = C.teal}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = C.muted}
        >← Back to App</a>
      </header>

      {/* ── Sidebar ── */}
      <Sidebar
        currentSection={currentSection}
        currentPage={currentPage}
        sidebarOpen={sidebarOpen || !isMobile}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ── TOC ── */}
      {!isMobile && page && <TOCPanel headings={page.headings} />}

      {/* ── Main content ── */}
      <main style={{
        marginLeft: sidebarWidth, marginRight: tocWidth,
        paddingTop: 60, minHeight: '100vh',
        transition: 'margin-left 0.25s ease',
      }}>
        <div style={{ maxWidth: 820, margin: '0 auto', padding: `48px ${isMobile ? '24px' : '48px'}` }}>
          {page ? (
            <>
              {/* Page header */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{
                    background: C.teal, color: C.navy,
                    fontFamily: F.heading, fontWeight: 700,
                    fontSize: '0.72rem', textTransform: 'uppercase',
                    letterSpacing: '0.07em', padding: '0.2rem 0.65rem',
                    borderRadius: '20px',
                  }}>{section?.emoji} {section?.label}</span>
                </div>
                <div style={{ color: C.muted, fontFamily: F.body, fontSize: '0.8rem', marginBottom: '0.6rem' }}>
                  {section?.label} › {page.title}
                </div>
                <h1 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '2.2rem', color: C.text, margin: 0, lineHeight: 1.2 }}>
                  {page.title}
                </h1>
                <div style={{ width: 48, height: 3, background: `linear-gradient(90deg, ${C.teal}, ${C.orange})`, borderRadius: 2, marginTop: '0.75rem' }} />
              </div>

              {/* Page content */}
              <div>{page.content()}</div>

              {/* Page footer */}
              <PageFooter prevPage={prevPage} nextPage={nextPage} />
            </>
          ) : (
            <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
              <h1 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: '2rem', color: C.text }}>Page not found</h1>
              <p style={{ color: C.muted, fontFamily: F.body, marginBottom: '1.5rem' }}>The documentation page you requested does not exist.</p>
              <Link href="/docs/getting-started/what-is-freightmind">
                <a style={{ color: C.teal, fontFamily: F.body, textDecoration: 'none' }}>← Back to Getting Started</a>
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* ── Site footer ── */}
      <DocsFooter sidebarWidth={sidebarWidth} tocWidth={tocWidth} />
    </div>
  );
}
