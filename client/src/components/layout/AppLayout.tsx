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
  const { currentLanguage, setLanguage, t } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { isLoaded: mapsLoaded, loadError: mapsError } = useGoogleMapsApi(['places', 'geometry']);
  
  // Update sidebar visibility when screen size changes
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
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        transform transition-transform duration-300 ease-in-out
        fixed inset-y-0 left-0 z-50 w-72 md:relative md:translate-x-0
        bg-white dark:bg-gray-900 text-sidebar-foreground 
        md:rounded-r-3xl shadow-xl border-r border-gray-100 dark:border-gray-800
      `}>
        <Sidebar />
      </div>
      
      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile menu toggle */}
        {isMobile && (
          <Button 
            variant="outline" 
            size="icon" 
            className="absolute top-4 left-4 z-30 md:hidden rounded-full bg-white/90 dark:bg-gray-800/90 shadow-md border border-gray-100 dark:border-gray-700"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        
        <Header />
        
        {/* Fixed Trustworthy banner */}
        <div className="fixed top-16 left-0 right-0 z-30 px-4 md:px-6 lg:px-8 pt-4">
          <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-r from-white/90 to-white/80 dark:from-gray-900/90 dark:to-gray-900/80 backdrop-blur-sm rounded-3xl p-4 md:p-5 border border-gray-100 dark:border-gray-800 shadow-lg relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-40 h-40 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full blur-3xl"></div>
              <div className="absolute -left-20 -bottom-20 w-40 h-40 bg-gradient-to-tr from-secondary/5 to-primary/5 rounded-full blur-3xl"></div>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 relative">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute -inset-1.5 bg-gradient-to-r from-primary/40 to-secondary/40 rounded-full blur-sm opacity-70"></div>
                    <div className="relative bg-gradient-to-r from-primary to-secondary rounded-full p-2.5 shadow-lg">
                      <Shield className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Trusted Logistics Platform</h3>
                    <p className="text-sm text-muted-foreground">Enterprise-grade security for your supply chain</p>
                  </div>
                </div>
                
                <div className="ml-auto flex flex-wrap gap-2">
                  <Badge variant="outline" className="rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30 gap-1 shadow-sm">
                    <CheckCircle2 className="h-3 w-3" />
                    <span className="text-xs">Verified Secure</span>
                  </Badge>
                  <Badge variant="outline" className="rounded-full bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30 gap-1 shadow-sm">
                    <Star className="h-3 w-3" />
                    <span className="text-xs">4.9/5 Rated</span>
                  </Badge>
                  <Badge variant="outline" className="rounded-full bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/30 gap-1 shadow-sm">
                    <Settings2 className="h-3 w-3" />
                    <span className="text-xs">SOC 2 Compliant</span>
                  </Badge>
                </div>
              </div>
              
              <Separator className="my-3 bg-gray-100 dark:bg-gray-800" />
              
              <div className="flex items-center justify-between flex-wrap text-xs">
                <div className="flex items-center text-muted-foreground gap-1.5">
                  <div className="flex items-center">
                    <Sparkles className="h-3 w-3 text-amber-500 mr-1" />
                    <span>AI-Powered Insights</span>
                  </div>
                  <span className="mx-1.5">•</span>
                  <div 
                    className="flex items-center relative"
                  >
                    <Globe className="h-3 w-3 text-blue-500 mr-1" />
                    <button 
                      type="button"
                      className="flex items-center gap-1.5 cursor-pointer focus:outline-none py-1 px-2 bg-opacity-50 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 transition-all duration-150 shadow-sm"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      aria-haspopup="true" 
                      aria-expanded={dropdownOpen}
                    >
                      <span className="text-sm">{languageFlags[currentLanguage]}</span>
                      <span className="ml-0.5 font-medium">{languageLabels[currentLanguage]}</span>
                      <ChevronDown className="h-3 w-3 opacity-60" />
                    </button>
                    
                    {/* Language dropdown */}
                    {dropdownOpen && (
                      <div 
                        className="language-dropdown fixed mt-6 ml-5 z-[9999] bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-1.5 min-w-[160px] max-h-[200px] overflow-y-auto backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95"
                        style={{ overscrollBehavior: 'contain' }}
                      >
                        <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground border-b border-gray-100 dark:border-gray-800 mb-1">
                          {t('common.language')}
                        </div>
                        {(Object.keys(languageLabels) as Array<Language>).map((lang) => (
                          <button 
                            key={lang}
                            className={`w-full text-left px-3 py-2 mb-0.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded flex items-center gap-2.5 transition-colors ${
                              currentLanguage === lang ? 'bg-primary/10 text-primary font-medium' : ''
                            }`}
                            onClick={() => {
                              setLanguage(lang);
                              setDropdownOpen(false);
                            }}
                          >
                            <span className="text-base">{languageFlags[lang]}</span> 
                            <span>{languageLabels[lang]}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    
                    {/* Click outside to close dropdown */}
                    {dropdownOpen && (
                      <div 
                        className="fixed inset-0 z-[9998]" 
                        onClick={() => setDropdownOpen(false)}
                      />
                    )}
                  </div>
                  <span className="mx-1.5">•</span>
                  <div className="flex items-center">
                    <Shield className="h-3 w-3 text-green-500 mr-1" />
                    <span>Encrypted Data</span>
                  </div>
                </div>
                
                <Button variant="link" size="sm" className="h-auto p-0 text-xs text-primary flex items-center gap-1">
                  <span>View Security Details</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main content with adjusted top padding to account for fixed header and banner */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 pt-[calc(4rem+9rem)] p-4 md:p-6 lg:p-8">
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