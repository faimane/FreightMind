import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertOctagon, ArrowLeft, Home, Search, MapPin } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [_, navigate] = useLocation();
  
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-8">
      <div className="w-full max-w-md text-center">
        <div className="mb-6">
          <div className="relative mx-auto">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-full blur opacity-30"></div>
            <div className="relative w-20 h-20 mx-auto bg-white dark:bg-gray-900 rounded-full flex items-center justify-center border-4 border-gray-100 dark:border-gray-800 shadow-xl">
              <AlertOctagon className="h-10 w-10 text-primary" />
            </div>
          </div>
        </div>
        
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
          404
        </h1>
        <h2 className="text-2xl font-semibold text-foreground mb-3">
          Page Not Found
        </h2>
        
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border border-gray-100 dark:border-gray-800 shadow-md mb-8 overflow-hidden">
          <CardContent className="p-5">
            <div className="rounded-lg bg-muted/30 p-4 mb-4">
              <div className="flex items-center">
                <Search className="h-5 w-5 text-muted-foreground mr-2" />
                <div className="text-muted-foreground font-mono text-sm truncate">
                  {window.location.pathname}
                </div>
              </div>
            </div>
            <p className="text-foreground mb-3">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <div className="flex items-center justify-center text-muted-foreground text-sm border-t border-dashed border-gray-200 dark:border-gray-700 pt-3 mt-3">
              <MapPin className="h-4 w-4 mr-1" />
              <span>Location not found in application routes</span>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button 
            onClick={() => navigate("/")}
            className="flex items-center gap-2 rounded-full"
          >
            <Home className="h-4 w-4" />
            <span>Go to Dashboard</span>
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => window.history.back()}
            className="flex items-center gap-2 rounded-full border-primary/20 text-primary hover:bg-primary/5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back</span>
          </Button>
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-muted-foreground">
        <p>If you believe this is an error, please contact support.</p>
        <p className="mt-1">&copy; {new Date().getFullYear()} FreightMind. All rights reserved.</p>
      </div>
    </div>
  );
}
