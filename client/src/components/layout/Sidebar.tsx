import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/lib/language-context";
import { 
  LayoutDashboard as HomeIcon,
  Package as PackageIcon,
  Warehouse as WarehouseIcon,
  PackageCheck as InventoryIcon,
  BarChart3 as AnalyticsIcon,
  Users as UsersIcon,
  Settings as SettingsIcon,
  Camera as CameraIcon,
  Smartphone as DeviceIcon,
  Truck as TruckIcon,
  Shield,
  LogOut,
  Boxes,
  BadgeCheck,
  Activity,
  MapPin,
  Map,
  Clock,
  User,
  ShieldCheck,
  Sparkle,
  Share2,
  Download,
  Globe,
  Languages,
  BookOpen,
  PlusCircle,
  MessageSquare,
  CreditCard,
  Brain,
  FileText
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { isMobile } = useMobile();
  const { t } = useLanguage();
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && (location === "/" || location === "/dashboard")) return true;
    if (path === "/shipments" && location.startsWith("/shipments")) return true;
    if (path === "/shipment-booking" && location.startsWith("/shipment-booking")) return true;
    if (path === "/my-bookings" && location.startsWith("/my-bookings")) return true;
    if (path === "/shipment-bookings-feed" && location.startsWith("/shipment-bookings-feed")) return true;
    if (path === "/shipment-matching" && location.startsWith("/shipment-matching")) return true;

    if (path === "/vehicle-management" && location.startsWith("/vehicle-management")) return true;
    // Vehicle export page has been removed
    if (path === "/integrations" && location.startsWith("/integrations")) return true;
    if (path === "/social-sharing" && location.startsWith("/social-sharing")) return true;
    if (path === "/internationalization" && location.startsWith("/internationalization")) return true;
    if (path === "/subscription/plans" && location.startsWith("/subscription")) return true;
    if (path === "/demo/users" && location === "/demo/users") return true;
    if (path === "/demo/vehicle-management" && location === "/demo/vehicle-management") return true;
    return location === path;
  };

  const handleLogout = async () => {
    await logoutMutation.mutate();
  };
  
  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 text-foreground overflow-hidden">
      {/* Logo and Application Name with enhanced trustworthy style and mobile optimization */}
      <div className="p-4 sm:p-5 md:p-6 border-b border-gray-100 dark:border-gray-800 relative overflow-hidden bg-gradient-to-r from-white to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/80">
        <div className="absolute -right-10 top-0 w-20 h-20 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        <div className="relative">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-xl blur-sm opacity-70"></div>
              <div className="relative bg-gradient-to-r from-primary to-secondary rounded-xl p-2 sm:p-2.5 shadow-lg">
                <Boxes className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
            </div>
            <div className="overflow-hidden">
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tight truncate">
                FreightMind
              </h1>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-[150px]">
                  {t('app.tagline')}
                </p>
                <Badge variant="outline" className="h-4 px-1 py-0 text-[9px] rounded-full bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400">
                  <ShieldCheck className="h-2 w-2 mr-0.5" />
                  <span>{t('common.verified')}</span>
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Enhanced User Profile with improved mobile responsiveness */}
      <div className="mx-3 sm:mx-4 my-4 sm:my-5">
        <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-r from-white to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/80 border border-gray-100 dark:border-gray-800 shadow-md backdrop-blur-sm relative overflow-hidden">
          <div className="absolute -left-12 -bottom-8 w-24 h-24 bg-gradient-to-tr from-primary/5 to-secondary/5 rounded-full blur-3xl"></div>
          
          <div className="flex items-center gap-2 sm:gap-3 relative">
            <div className="relative flex-shrink-0">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full blur-sm"></div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white relative shadow-md">
                <User className="h-5 w-5" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 bg-white dark:bg-gray-800 rounded-full p-0.5 shadow-sm border border-gray-100 dark:border-gray-700">
                <BadgeCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{user?.fullName || 'User'}</p>
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 mt-0.5">
                <Badge variant="outline" className="px-1.5 py-0 h-4 text-[10px] font-medium rounded-full bg-primary/10 border-primary/20 text-primary shadow-sm">
                  {user?.role === "admin" ? "Admin" :
                  user?.role === "warehouse_staff" ? "Staff" :
                  user?.role === "driver" ? "Driver" : "Client"}
                </Badge>
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <p className="text-[10px] text-muted-foreground">{t('user.active_now')}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* User status section has been removed */}
        </div>
      </div>
      
      {/* Enhanced Navigation with improved scrolling and mobile responsiveness */}
      <ScrollArea className="flex-1 px-2 sm:px-3 py-2 overflow-x-hidden">
        <div className="space-y-4 sm:space-y-6 pr-2">
          <div>
            <p className="px-3 sm:px-4 text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 flex items-center">
              <HomeIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 sm:mr-1.5 text-primary" />
              {t('navigation.main_menu')}
            </p>
            
            <div className="space-y-1 sm:space-y-1.5">
              <Link href="/dashboard" 
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/dashboard") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/dashboard") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <HomeIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.dashboard')}</span>
                  {isActive("/dashboard") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/shipments"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/shipments") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/shipments") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <PackageIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.shipments')}</span>
                  {isActive("/shipments") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/shipment-booking"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/shipment-booking") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/shipment-booking") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <PlusCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.shipment_booking')}</span>
                  {isActive("/shipment-booking") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/my-bookings"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/my-bookings") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/my-bookings") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <BookOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.my_bookings')}</span>
                  {isActive("/my-bookings") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>

              <Link href="/multimodal-optimization"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/multimodal-optimization") 
                    ? "bg-gradient-to-r from-blue-500/15 to-purple-500/5 text-blue-600 font-medium shadow-sm border border-blue-500/10" 
                    : "text-foreground hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/multimodal-optimization") ? "bg-gradient-to-br from-blue-500/20 to-purple-600/20" : "bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30"}`}>
                    <svg className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2L2 7L12 12L22 7L12 2Z" />
                      <path d="M2 17L12 22L22 17" />
                      <path d="M2 12L12 17L22 12" />
                    </svg>
                  </div>
                  <span className="text-xs sm:text-sm">AI Optimizer</span>
                  {isActive("/multimodal-optimization") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-blue-500 to-purple-600" />
                  )}
              </Link>

              <Link href="/messaging"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/messaging") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/messaging") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <MessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('messaging.title')}</span>
                  {isActive("/messaging") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              {(user?.role === 'admin' || user?.role === 'warehouse_staff') && (
                <Link href="/shipment-bookings-feed"
                  className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                    isActive("/shipment-bookings-feed") 
                      ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <div className={`p-1 rounded-lg ${isActive("/shipment-bookings-feed") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                      <Activity className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm">{t("booking.shipment_bookings_feed", "Shipment Bookings Feed")}</span>
                    {isActive("/shipment-bookings-feed") && (
                      <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                    )}
                </Link>
              )}

              {(user?.role === 'admin' || user?.role === 'warehouse_staff') && (
                <Link href="/shipment-matching"
                  className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                    isActive("/shipment-matching") 
                      ? "bg-gradient-to-r from-emerald-500/15 to-teal-500/5 text-emerald-600 font-medium shadow-sm border border-emerald-500/10" 
                      : "text-foreground hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 dark:hover:from-emerald-900/20 dark:hover:to-teal-900/20"
                  }`}>
                    <div className={`p-1 rounded-lg ${isActive("/shipment-matching") ? "bg-gradient-to-br from-emerald-500/20 to-teal-600/20" : "bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30"}`}>
                      <Brain className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm">Smart Matching</span>
                    {isActive("/shipment-matching") && (
                      <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-emerald-500 to-teal-600" />
                    )}
                </Link>
              )}
              
              <Link href="/warehouse"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/warehouse") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/warehouse") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <WarehouseIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.warehouse')}</span>
                  {isActive("/warehouse") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/inventory"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/inventory") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/inventory") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <InventoryIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.inventory')}</span>
                  {isActive("/inventory") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/customers"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/customers") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/customers") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <UsersIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.customers')}</span>
                  {isActive("/customers") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/routes"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/routes") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/routes") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.routes')}</span>
                  {isActive("/routes") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/analytics"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/analytics") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/analytics") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <AnalyticsIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.analytics')}</span>
                  {isActive("/analytics") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/ai-recommendations"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/ai-recommendations") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/ai-recommendations") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <Brain className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('recommendations.title')}</span>
                  {isActive("/ai-recommendations") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>

              <Link href="/document-generator"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/document-generator") 
                    ? "bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 text-emerald-600 font-medium shadow-sm border border-emerald-500/10" 
                    : "text-foreground hover:bg-gradient-to-r hover:from-emerald-50 hover:to-emerald-50 dark:hover:from-emerald-900/20 dark:hover:to-emerald-900/20"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/document-generator") ? "bg-gradient-to-br from-emerald-500/20 to-emerald-600/20" : "bg-gradient-to-br from-emerald-100 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-900/30"}`}>
                    <FileText className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">Document Generator</span>
                  {isActive("/document-generator") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-600" />
                  )}
              </Link>
            </div>
          </div>

          <div>
            <p className="px-3 sm:px-4 text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 flex items-center">
              <Sparkle className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 sm:mr-1.5 text-amber-500" />
              {t('navigation.logistics_tools')}
            </p>
            
            <div className="space-y-1 sm:space-y-1.5">

              
              <Link href="/shipping-recommendations"
                className={`group flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/shipping-recommendations") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/shipping-recommendations") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <Sparkle className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.shipping_recommendations')}</span>
                  <Badge className="ml-auto bg-gradient-to-r from-blue-500 to-blue-600 text-white px-1 sm:px-1.5 py-0 text-[8px] sm:text-[9px] rounded-full h-3.5 sm:h-4 font-medium shadow-sm">
                    AI
                  </Badge>
              </Link>
              

            </div>
          </div>
          
          <div>
            <p className="px-3 sm:px-4 text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 flex items-center">
              <ShieldCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 sm:mr-1.5 text-green-500" />
              {t('navigation.business_tools')}
            </p>
            
            <div className="space-y-1 sm:space-y-1.5">
              <Link href="/subscription/plans"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/subscription/plans") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/subscription/plans") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <CreditCard className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('subscription.plans', 'Subscription Plans')}</span>
                  <Badge variant="outline" className="ml-auto text-[8px] sm:text-xs py-0 h-3.5 sm:h-4 bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30">
                    New
                  </Badge>
                  {isActive("/subscription/plans") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/demo/users"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/demo/users") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/demo/users") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <UsersIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.users')}</span>
                  <Badge variant="outline" className="ml-auto text-[8px] sm:text-xs py-0 h-3.5 sm:h-4 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                    New
                  </Badge>
                  {isActive("/demo/users") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>


            </div>
          </div>
          
          {user?.role === "admin" && (
            <div>
              <p className="px-3 sm:px-4 text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 flex items-center">
                <ShieldCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 sm:mr-1.5 text-green-500" />
                {t('auth.admin_panel')}
              </p>
              
              <div className="space-y-1 sm:space-y-1.5">
                <Link href="/vehicle-management"
                  className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                    isActive("/vehicle-management") 
                      ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <div className={`p-1 rounded-lg ${isActive("/vehicle-management") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                      <TruckIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm">{t('navigation.vehicle_management')}</span>
                    {isActive("/vehicle-management") && (
                      <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                    )}
                </Link>

                {/* Vehicle export page has been removed */}


                
                <Link href="/integrations"
                  className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                    isActive("/integrations") 
                      ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <div className={`p-1 rounded-lg ${isActive("/integrations") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                      <Activity className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm">{t('navigation.integrations')}</span>
                    <Badge variant="outline" className="ml-auto text-[8px] sm:text-xs py-0 h-3.5 sm:h-4 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                      New
                    </Badge>
                    {isActive("/integrations") && (
                      <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                    )}
                </Link>
                
                <Link href="/social-sharing"
                  className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                    isActive("/social-sharing") 
                      ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <div className={`p-1 rounded-lg ${isActive("/social-sharing") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                      <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm">{t('navigation.social_sharing')}</span>
                    <Badge variant="outline" className="ml-auto text-[8px] sm:text-xs py-0 h-3.5 sm:h-4 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                      New
                    </Badge>
                    {isActive("/social-sharing") && (
                      <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                    )}
                </Link>
              </div>
            </div>
          )}
          
          <div>
            <p className="px-3 sm:px-4 text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 flex items-center">
              <User className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1 sm:mr-1.5 text-blue-500" />
              {t('navigation.account', 'Account')}
            </p>
            
            <div className="space-y-1.5">
              <Link href="/device-management"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/device-management") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/device-management") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <DeviceIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.device_management')}</span>
                  {isActive("/device-management") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              
              <Link href="/settings"
                className={`flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-all ${
                  isActive("/settings") 
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-medium shadow-sm border border-primary/10" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <div className={`p-1 rounded-lg ${isActive("/settings") ? "bg-primary/10" : "bg-gray-100 dark:bg-gray-800"}`}>
                    <SettingsIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                  </div>
                  <span className="text-xs sm:text-sm">{t('navigation.settings')}</span>
                  {isActive("/settings") && (
                    <div className="ml-auto w-1 sm:w-1.5 h-4 sm:h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  )}
              </Link>
              

            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Enhanced Logout button with trustworthy elements */}
      <div className="p-4 mt-auto border-t border-gray-100 dark:border-gray-800">
        <div className="p-4 rounded-xl bg-gradient-to-r from-white to-gray-50/90 dark:from-gray-900/90 dark:to-gray-800/80 border border-gray-200 dark:border-gray-800 shadow-md backdrop-blur-sm relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-24 h-24 bg-gradient-to-tl from-primary/5 to-secondary/5 rounded-full blur-3xl"></div>
          
          <div className="flex items-center justify-between mb-3 relative">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="absolute -inset-0.5 bg-green-500/30 rounded-full blur-sm"></div>
                <div className="relative p-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                  <Activity className="h-3 w-3 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium">{t('security.status')}</span>
                <p className="text-[10px] text-muted-foreground">{t('security.fully_protected')}</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400 text-[10px] rounded-full py-0 px-2">
              {t('security.active')}
            </Badge>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2 text-sm bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm" 
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 text-red-500" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
