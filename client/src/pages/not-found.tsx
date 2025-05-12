import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertOctagon, ArrowLeft, Home, Search, MapPin } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [_, navigate] = useLocation();
  
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-3 sm:px-4 py-6 sm:py-8">
      <div className="w-full max-w-md text-center">
        <div className="mb-4 sm:mb-6">
          <div className="relative mx-auto">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-full blur opacity-30"></div>
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-white dark:bg-gray-900 rounded-full flex items-center justify-center border-4 border-gray-100 dark:border-gray-800 shadow-xl">
              <AlertOctagon className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
            </div>
          </div>
        </div>
        
        <h1 className="text-responsive-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2 sm:mb-3">
          404
        </h1>
        <h2 className="text-responsive-xl font-semibold text-foreground mb-2 sm:mb-3">
          Page Not Found
        </h2>
        
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-gray-100 dark:border-gray-800 shadow-md mb-6 sm:mb-8 overflow-hidden">
          <CardContent className="p-4 sm:p-5">
            <div className="rounded-lg bg-muted/30 p-3 sm:p-4 mb-3 sm:mb-4">
              <div className="flex items-center">
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mr-1.5 sm:mr-2" />
                <div className="text-muted-foreground font-mono text-xs sm:text-sm truncate">
                  {window.location.pathname}
                </div>
              </div>
            </div>
            <p className="text-foreground text-sm sm:text-base mb-2 sm:mb-3">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <div className="flex items-center justify-center text-muted-foreground text-xs sm:text-sm border-t border-dashed border-gray-200 dark:border-gray-700 pt-2 sm:pt-3 mt-2 sm:mt-3">
              <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
              <span>Location not found in application routes</span>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
          <Button 
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 sm:gap-2 rounded-full text-xs sm:text-sm h-9 sm:h-10"
          >
            <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Go to Dashboard</span>
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => window.history.back()}
            className="flex items-center gap-1.5 sm:gap-2 rounded-full border-primary/20 text-primary hover:bg-primary/5 text-xs sm:text-sm h-9 sm:h-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Go Back</span>
          </Button>
        </div>
      </div>
      
      <div className="mt-6 sm:mt-8 text-center text-[10px] sm:text-xs text-muted-foreground">
        <p>If you believe this is an error, please contact support.</p>
        <p className="mt-0.5 sm:mt-1">&copy; {new Date().getFullYear()} FreightMind. All rights reserved.</p>
      </div>
    </div>
  );
}
