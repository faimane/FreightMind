import * as React from "react";

// Standard responsive breakpoints
const breakpoints = {
  xs: 480,    // Extra small devices (phones)
  sm: 640,    // Small devices (large phones, small tablets)
  md: 768,    // Medium devices (tablets)
  lg: 1024,   // Large devices (laptops/desktops)
  xl: 1280,   // Extra large devices (large desktops)
  xxl: 1536   // Ultra wide screens
};

type Breakpoint = keyof typeof breakpoints;
type DeviceSize = {
  isExtraSmallMobile: boolean; // below xs (< 480px)
  isMobile: boolean;           // below md (< 768px)
  isTablet: boolean;           // md to lg (768px - 1280px) 
  isDesktop: boolean;          // xl and up (>= 1280px)
  isTouch: boolean;            // xs to lg (< 1280px)
  width: number | null;        // Current width
  breakpoint: Breakpoint;      // Current breakpoint name
  lessThan: (size: Breakpoint) => boolean;  // Helper for custom checks
  greaterThan: (size: Breakpoint) => boolean;  // Helper for custom checks
};

/**
 * Enhanced hook for responsive design that provides multiple breakpoints
 * and helper methods for different device sizes
 */
export function useMobile(): DeviceSize {
  const [width, setWidth] = React.useState<number | null>(null);
  
  React.useEffect(() => {
    // Initialize on mount
    setWidth(window.innerWidth);
    
    // Update on resize
    const handleResize = () => {
      setWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Determine current breakpoint
  const getCurrentBreakpoint = (): Breakpoint => {
    if (!width) return 'md'; // Default fallback
    
    if (width < breakpoints.xs) return 'xs';
    if (width < breakpoints.sm) return 'sm';
    if (width < breakpoints.md) return 'md';
    if (width < breakpoints.lg) return 'lg';
    if (width < breakpoints.xl) return 'xl';
    return 'xxl';
  };
  
  const breakpoint = getCurrentBreakpoint();
  
  // Helper methods for common device types
  const isExtraSmallMobile = width !== null && width < breakpoints.xs;
  const isMobile = width !== null && width < breakpoints.md;  
  const isTablet = width !== null && width >= breakpoints.md && width < breakpoints.xl;
  const isDesktop = width !== null && width >= breakpoints.xl;
  const isTouch = width !== null && width < breakpoints.xl;
  
  // Helper methods for custom breakpoint checks
  const lessThan = (size: Breakpoint): boolean => {
    return width !== null && width < breakpoints[size];
  };
  
  const greaterThan = (size: Breakpoint): boolean => {
    return width !== null && width >= breakpoints[size];
  };
  
  return {
    isExtraSmallMobile,
    isMobile,
    isTablet,
    isDesktop,
    isTouch,
    width,
    breakpoint,
    lessThan,
    greaterThan
  };
}
