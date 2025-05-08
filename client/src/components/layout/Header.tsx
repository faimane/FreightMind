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
  Settings as SettingsIcon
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
    <header className="bg-white dark:bg-gray-800 shadow-sm z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{pageTitle}</h2>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Hide search on mobile */}
            {!isMobile && (
              <div className="relative hidden md:block">
                <Input
                  type="text"
                  placeholder="Search..."
                  className="w-48 md:w-64 pl-10 pr-4 py-2 rounded-md border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>
            )}
            
            {/* Theme toggle button */}
            <ThemeToggle />
            
            {/* Notifications button */}
            <Button variant="ghost" size="icon" className="relative">
              <BellIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive"></span>
            </Button>
            
            {/* Help button - hide on mobile */}
            {!isMobile && (
              <Button variant="ghost" size="icon">
                <HelpIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </Button>
            )}
            
            {/* User dropdown menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                    <span className="font-semibold">
                      {user?.fullName?.charAt(0) || 'U'}
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <SettingsIcon className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {/* Only show mobile-specific items on small screens */}
                {isMobile && (
                  <>
                    <DropdownMenuItem>
                      <SearchIcon className="mr-2 h-4 w-4" />
                      <span>Search</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <HelpIcon className="mr-2 h-4 w-4" />
                      <span>Help</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={handleLogout}>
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
