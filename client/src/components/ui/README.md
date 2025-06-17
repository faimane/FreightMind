# Enhanced UI Components for FreightMind

This folder contains four core UI components designed with glassmorphism effects and neon theme integration for the FreightMind logistics platform.

## Components Overview

### 1. GlassCard.tsx
**Purpose**: Base card container with glass effect and backdrop blur
**Features**:
- Glassmorphism design with 90% opacity backgrounds
- Backdrop blur effects for depth perception
- Hover animations with increased opacity
- Full dark mode support
- Responsive padding and rounded corners

**Usage**:
```tsx
import { GlassCard } from '@/components/ui/glass-card';

<GlassCard>
  <h2>Dashboard Overview</h2>
  <p>Your content here</p>
</GlassCard>
```

### 2. GradientButton.tsx
**Purpose**: Call-to-action buttons with gradient effects (e.g., "Submit Proposal")
**Features**:
- Primary variant: Cyan to blue gradient with neon colors
- Secondary variant: Gray gradient for less prominent actions
- Hover effects with ring shadows
- Disabled state handling
- Icon support with gap spacing

**Usage**:
```tsx
import { GradientButton } from '@/components/ui/gradient-button';

<GradientButton>
  <Package className="w-4 h-4 mr-2" />
  Create Shipment
</GradientButton>

<GradientButton variant="secondary">
  Cancel
</GradientButton>
```

### 3. Badge.tsx
**Purpose**: Status chips for shipment states (e.g., "Offered", "Delivered")
**Features**:
- 12 predefined status variants with appropriate colors
- Dark mode support with transparency effects
- Uppercase text with tracking for consistency
- Backdrop blur for modern appearance
- Border styling with color coordination

**Supported Variants**:
- `offered`: Blue theme for new proposals
- `pending`: Yellow theme for awaiting status
- `delivered`: Emerald theme for completed deliveries
- `in_transit`: Purple theme for active shipments
- `cancelled`: Red theme for cancelled orders
- `delayed`: Orange theme for delayed shipments
- `active`: Cyan theme for active processes
- `completed`: Green theme for finished tasks
- `failed`: Red theme for failed operations
- `warning`: Amber theme for warnings
- `success`: Green theme for successful operations
- `default`: Gray theme for neutral states

**Usage**:
```tsx
import { Badge } from '@/components/ui/badge';

<Badge variant="delivered">Delivered</Badge>
<Badge variant="in_transit">In Transit</Badge>
<Badge variant="pending">Pending</Badge>
```

### 4. MetricBlock.tsx
**Purpose**: KPI display blocks for analytics and dashboard metrics
**Features**:
- Trend indicators with up/down/neutral arrows
- Icon support for visual categorization
- Optional descriptions for additional context
- Glassmorphism background with hover effects
- Color-coded trend values (green/red/gray)
- Responsive layout with proper spacing

**Usage**:
```tsx
import { MetricBlock } from '@/components/ui/metric-block';
import { DollarSign } from 'lucide-react';

<MetricBlock
  label="Total Revenue"
  value="$125,430"
  icon={<DollarSign className="w-5 h-5" />}
  trend="up"
  trendValue="+15.3%"
  description="vs last month"
/>
```

## Design System Integration

### Color Scheme
- **Primary**: Cyan (#06b6d4) - Used for primary actions and highlights
- **Accent**: Blue (#3b82f6) - Used for secondary elements
- **Background**: Dark blue (#0f172a) - Used for dark mode backgrounds
- **Transparency**: 80-95% opacity for glassmorphism effects

### Typography
- **Font Family**: Inter with ui-sans-serif fallback
- **Font Weights**: Medium (500) for labels, Bold (700) for values
- **Text Sizes**: xs (12px) for badges, sm (14px) for labels, 2xl (24px) for metric values

### Animations
- **Transitions**: 200-300ms duration for smooth interactions
- **Hover Effects**: Increased opacity, shadow enhancement, ring animations
- **Backdrop Blur**: Enhanced visual depth with blur-lg effects

## Implementation Examples

### Dashboard Metrics Grid
```tsx
<GlassCard>
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    <MetricBlock
      label="Active Shipments"
      value="1,247"
      icon={<Package className="w-5 h-5" />}
      trend="up"
      trendValue="+8.2%"
    />
    {/* More metrics */}
  </div>
</GlassCard>
```

### Status Overview Section
```tsx
<GlassCard>
  <h3>Recent Shipments</h3>
  <div className="space-y-3">
    {shipments.map(shipment => (
      <div key={shipment.id} className="flex justify-between">
        <span>{shipment.trackingNumber}</span>
        <Badge variant={shipment.status}>{shipment.status}</Badge>
      </div>
    ))}
  </div>
</GlassCard>
```

### Action Panel
```tsx
<GlassCard>
  <h3>Quick Actions</h3>
  <div className="flex gap-3">
    <GradientButton>
      <Plus className="w-4 h-4 mr-2" />
      New Shipment
    </GradientButton>
    <GradientButton variant="secondary">
      View Reports
    </GradientButton>
  </div>
</GlassCard>
```

## Best Practices

1. **Consistent Spacing**: Use standardized padding and margins across components
2. **Color Harmony**: Stick to the defined neon color palette for brand consistency
3. **Accessibility**: Ensure sufficient color contrast in both light and dark modes
4. **Performance**: Leverage CSS transitions for smooth animations without JavaScript overhead
5. **Responsive Design**: Components adapt to different screen sizes automatically

## Dark Mode Support

All components include comprehensive dark mode support with:
- Automatic theme detection and switching
- Proper contrast ratios for accessibility
- Glassmorphism effects optimized for dark backgrounds
- Color variants that work in both light and dark themes