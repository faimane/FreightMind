import { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Loader2, Menu, Map, Shield, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMobile } from "@/hooks/use-mobile";
import { useGoogleMapsApi } from "@/hooks/use-google-maps";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [location, navigate] = useLocation();
  const { isMobile } = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const { isLoaded: mapsLoaded, loadError: mapsError } = useGoogleMapsApi(['places', 'geometry']);
  
  // Update sidebar visibility when screen size changes
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated && location !== "/login") {
      navigate("/login");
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="rounded-full bg-primary/10 p-3 mb-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Loading LogiTrack</h3>
        <p className="text-muted-foreground">Please wait while we load your logistics dashboard</p>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return null;
  }
  
  // Toggle sidebar visibility
  const toggleSidebar = () => setSidebarOpen(prev => !prev);
  
  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar - conditionally shown based on state */}
      <div className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        transform transition-transform duration-200 ease-in-out
        fixed inset-y-0 left-0 z-30 w-72 md:relative md:translate-x-0
        bg-sidebar-background text-sidebar-foreground rounded-r-xl shadow-lg
      `}>
        <Sidebar />
      </div>
      
      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && isMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile menu toggle */}
        {isMobile && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 left-4 z-40 md:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-6 w-6" />
          </Button>
        )}
        
        <Header />
        
        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Trustworthy banner */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4 mb-6 border border-primary/20">
              <div className="flex items-center space-x-3">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Secure Logistics Dashboard</h3>
                  <p className="text-sm text-muted-foreground">Your data is encrypted and protected</p>
                </div>
                <div className="ml-auto flex items-center bg-secondary/20 px-3 py-1 rounded-full">
                  <Check className="h-4 w-4 text-secondary mr-1" />
                  <span className="text-xs font-medium text-secondary">Verified</span>
                </div>
              </div>
            </div>
            
            {/* Display Google Maps API error if any */}
            {mapsError && (
              <Alert variant="destructive" className="mb-4 rounded-xl">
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
