import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { 
  Search as SearchIcon, 
  Bell as BellIcon, 
  HelpCircle as HelpIcon,
  LogOut as LogOutIcon,
  User as UserIcon,
  Settings as SettingsIcon,
  ShieldCheck,
  Shield
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ui/theme-provider";
import { useMobile } from "@/hooks/use-mobile";

export default function Header() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [pageTitle, setPageTitle] = useState("Dashboard");
  const { isMobile, isTablet } = useMobile();
  
  useEffect(() => {
    // Set page title based on current location
    const path = location.split("/")[1] || "dashboard";
    setPageTitle(
      path.charAt(0).toUpperCase() + 
      path.slice(1).replace(/-/g, " ")
    );
  }, [location]);
  
  const handleLogout = async () => {
    await logoutMutation.mutate();
  };
  
  return (
    <header className="bg-white dark:bg-gray-900 z-10 px-4 py-4 shadow-sm">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {pageTitle}
            </h2>
          </div>
          
          <div className="flex items-center space-x-3 md:space-x-4">
            {/* Search field with rounded design */}
            <div className="relative hidden md:block">
              <Input
                type="text"
                placeholder="Search..."
                className="w-64 pl-10 pr-4 py-2 rounded-full border-none bg-gray-100 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            </div>
            
            {/* Theme toggle button */}
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            
            {/* Security badge - desktop only */}
            <div className="hidden md:flex items-center">
              <Button variant="outline" size="sm" className="rounded-full flex items-center gap-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20">
                <ShieldCheck className="h-4 w-4" />
                <span className="font-medium text-xs">Secured</span>
              </Button>
            </div>
            
            {/* Notifications button */}
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <BellIcon className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive"></span>
            </Button>
            
            {/* User dropdown menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full overflow-hidden border-2 border-primary">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                    <span className="font-semibold">
                      {user?.fullName?.charAt(0) || 'U'}
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center">
                    <span className="font-semibold text-lg">
                      {user?.fullName?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{user?.fullName || 'User'}</p>
                    <div className="flex items-center">
                      <Shield className="h-3 w-3 text-secondary mr-1" />
                      <p className="text-xs text-muted-foreground">
                        {user?.role === "admin" ? "Administrator" :
                         user?.role === "warehouse_staff" ? "Warehouse Staff" :
                         user?.role === "driver" ? "Driver" : "Client"}
                      </p>
                    </div>
                  </div>
                </div>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800">
                  <SettingsIcon className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                
                {/* Only show mobile-specific items on small screens */}
                {isMobile && (
                  <>
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800">
                      <SearchIcon className="mr-2 h-4 w-4" />
                      <span>Search</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800">
                      <ThemeToggle />
                      <span className="ml-2">Toggle Theme</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800">
                      <HelpIcon className="mr-2 h-4 w-4" />
                      <span>Help Center</span>
                    </DropdownMenuItem>
                  </>
                )}
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="rounded-lg cursor-pointer text-destructive focus:bg-destructive/10"
                >
                  <LogOutIcon className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
