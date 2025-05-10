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
  Globe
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="border-b border-gray-100 dark:border-gray-800">
        <div className="flex h-16 items-center justify-between px-3 sm:px-4 md:px-6">
          <div className="md:hidden w-8"></div>
          
          <div className={`flex items-center ${isRtl ? 'space-x-reverse space-x-1 sm:space-x-reverse sm:space-x-2 md:space-x-reverse md:space-x-4' : 'space-x-1 sm:space-x-2 md:space-x-4'}`}>
            
            {/* Language selector dropdown - always visible with fixed positioning and higher z-index */}
            <div className="relative z-50">
              <DropdownMenu open={languageDropdownOpen} onOpenChange={setLanguageDropdownOpen}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-md flex items-center gap-1.5"
                    dir={isRtl ? 'rtl' : 'ltr'}
                    style={{ direction: isRtl ? 'rtl' : 'ltr' }}
                  >
                    <div className="flex items-center gap-1.5" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
                      <Globe className="h-4 w-4 text-primary" />
                      <span className="text-xs font-medium">{languageFlags[currentLanguage]} {languageLabels[currentLanguage]}</span>
                      <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
              
              <DropdownMenuContent align={isRtl ? "start" : "end"} sideOffset={5} className="w-40 rounded-xl p-2">
                <DropdownMenuLabel 
                  className={`text-xs text-muted-foreground mb-1 ${isRtl ? 'text-right' : 'text-left'}`} 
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
                      className={`rounded-lg cursor-pointer flex items-center gap-2 ${
                        currentLanguage === lang ? 'bg-primary/10 text-primary font-medium' : ''
                      } ${isRtlLang ? 'flex-row-reverse text-right' : 'text-left'}`}
                      onClick={() => setLanguage(lang)}
                      dir={isRtlLang ? 'rtl' : 'ltr'}
                      style={{ direction: isRtlLang ? 'rtl' : 'ltr' }}
                    >
                      <span className="text-base">{languageFlags[lang]}</span>
                      <span className="text-sm">{languageLabels[lang]}</span>
                      {currentLanguage === lang && (
                        <Check className={`h-3.5 w-3.5 ${isRtlLang ? 'mr-auto' : 'ml-auto'}`} />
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
                className="w-64 pl-10 pr-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus-visible:ring-1 focus-visible:ring-primary h-9 shadow-sm"
              />
              <SearchIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            
            {/* Theme toggle button */}
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            
            {/* Security badge - desktop only */}
            <div className="hidden lg:flex">
              <Badge variant="outline" className="gap-1 rounded-full bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                <ShieldCheck className="h-3 w-3" />
                <span className="text-xs">Secured</span>
              </Badge>
            </div>
            
            {/* Help button */}
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <BadgeHelp className="h-5 w-5 text-muted-foreground" />
            </Button>
            
            {/* Notifications button */}
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <BellIcon className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            </Button>
            
            {/* User dropdown menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white font-medium">
                      {user?.fullName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-green-500 ring-1 ring-white dark:border-gray-800">
                    <Check className="h-3 w-3 text-white" />
                  </span>
                </Button>
              </DropdownMenuTrigger>
              
              <DropdownMenuContent align="end" className="w-60 rounded-xl p-3">
                <div className="flex items-center gap-3 px-1 py-1.5">
                  <Avatar className="h-12 w-12 rounded-xl ring-2 ring-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white text-lg font-semibold rounded-xl">
                      {user?.fullName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="font-semibold flex items-center gap-1">
                      {user?.fullName || 'User'}
                      {user?.role === "admin" && (
                        <Crown className="h-3 w-3 text-amber-500 ml-0.5" />
                      )}
                    </div>
                    <div className="flex gap-1 items-center mt-0.5">
                      <Badge variant="secondary" className="px-1 py-0 h-4 text-[10px] rounded-sm">
                        {user?.role === "admin" ? "Admin" :
                         user?.role === "warehouse_staff" ? "Staff" :
                         user?.role === "driver" ? "Driver" : "Client"}
                      </Badge>
                      <span className="w-1 h-1 rounded-full bg-green-500"></span>
                      <span className="text-xs text-muted-foreground">Active</span>
                    </div>
                  </div>
                </div>
                
                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                  <Mail className="mr-2 h-4 w-4" />
                  <span>Messages</span>
                  <Badge className="ml-auto bg-primary text-[10px] rounded-full h-4 min-w-4 flex items-center justify-center">3</Badge>
                </DropdownMenuItem>
                
                <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                  <SettingsIcon className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                
                {/* Only show mobile-specific items on small screens */}
                {isMobile && (
                  <>
                    <DropdownMenuSeparator className="my-2" />
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                      <SearchIcon className="mr-2 h-4 w-4" />
                      <span>Search</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                      <ThemeToggle />
                      <span className="ml-2">Toggle Theme</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem className="rounded-lg cursor-pointer focus:bg-gray-100 dark:focus:bg-gray-800 py-2">
                      <HelpIcon className="mr-2 h-4 w-4" />
                      <span>Help Center</span>
                    </DropdownMenuItem>
                  </>
                )}
                
                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="rounded-lg cursor-pointer hover:bg-red-50 focus:bg-red-50 dark:hover:bg-red-950/30 dark:focus:bg-red-950/30 hover:text-red-600 focus:text-red-600 dark:hover:text-red-400 dark:focus:text-red-400 py-2"
                >
                  <LogOutIcon className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      
      {/* Breadcrumb and current page title */}
      <div className="hidden md:flex items-center justify-between px-6 py-2 text-sm text-muted-foreground"
           dir={isRtl ? 'rtl' : 'ltr'}>
        <div className={`flex items-center ${isRtl ? 'flex-row-reverse' : ''} gap-1`}>
          <Link href="/dashboard" className="hover:text-foreground">{t('common.home')}</Link>
          <span>/</span>
          <span className="font-medium text-foreground">{pageTitle}</span>
        </div>
        
        <div className={isRtl ? 'text-right' : 'text-left'}>
          <div className="text-xs text-muted-foreground">
            {isRtl 
              ? `${t('common.minutesAgo')} 2 :${t('common.lastActivity')}`
              : `${t('common.lastActivity')}: 2 ${t('common.minutesAgo')}`
            }
          </div>
        </div>
      </div>
    </header>
  );
}
