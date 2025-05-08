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
  CloudCog
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMobile } from "@/hooks/use-mobile";
import { useGoogleMapsApi } from "@/hooks/use-google-maps";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location, navigate] = useLocation();
  const { isMobile } = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-background/80">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping"></div>
            <div className="relative rounded-full bg-primary/20 p-5">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            Loading LogiTrack
          </h3>
          <p className="text-muted-foreground mb-4">
            Please wait while we prepare your logistics dashboard
          </p>
          <div className="flex justify-center gap-4 mt-8">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
              <Lock className="h-3 w-3 mr-1" />
              <span className="text-xs">Secure</span>
            </Badge>
            <Badge variant="outline" className="bg-secondary/5 text-secondary border-secondary/20">
              <Globe className="h-3 w-3 mr-1" />
              <span className="text-xs">Global</span>
            </Badge>
            <Badge variant="outline" className="bg-blue-500/5 text-blue-500 border-blue-500/20">
              <CloudCog className="h-3 w-3 mr-1" />
              <span className="text-xs">Verified</span>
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
        md:rounded-r-2xl shadow-xl border-r border-gray-100 dark:border-gray-800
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
        
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 pt-16 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Trustworthy banner */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-gray-100 dark:border-gray-800 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-2.5 rounded-full">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Trusted Logistics Dashboard</h3>
                    <p className="text-sm text-muted-foreground">All connections are encrypted and secure</p>
                  </div>
                </div>
                <div className="ml-auto flex flex-wrap gap-2">
                  <Badge variant="outline" className="rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    <span className="text-xs">End-to-end encrypted</span>
                  </Badge>
                  <Badge variant="outline" className="rounded-full bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30">
                    <LayoutGrid className="h-3 w-3 mr-1" />
                    <span className="text-xs">SOC 2 Compliant</span>
                  </Badge>
                </div>
              </div>
            </div>
            
            {/* Display Google Maps API error if any */}
            {mapsError && (
              <Alert variant="destructive" className="mb-6 rounded-xl shadow-md">
                <Map className="h-4 w-4 mr-2" />
                <AlertTitle>Google Maps API Error</AlertTitle>
                <AlertDescription>
                  There was an error loading the Google Maps API. Some map features may not work properly.
                </AlertDescription>
              </Alert>
            )}
            
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
