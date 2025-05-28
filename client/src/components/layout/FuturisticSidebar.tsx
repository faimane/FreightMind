import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/lib/language-context";
import { 
  LayoutDashboard,
  Package,
  Warehouse,
  PackageCheck,
  BarChart3,
  Users,
  Settings,
  Truck,
  LogOut,
  Activity,
  MapPin,
  User,
  Sparkle,
  MessageSquare,
  Brain,
  FileText,
  PlusCircle,
  BookOpen,
  CreditCard,
  Menu,
  X
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function FuturisticSidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { isMobile } = useMobile();
  const { t } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && (location === "/" || location === "/dashboard")) return true;
    if (path === "/shipments" && location.startsWith("/shipments")) return true;
    if (path === "/shipment-booking" && location.startsWith("/shipment-booking")) return true;
    if (path === "/my-bookings" && location.startsWith("/my-bookings")) return true;
    if (path === "/shipment-bookings-feed" && location.startsWith("/shipment-bookings-feed")) return true;
    if (path === "/shipment-matching" && location.startsWith("/shipment-matching")) return true;
    if (path === "/multimodal-optimization" && location.startsWith("/multimodal-optimization")) return true;
    if (path === "/vehicle-management" && location.startsWith("/vehicle-management")) return true;
    return location === path;
  };

  const handleLogout = async () => {
    await logoutMutation.mutate();
  };

  const menuItems = [
    {
      title: t('navigation.dashboard'),
      icon: LayoutDashboard,
      href: "/dashboard",
      gradient: "from-blue-500 to-blue-600",
      hoverGradient: "hover:from-blue-400 hover:to-blue-500"
    },
    {
      title: t('navigation.shipments'),
      icon: Package,
      href: "/shipments",
      gradient: "from-emerald-500 to-emerald-600",
      hoverGradient: "hover:from-emerald-400 hover:to-emerald-500"
    },
    {
      title: t('navigation.shipment_booking'),
      icon: PlusCircle,
      href: "/shipment-booking",
      gradient: "from-purple-500 to-purple-600",
      hoverGradient: "hover:from-purple-400 hover:to-purple-500"
    },
    {
      title: t('navigation.my_bookings'),
      icon: BookOpen,
      href: "/my-bookings",
      gradient: "from-orange-500 to-orange-600",
      hoverGradient: "hover:from-orange-400 hover:to-orange-500"
    },
    {
      title: "AI Optimizer",
      icon: Sparkle,
      href: "/multimodal-optimization",
      gradient: "from-cyan-500 to-cyan-600",
      hoverGradient: "hover:from-cyan-400 hover:to-cyan-500",
      badge: "AI"
    },
    {
      title: t('messaging.title'),
      icon: MessageSquare,
      href: "/messaging",
      gradient: "from-pink-500 to-pink-600",
      hoverGradient: "hover:from-pink-400 hover:to-pink-500"
    }
  ];

  const adminItems = [
    {
      title: t("booking.shipment_bookings_feed", "Shipment Feed"),
      icon: Activity,
      href: "/shipment-bookings-feed",
      gradient: "from-indigo-500 to-indigo-600",
      hoverGradient: "hover:from-indigo-400 hover:to-indigo-500"
    },
    {
      title: "Smart Matching",
      icon: Brain,
      href: "/shipment-matching",
      gradient: "from-teal-500 to-teal-600",
      hoverGradient: "hover:from-teal-400 hover:to-teal-500",
      badge: "NEW"
    }
  ];

  const managementItems = [
    {
      title: t('navigation.warehouse'),
      icon: Warehouse,
      href: "/warehouse",
      gradient: "from-yellow-500 to-yellow-600",
      hoverGradient: "hover:from-yellow-400 hover:to-yellow-500"
    },
    {
      title: t('navigation.inventory'),
      icon: PackageCheck,
      href: "/inventory",
      gradient: "from-red-500 to-red-600",
      hoverGradient: "hover:from-red-400 hover:to-red-500"
    },
    {
      title: t('navigation.customers'),
      icon: Users,
      href: "/customers",
      gradient: "from-violet-500 to-violet-600",
      hoverGradient: "hover:from-violet-400 hover:to-violet-500"
    },
    {
      title: t('navigation.analytics'),
      icon: BarChart3,
      href: "/analytics",
      gradient: "from-slate-500 to-slate-600",
      hoverGradient: "hover:from-slate-400 hover:to-slate-500"
    }
  ];

  const MenuItemComponent = ({ item, showBadge = false }: { item: any, showBadge?: boolean }) => (
    <Link 
      href={item.href}
      className={`group relative flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 ${
        isActive(item.href) 
          ? `bg-gradient-to-r ${item.gradient} shadow-xl shadow-blue-500/25` 
          : `hover:bg-white/5 ${item.hoverGradient}`
      }`}
    >
      <div className={`p-2 rounded-xl bg-gradient-to-br ${item.gradient} ${
        isActive(item.href) ? 'bg-white/20' : 'bg-white/10 group-hover:bg-white/20'
      } transition-all duration-200`}>
        <item.icon className="h-5 w-5 text-white" />
      </div>
      
      {!isCollapsed && (
        <>
          <span className={`font-medium transition-colors ${
            isActive(item.href) ? 'text-white' : 'text-gray-300 group-hover:text-white'
          }`}>
            {item.title}
          </span>
          
          {showBadge && item.badge && (
            <Badge className="ml-auto bg-gradient-to-r from-electric-500 to-blue-500 text-white text-xs px-2 py-1 animate-pulse">
              {item.badge}
            </Badge>
          )}
          
          {isActive(item.href) && (
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-full shadow-lg" />
          )}
        </>
      )}
    </Link>
  );

  return (
    <aside className={`${isCollapsed ? 'w-20' : isMobile ? 'w-16' : 'w-80'} relative flex flex-col h-full transition-all duration-300 ease-in-out`}>
      
      {/* Animated background with glass effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-900/95 via-slate-900/98 to-navy-800/95 backdrop-blur-xl"></div>
      <div className="absolute inset-0 animate-pulse" style={{
        backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%2300BFFF\" fill-opacity=\"0.05\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"1\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')"
      }}></div>
      <div className="absolute inset-0 border-r border-white/10"></div>
      
      {/* Header */}
      <div className="relative p-6 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-electric-400 to-blue-500 rounded-2xl blur opacity-75 animate-pulse"></div>
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-electric-500 to-blue-600 flex items-center justify-center shadow-2xl">
                <Truck className="h-6 w-6 text-white" />
              </div>
            </div>
            
            {!isCollapsed && (
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-electric-400 via-blue-300 to-electric-400 bg-clip-text text-transparent">
                  FreightMind
                </h1>
                <p className="text-xs text-gray-400 font-medium tracking-wide">SMART LOGISTICS</p>
              </div>
            )}
          </div>
          
          {!isMobile && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-gray-400 hover:text-white hover:bg-white/10 rounded-xl"
            >
              {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>

      {/* User Profile */}
      {!isCollapsed && (
        <div className="relative p-6">
          <div className="card-premium p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-electric-500 to-blue-600 flex items-center justify-center shadow-xl">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-navy-900 animate-pulse"></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{user?.fullName || 'User'}</p>
                <div className="flex items-center gap-2">
                  <Badge className="bg-gradient-to-r from-electric-500/20 to-blue-500/20 text-electric-400 border border-electric-500/30 text-xs">
                    {user?.role === "admin" ? "Admin" : user?.role === "warehouse_staff" ? "Staff" : user?.role === "driver" ? "Driver" : "Client"}
                  </Badge>
                  <span className="text-xs text-green-400">● Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-8 py-4">
          
          {/* Main Menu */}
          <div>
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">
                Main Menu
              </h3>
            )}
            <div className="space-y-2">
              {menuItems.map((item) => (
                <MenuItemComponent key={item.href} item={item} showBadge />
              ))}
            </div>
          </div>

          {/* Admin Section */}
          {(user?.role === 'admin' || user?.role === 'warehouse_staff') && (
            <div>
              {!isCollapsed && (
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">
                  Operations
                </h3>
              )}
              <div className="space-y-2">
                {adminItems.map((item) => (
                  <MenuItemComponent key={item.href} item={item} showBadge />
                ))}
              </div>
            </div>
          )}

          {/* Management */}
          <div>
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">
                Management
              </h3>
            )}
            <div className="space-y-2">
              {managementItems.map((item) => (
                <MenuItemComponent key={item.href} item={item} />
              ))}
            </div>
          </div>

          {/* Settings & Tools */}
          <div>
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">
                Tools
              </h3>
            )}
            <div className="space-y-2">
              <MenuItemComponent 
                item={{
                  title: "Document Generator",
                  icon: FileText,
                  href: "/document-generator",
                  gradient: "from-emerald-500 to-emerald-600",
                  hoverGradient: "hover:from-emerald-400 hover:to-emerald-500"
                }}
              />
              <MenuItemComponent 
                item={{
                  title: "Subscription",
                  icon: CreditCard,
                  href: "/subscription/plans",
                  gradient: "from-purple-500 to-purple-600",
                  hoverGradient: "hover:from-purple-400 hover:to-purple-500"
                }}
              />
              <MenuItemComponent 
                item={{
                  title: t('navigation.settings'),
                  icon: Settings,
                  href: "/settings",
                  gradient: "from-gray-500 to-gray-600",
                  hoverGradient: "hover:from-gray-400 hover:to-gray-500"
                }}
              />
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Logout */}
      <div className="relative p-4 border-t border-white/10">
        <Button
          onClick={handleLogout}
          className="w-full bg-gradient-to-r from-red-600/20 to-red-700/20 hover:from-red-500/30 hover:to-red-600/30 text-red-400 border border-red-500/30 rounded-2xl transition-all duration-200"
          disabled={logoutMutation.isPending}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {!isCollapsed && "Sign Out"}
        </Button>
      </div>
    </aside>
  );
}