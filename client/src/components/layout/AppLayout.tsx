import { ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
import { LanguageTransition } from "@/components/ui/language-transition";

interface AppLayoutProps {
  children: ReactNode;
}

// Language configuration is now imported from language-context.tsx

export default function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location, navigate] = useLocation();
  const { isMobile } = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(true); // Initialize as visible
  const { currentLanguage } = useLanguage();
  const { t } = useTranslation();
  const { isLoaded: mapsLoaded, loadError: mapsError } = useGoogleMapsApi(['places', 'geometry']);
  
  // Set initial sidebar state based on device size
  useEffect(() => {
    // On mobile devices, sidebar is closed by default
    // On desktop/tablet, sidebar is always visible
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
              {t('common.loading_app')}
            </h3>
            <p className="text-muted-foreground mb-4">
              {t('common.preparing_dashboard')}
            </p>
            
            <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full animate-pulse" style={{width: '75%'}}></div>
            </div>
            
            <div className="flex items-center justify-center">
              <Timer className="h-4 w-4 text-muted-foreground mr-1.5" />
              <span className="text-xs text-muted-foreground">{t('common.initializing_security')}</span>
            </div>
          </div>
          
          <div className="flex justify-center flex-wrap gap-2 mt-4">
            <Badge variant="outline" className="rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30 shadow-sm">
              <Lock className="h-3 w-3 mr-1" />
              <span className="text-xs">{t('common.security.encryption')}</span>
            </Badge>
            <Badge variant="outline" className="rounded-full bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30 shadow-sm">
              <Globe className="h-3 w-3 mr-1" />
              <span className="text-xs">{t('common.security.global_infrastructure')}</span>
            </Badge>
            <Badge variant="outline" className="rounded-full bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/30 shadow-sm">
              <BadgeCheck className="h-3 w-3 mr-1" />
              <span className="text-xs">{t('common.security.compliance')}</span>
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
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-50 via-gray-50/80 to-blue-50/30 dark:from-gray-950 dark:via-gray-950/80 dark:to-blue-950/30 text-foreground">
      {/* Language transition overlay - shown when changing languages */}
      <LanguageTransition />
      
      {/* Sidebar - Enhanced with smooth animations and better visual hierarchy */}
      <div className={`
        ${isMobile ? (sidebarOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
        transform transition-all duration-500 ease-out
        fixed inset-y-0 left-0 z-40 w-64 md:w-72 lg:w-80 md:relative md:translate-x-0
        bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl text-sidebar-foreground overflow-hidden
        rounded-r-2xl md:rounded-r-3xl shadow-2xl border-r border-white/20 dark:border-gray-800/50
        before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/5 before:to-transparent before:pointer-events-none
        hover:shadow-3xl transition-shadow duration-300
      `}>
        <Sidebar />
      </div>
      
      {/* Enhanced backdrop for mobile sidebar with smooth animations */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-30 md:hidden animate-in fade-in duration-300"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Enhanced Mobile menu toggle with improved animations and accessibility */}
        <Button 
          variant="default" 
          size="icon" 
          className={`
            fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 md:hidden 
            w-14 h-14 sm:w-16 sm:h-16 rounded-full text-white 
            flex items-center justify-center border-4 border-white/80 dark:border-gray-900/80 
            shadow-[0_8px_32px_rgba(59,130,246,0.3)] hover:shadow-[0_12px_40px_rgba(59,130,246,0.4)]
            transition-all duration-300 ease-out hover:scale-110 active:scale-95
            ${sidebarOpen ? 'rotate-180' : 'rotate-0'}
          `}
          onClick={toggleSidebar}
          aria-label={t('navigation.toggle_sidebar')}
          style={{
            background: "linear-gradient(145deg, rgba(59, 130, 246, 0.95), rgba(37, 99, 235, 0.95))"
          }}
        >
          <div className="relative flex items-center justify-center">
            {/* Enhanced pulsing background effect */}
            <div className="absolute inset-0 rounded-full bg-white/30 animate-pulse" style={{ animationDuration: '2s' }}></div>
            
            {/* Rotating gradient ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-spin" style={{ animationDuration: '3s' }}></div>
            
            {/* Central icon with smooth rotation */}
            <Menu className={`h-7 w-7 sm:h-8 sm:w-8 z-10 relative transition-transform duration-300 ${sidebarOpen ? 'rotate-90' : 'rotate-0'}`} />
            
            {/* Animated notification indicator */}
            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold border-2 border-white animate-bounce"></span>
          </div>
        </Button>
        
        <Header />
        
        {/* Enhanced Main content with dynamic background and improved visual hierarchy */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50/50 via-white/30 to-blue-50/20 dark:from-gray-950/50 dark:via-gray-900/30 dark:to-blue-950/20 pt-40 sm:pt-44 md:pt-48 px-2 sm:px-3 md:px-4 py-3 sm:py-4 pb-20 sm:pb-16 md:pb-4 md:py-5 lg:py-6 relative">
          {/* Animated background pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_120%,rgba(59,130,246,0.05),transparent_70%)] pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto relative z-10">
            {/* Enhanced Google Maps API error display with better animations */}
            {mapsError && (
              <Alert variant="destructive" className="mb-3 sm:mb-4 md:mb-6 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl border-red-200 dark:border-red-800/50 bg-red-50/80 dark:bg-red-950/20 backdrop-blur-sm animate-in slide-in-from-top duration-500">
                <ShieldAlert className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-red-600 dark:text-red-400" />
                <AlertTitle className="text-sm sm:text-base font-semibold text-red-800 dark:text-red-200">
                  {t('common.maps_error.title')}
                </AlertTitle>
                <AlertDescription className="text-xs sm:text-sm text-red-700 dark:text-red-300 mt-1">
                  {t('common.maps_error.description')}
                </AlertDescription>
              </Alert>
            )}
            
            {/* Content wrapper with improved visual effects */}
            <div className="animate-in fade-in slide-in-from-bottom duration-700">
              {children}
            </div>
            
            {/* Enhanced Footer with gradient background and improved typography */}
            <footer className="mt-8 sm:mt-12 md:mt-16 pb-3 sm:pb-4 text-center">
              <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg mx-auto max-w-md">
                <div className="text-[10px] sm:text-xs text-muted-foreground space-y-1">
                  <p className="font-medium">
                    &copy; {new Date().getFullYear()} {t('common.footer.copyright')}
                  </p>
                  <p className="text-xs sm:text-sm bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-medium">
                    {t('common.footer.tagline')}
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}