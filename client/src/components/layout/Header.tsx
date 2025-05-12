import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage, Language, languageLabels, languageFlags } from "@/lib/language-context";
import { 
  Search as SearchIcon, 
  Bell as BellIcon, 
  HelpCircle as HelpIcon,
  LogOut as LogOutIcon,
  User as UserIcon,
  Settings as SettingsIcon,
  ShieldCheck,
  Shield,
  Check,
  Mail,
  BadgeHelp,
  ChevronDown,
  Home,
  Package,
  Warehouse,
  Crown,
  Globe,
  Clock
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ui/theme-provider";
import { useMobile } from "@/hooks/use-mobile";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  const [location, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [pageTitle, setPageTitle] = useState("Dashboard");
  const { isMobile, isTablet } = useMobile();
  const { t, currentLanguage, setLanguage, isRtl } = useLanguage();
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="border-b border-gray-100 dark:border-gray-800">
        <div className="flex h-12 xs:h-14 sm:h-16 items-center justify-between px-1.5 xs:px-2 sm:px-4 md:px-6">
          <div className="md:hidden w-5 xs:w-6 sm:w-8"></div>
          
          <div className={`flex items-center ${isRtl ? 'space-x-reverse space-x-0.5 xs:space-x-reverse xs:space-x-0.5 sm:space-x-reverse sm:space-x-1 md:space-x-reverse md:space-x-3' : 'space-x-0.5 xs:space-x-0.5 sm:space-x-1 md:space-x-3'}`}>
            
            {/* Language selector dropdown - always visible with fixed positioning and higher z-index */}
            <div className="relative z-50">
              <DropdownMenu open={languageDropdownOpen} onOpenChange={setLanguageDropdownOpen}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-6 xs:h-7 sm:h-9 px-1.5 xs:px-2 sm:px-3 rounded-md sm:rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-sm sm:shadow-md flex items-center gap-0.5 xs:gap-1 sm:gap-1.5"
                    dir={isRtl ? 'rtl' : 'ltr'}
                    style={{ direction: isRtl ? 'rtl' : 'ltr' }}
                  >
                    <div className="flex items-center gap-0.5 xs:gap-1 sm:gap-1.5" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
                      <Globe className="h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4 text-primary" />
                      <span className="text-[9px] xs:text-[10px] sm:text-xs font-medium">{languageFlags[currentLanguage]} <span className="hidden xs:inline-block">{languageLabels[currentLanguage]}</span></span>
                      <ChevronDown className="h-2 xs:h-2.5 sm:h-3 w-2 xs:w-2.5 sm:w-3 text-muted-foreground" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
              
              <DropdownMenuContent align={isRtl ? "start" : "end"} sideOffset={5} className="w-36 sm:w-40 rounded-lg sm:rounded-xl p-1.5 sm:p-2">
                <DropdownMenuLabel 
                  className={`text-[10px] sm:text-xs text-muted-foreground mb-1 ${isRtl ? 'text-right' : 'text-left'}`} 
                  dir={isRtl ? 'rtl' : 'ltr'}
                  style={{ direction: isRtl ? 'rtl' : 'ltr' }}
                >
                  {t('common.language')}
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator className="mb-1" />
                
                {(Object.keys(languageLabels) as Array<Language>).map((lang) => {
                  const isRtlLang = ['ar'].includes(lang);
                  return (
                    <DropdownMenuItem 
                      key={lang}
                      className={`rounded-md sm:rounded-lg cursor-pointer flex items-center gap-1.5 sm:gap-2 py-1 ${
                        currentLanguage === lang ? 'bg-primary/10 text-primary font-medium' : ''
                      } ${isRtlLang ? 'flex-row-reverse text-right' : 'text-left'}`}
                      onClick={() => setLanguage(lang)}
                      dir={isRtlLang ? 'rtl' : 'ltr'}
                      style={{ direction: isRtlLang ? 'rtl' : 'ltr' }}
                    >
                      <span className="text-sm sm:text-base">{languageFlags[lang]}</span>
                      <span className="text-xs sm:text-sm">{languageLabels[lang]}</span>
                      {currentLanguage === lang && (
                        <Check className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${isRtlLang ? 'mr-auto' : 'ml-auto'}`} />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
            
            {/* Search field with rounded design */}
            <div className="relative hidden lg:block">
              <Input
                type="text"
                placeholder="Search anything..."
                className="w-56 sm:w-64 pl-9 pr-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus-visible:ring-1 focus-visible:ring-primary h-8 sm:h-9 shadow-sm"
              />
              <SearchIcon className="absolute left-3 top-2 h-4 w-4 text-muted-foreground" />
            </div>
            
            {/* Theme toggle button */}
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            
            {/* Security badge - desktop only */}
            <div className="hidden lg:flex">
              <Badge variant="outline" className="gap-1 rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                <ShieldCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span className="text-[10px] sm:text-xs">Secured</span>
              </Badge>
            </div>
            
            {/* Help button - hidden on very small screens */}
            <Button variant="ghost" size="icon" className="relative hidden xs:flex rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 h-7 w-7 xs:h-8 xs:w-8 sm:h-9 sm:w-9">
              <BadgeHelp className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            </Button>
            
            {/* Notifications button */}
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 h-7 w-7 xs:h-8 xs:w-8 sm:h-9 sm:w-9">
              <BellIcon className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-1 xs:w-1.5 sm:w-2 h-1 xs:h-1.5 sm:h-2 rounded-full bg-primary animate-pulse"></span>
            </Button>
            
            {/* User dropdown menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-7 w-7 xs:h-8 xs:w-8 sm:h-9 sm:w-9 rounded-full">
                  <Avatar className="h-7 w-7 xs:h-8 xs:w-8 sm:h-9 sm:w-9 rounded-full ring-1 sm:ring-2 ring-primary/20 ring-offset-1 sm:ring-offset-2 ring-offset-background">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white text-[10px] xs:text-xs sm:text-sm font-medium">
                      {user?.fullName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5 xs:h-3 xs:w-3 sm:h-4 sm:w-4 items-center justify-center rounded-full border-2 border-background bg-green-500 ring-1 ring-white dark:border-gray-800">
                    <Check className="h-1.5 w-1.5 xs:h-2 xs:w-2 sm:h-3 sm:w-3 text-white" />
                  </span>
                </Button>
              </DropdownMenuTrigger>
              
              <DropdownMenuContent align="end" className="w-48 xs:w-56 sm:w-60 rounded-md xs:rounded-lg sm:rounded-xl p-1.5 xs:p-2 sm:p-3">
                <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 px-1 py-1 xs:py-1 sm:py-1.5">
                  <Avatar className="h-8 w-8 xs:h-10 xs:w-10 sm:h-12 sm:w-12 rounded-md xs:rounded-lg sm:rounded-xl ring-1 sm:ring-2 ring-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white text-xs xs:text-sm sm:text-lg font-medium sm:font-semibold rounded-md xs:rounded-lg sm:rounded-xl">
                      {user?.fullName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="font-medium sm:font-semibold text-xs xs:text-sm sm:text-base flex items-center gap-1">
                      {user?.fullName || 'User'}
                      {user?.role === "admin" && (
                        <Crown className="h-2 w-2 xs:h-2.5 xs:w-2.5 sm:h-3 sm:w-3 text-amber-500 ml-0.5" />
                      )}
                    </div>
                    <div className="flex gap-1 items-center mt-0.5">
                      <Badge variant="secondary" className="px-1 py-0 h-3 xs:h-3.5 sm:h-4 text-[7px] xs:text-[8px] sm:text-[10px] rounded-sm">
                        {user?.role === "admin" ? "Admin" :
                         user?.role === "warehouse_staff" ? "Staff" :
                         user?.role === "driver" ? "Driver" : "Client"}
                      </Badge>
                      <span className="w-1 h-1 rounded-full bg-green-500"></span>
                      <span className="text-[8px] xs:text-[10px] sm:text-xs text-muted-foreground">Active</span>
                    </div>
                  </div>
                </div>
                
                <DropdownMenuSeparator className="my-1.5 sm:my-2" />
                
                <DropdownMenuItem className="rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                  <UserIcon className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                  <Mail className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                  <span>Messages</span>
                  <Badge className="ml-auto bg-primary text-[7px] xs:text-[8px] sm:text-[10px] rounded-full h-3 xs:h-3.5 sm:h-4 min-w-3 xs:min-w-3.5 sm:min-w-4 flex items-center justify-center">3</Badge>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                  <SettingsIcon className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                
                {/* Only show mobile-specific items on small screens */}
                {isMobile && (
                  <>
                    <DropdownMenuSeparator className="my-1.5 sm:my-2" />
                    
                    <DropdownMenuItem className="rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                      <SearchIcon className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                      <span>Search</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="flex items-center rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                      <ThemeToggle />
                      <span className="ml-1 xs:ml-1.5 sm:ml-2">Toggle Theme</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="rounded-md sm:rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm">
                      <HelpIcon className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                      <span>Help Center</span>
                    </DropdownMenuItem>
                  </>
                )}
                
                <DropdownMenuSeparator className="my-1.5 sm:my-2" />
                
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="rounded-md sm:rounded-lg cursor-pointer hover:bg-red-50 focus:bg-red-50 dark:hover:bg-red-950/30 dark:focus:bg-red-950/30 hover:text-red-600 focus:text-red-600 dark:hover:text-red-400 dark:focus:text-red-400 py-1 xs:py-1.5 sm:py-2 text-[10px] xs:text-xs sm:text-sm"
                >
                  <LogOutIcon className="mr-1 xs:mr-1.5 sm:mr-2 h-3 xs:h-3.5 sm:h-4 w-3 xs:w-3.5 sm:w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      
      {/* Breadcrumb and current page title */}
      <div className="hidden md:flex items-center justify-between px-4 lg:px-6 py-1.5 sm:py-2 text-xs sm:text-sm text-muted-foreground border-b border-gray-100 dark:border-gray-800/50"
           dir={isRtl ? 'rtl' : 'ltr'}>
        <div className={`flex items-center ${isRtl ? 'flex-row-reverse' : ''} gap-1`}>
          <Link href="/dashboard" className="hover:text-foreground transition-colors">{t('common.home')}</Link>
          <span>/</span>
          <span className="font-medium text-foreground">{pageTitle}</span>
        </div>
        
        <div className={isRtl ? 'text-right' : 'text-left'}>
          <div className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3 text-blue-500 hidden sm:inline-block" />
            {isRtl 
              ? `${t('common.minutesAgo')} 2 :${t('common.lastActivity')}`
              : `${t('common.lastActivity')}: 2 ${t('common.minutesAgo')}`
            }
          </div>
        </div>
      </div>
      
      {/* Mobile breadcrumb - simplified version that shows just the current page title */}
      <div className="flex md:hidden items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs border-b border-gray-100 dark:border-gray-800/50"
           dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="flex items-center gap-1 sm:gap-1.5">
          {location !== "/dashboard" && location !== "/" && (
            <Link href="/dashboard" className="text-primary">
              <Home className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            </Link>
          )}
          <span className="font-medium text-xs sm:text-sm">{pageTitle}</span>
          
          {/* Show page-specific icon next to the title */}
          {pageTitle === 'Shipments' && <Package className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-primary ml-1" />}
          {pageTitle === 'Warehouse' && <Warehouse className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-primary ml-1" />}
        </div>
      </div>
    </header>
  );
}
