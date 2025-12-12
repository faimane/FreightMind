# FreightMind Booking Feed - Design Guidelines

## Design Approach
**Hybrid Social-Utility System**: Combining Linear's clean data presentation with Twitter/LinkedIn's social interaction patterns. Logistics content demands clarity, but social features require warmth and engagement.

## Layout Architecture

**Feed Container**
- Max-width: `max-w-3xl` centered with `mx-auto px-4`
- Vertical spacing: `py-8` with `space-y-6` between cards
- Single-column feed on all viewports (no multi-column for feed integrity)

**Top Navigation Bar**
- Fixed header with filter tabs (All, Active, Completed, Saved)
- Search bar (right-aligned) with autocomplete
- User profile avatar (far right)
- Height: `h-16` with subtle bottom border

## Typography System

**Hierarchy**
- Booking ID/Title: `text-lg font-semibold` (primary identifier)
- Metadata (origin/destination): `text-base font-medium`
- Secondary info (dates, weight): `text-sm text-gray-600`
- Timestamps: `text-xs text-gray-500`
- Comment text: `text-sm leading-relaxed`

**Fonts**: Use Inter via Google Fonts for entire interface (single family, multiple weights)

## Spacing Primitives
Use Tailwind units: **2, 3, 4, 6, 8** for consistent rhythm
- Card padding: `p-6`
- Between sections inside card: `space-y-4`
- Interaction bar spacing: `gap-6`
- Avatar spacing: `gap-3`

## Core Components

**Booking Card Structure** (Top to bottom)
1. Header section: User avatar (40px), company name, timestamp, bookmark icon (right)
2. Booking content: Shipment route (Origin → Destination with arrow icon), weight/volume specs, container type, pickup/delivery dates in compact grid (`grid-cols-2 gap-4`)
3. Status badge: Pill-shaped, left-aligned below specs
4. Interaction bar: Like count, Comment count, Share button (horizontal, left-aligned with `gap-6`)
5. Comment preview: Show 2 most recent comments collapsed, "View all X comments" link
6. Add comment input: Avatar + text input field (always visible)

**Card Visual Treatment**
- Rounded corners: `rounded-xl`
- Elevation: Subtle shadow (not heavy)
- Border: 1px solid (not shadowbox-only)
- Hover state: Slight lift effect

**Interaction Elements**
- Like button: Heart icon (outline/filled states), number beside
- Comment button: Speech bubble icon, count beside
- Share button: Forward/share icon, opens modal
- Bookmark: Star/bookmark icon (header right)
- All interaction icons: 20px size, adequate touch target (44px minimum)

**Comment Section**
- Avatar (32px) + username (bold) + timestamp
- Comment text below
- Nested replies: Indented with connecting line (20px left margin)
- "Reply" link under each comment

## Navigation & Filtering

**Filter Tabs**
- Horizontal pill-style tabs
- Active state: Filled background
- Inactive: Ghost/outline style
- Include: All Bookings, My Bookings, Saved, Archived

**Search & Sort**
- Search icon + input field (top right)
- Sort dropdown: Recent, Popular, Delivery Date

## Accessibility Patterns
- Focus rings on all interactive elements (`focus:ring-2`)
- Aria labels for icon-only buttons
- Keyboard navigation for entire feed (Tab, Enter)
- Screen reader announcements for like/comment actions
- Color contrast ratio 4.5:1 minimum for all text
- Touch targets: 44px minimum for mobile

## Images

**No Hero Image** - This is an application feed page, not a marketing page.

**Within Cards** (conditional):
- If booking has attached photos (proof of delivery, cargo images): Display 1-3 thumbnail images in card content area
- Image size: `h-48 w-full object-cover rounded-lg` or `grid grid-cols-3 gap-2` for multiple
- Placement: Between booking specs and status badge
- Hover: Lightbox modal on click

**User Avatars**: 
- Placeholder service like UIFaces or Pravatar for demo
- Circular, consistent sizing (40px cards, 32px comments)

## Animations
**Minimal & Purposeful**
- Like button: Scale bounce on click (0.95 → 1.1 → 1.0)
- Card hover: Subtle 2px lift
- Comment expand: Smooth height transition
- NO scroll animations, NO page load animations

## Empty States
- "No bookings match your filters" with ghost illustration
- "Be the first to comment" in empty comment sections
- Maintain feed structure, swap content

**Quality Mandate**: Each card is information-rich with 8-10 distinct data points, full social interaction suite, and polished micro-interactions. Feed should feel alive and production-ready immediately.