import { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { 
  Loader2, 
  Menu, 
  Map, 
  Shield, 
  CheckCircle2, 
  Lock, 
  LayoutGrid, 
  Globe, 
  CloudCog,
  ShieldAlert,
  BadgeCheck,
  Settings2,
  Star,
  Sparkles,
  ArrowRight,
  Timer,
  ShieldCheck,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMobile } from "@/hooks/use-mobile";
import { useGoogleMapsApi } from "@/hooks/use-google-maps";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLanguage, Language, languageLabels, languageFlags } from "@/lib/language-context";

interface AppLayoutProps {
  children: ReactNode;
}

// Language configuration is now imported from language-context.tsx

export default function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location, navigate] = useLocation();
  const { isMobile } = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const { currentLanguage, t } = useLanguage();
  const { isLoaded: mapsLoaded, loadError: mapsError } = useGoogleMapsApi(['places', 'geometry']);
  
  // Set initial sidebar state based on device size
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !location.startsWith("/auth")) {
      navigate("/auth");
    }
  }, [isAuthenticated, isLoading, location, navigate]);
  
  useEffect(() => {
    // Close sidebar on mobile when navigating
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location, isMobile]);
  
  useEffect(() => {
    // Log Google Maps loading status for debugging
    if (mapsLoaded) {
      console.log("Google Maps API loaded successfully");
    } else if (mapsError) {
      console.error("Error loading Google Maps API:", mapsError);
    }
  }, [mapsLoaded, mapsError]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-primary/5 via-background to-secondary/5">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/30 to-secondary/30 animate-pulse blur-sm"></div>
            <div className="absolute inset-3 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 animate-ping"></div>
            <div className="relative rounded-full bg-white/90 dark:bg-gray-900/90 shadow-xl p-6 border border-gray-100 dark:border-gray-800">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-lg mb-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
              Loading LogiTrack
            </h3>
            <p className="text-muted-foreground mb-4">
              Preparing your secure logistics dashboard...
            </p>
            
            <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full animate-pulse" style={{width: '75%'}}></div>
            </div>
            
            <div className="flex items-center justify-center">
              <Timer className="h-4 w-4 text-muted-foreground mr-1.5" />
              <span className="text-xs text-muted-foreground">Initializing security protocols</span>
            </div>
          </div>
          
          <div className="flex justify-center flex-wrap gap-2 mt-4">
            <Badge variant="outline" className="rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30 shadow-sm">
              <Lock className="h-3 w-3 mr-1" />
              <span className="text-xs">End-to-End Encryption</span>
            </Badge>
            <Badge variant="outline" className="rounded-full bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30 shadow-sm">
              <Globe className="h-3 w-3 mr-1" />
              <span className="text-xs">Global Infrastructure</span>
            </Badge>
            <Badge variant="outline" className="rounded-full bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/30 shadow-sm">
              <BadgeCheck className="h-3 w-3 mr-1" />
              <span className="text-xs">SOC 2 Compliant</span>
            </Badge>
          </div>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return null;
  }
  
  // Toggle sidebar visibility
  const toggleSidebar = () => setSidebarOpen(prev => !prev);
  
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950 text-foreground">
      {/* Sidebar - conditionally shown based on state */}
      <div className={`
        ${isMobile ? (sidebarOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        transform transition-transform duration-300 ease-in-out
        fixed inset-y-0 left-0 z-10 w-72 md:relative md:translate-x-0
        bg-white dark:bg-gray-900 text-sidebar-foreground 
        md:rounded-r-3xl shadow-xl border-r border-gray-100 dark:border-gray-800
      `}>
        <Sidebar />
      </div>
      
      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-9 md:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile menu toggle - Futuristic floating action button */}
        <Button 
          variant="default" 
          size="icon" 
          className="fixed bottom-8 right-8 z-50 md:hidden w-16 h-16 rounded-full bg-primary/90 text-white hover:bg-primary menu-button-float flex items-center justify-center border-[3px] border-white/80 backdrop-blur-sm"
          onClick={toggleSidebar}
          style={{
            background: "linear-gradient(145deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9))"
          }}
        >
          <div className="relative">
            {/* Outer futuristic rotating rings */}
            <div className="absolute inset-0 rounded-full border border-white/30 menu-icon-rotate" 
                 style={{ width: '130%', height: '130%', top: '-15%', left: '-15%', animationDirection: 'reverse', animationDuration: '15s' }}>
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-white/50 menu-icon-rotate" 
                 style={{ width: '120%', height: '120%', top: '-10%', left: '-10%' }}>
            </div>
            
            {/* Central spinning icon - modern futuristic design */}
            <div className="menu-icon-rotate" style={{ animationDuration: "20s" }}>
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Outer circle */}
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" />
                
                {/* Hexagon shape */}
                <path d="M12 4L18.5 8V16L12 20L5.5 16V8L12 4Z" stroke="white" strokeWidth="1.2" />
                
                {/* Center dot */}
                <circle cx="12" cy="12" r="2" fill="white" />
                
                {/* Tech circuit lines */}
                <path d="M12 4V6" stroke="white" strokeWidth="1" />
                <path d="M12 18V20" stroke="white" strokeWidth="1" />
                <path d="M18.5 8L16.5 9" stroke="white" strokeWidth="1" />
                <path d="M18.5 16L16.5 15" stroke="white" strokeWidth="1" />
                <path d="M5.5 8L7.5 9" stroke="white" strokeWidth="1" />
                <path d="M5.5 16L7.5 15" stroke="white" strokeWidth="1" />
              </svg>
            </div>
            
            {/* Glowing dot indicator */}
            <span className="absolute -top-1 -right-1 bg-white text-primary rounded-full w-4 h-4 flex items-center justify-center animate-pulse shadow-[0_0_5px_2px_rgba(255,255,255,0.7)]"></span>
          </div>
        </Button>
        
        <Header />
        
        {/* Main content with adjusted padding for fixed header and mobile menu */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 pt-16 p-4 pb-24 md:pb-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Display Google Maps API error if any */}
            {mapsError && (
              <Alert variant="destructive" className="mb-6 rounded-xl shadow-md">
                <ShieldAlert className="h-4 w-4 mr-2" />
                <AlertTitle>Google Maps API Error</AlertTitle>
                <AlertDescription>
                  There was an issue loading the Google Maps API. Some location features may not work properly.
                </AlertDescription>
              </Alert>
            )}
            
            {children}
            
            {/* Footer copyright info */}
            <div className="mt-8 pb-4 text-center text-xs text-muted-foreground">
              <p>&copy; {new Date().getFullYear()} LogiTrack. All rights reserved.</p>
              <p className="mt-1">Trusted by logistics professionals worldwide.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}