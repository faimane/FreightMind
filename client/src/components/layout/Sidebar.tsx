import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMobile } from "@/hooks/use-mobile";
import { 
  LayoutDashboard as HomeIcon,
  Package as PackageIcon,
  Warehouse as WarehouseIcon,
  PackageCheck as InventoryIcon,
  BarChart3 as AnalyticsIcon,
  Users as UsersIcon,
  Settings as SettingsIcon,
  Camera as CameraIcon,
  Sparkles as SparklesIcon,
  Smartphone as DeviceIcon,
  Truck as TruckIcon,
  ShieldCheck,
  LogOut,
  Boxes,
  BadgeCheck,
  Activity,
  Clock,
  User
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { isMobile } = useMobile();
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && (location === "/" || location === "/dashboard")) return true;
    if (path === "/shipments" && location.startsWith("/shipments")) return true;
    if (path === "/freight-matching" && location.startsWith("/freight-matching")) return true;
    if (path === "/vehicle-management" && location.startsWith("/vehicle-management")) return true;
    return location === path;
  };

  const handleLogout = async () => {
    await logoutMutation.mutate();
  };
  
  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 text-foreground">
      {/* Logo and Application Name */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-2.5 shadow-md">
            <Boxes className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tight">
              LogiTrack
            </h1>
            <p className="text-xs text-muted-foreground">
              Logistics Management
            </p>
          </div>
        </div>
      </div>
      
      {/* User Profile */}
      <div className="mx-4 my-5">
        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/80 to-secondary/80 flex items-center justify-center text-white">
                <User className="h-5 w-5" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 bg-white dark:bg-gray-800 rounded-full p-0.5">
                <BadgeCheck className="h-3 w-3 text-primary" />
              </div>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">{user?.fullName || 'User'}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <Badge variant="outline" className="px-1.5 py-0 h-4 text-[10px] font-medium rounded-sm bg-primary/5 border-primary/20 text-primary">
                  {user?.role === "admin" ? "Admin" :
                  user?.role === "warehouse_staff" ? "Staff" :
                  user?.role === "driver" ? "Driver" : "Client"}
                </Badge>
                <Clock className="h-3 w-3 text-muted-foreground" />
                <p className="text-[10px] text-muted-foreground">Active</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-6">
          <div>
            <p className="px-4 text-xs font-medium text-muted-foreground mb-2">
              MAIN MENU
            </p>
            
            <div className="space-y-1.5">
              <Link href="/dashboard" 
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/dashboard") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <HomeIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Dashboard</span>
                  {isActive("/dashboard") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/shipments"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/shipments") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <PackageIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Shipments</span>
                  {isActive("/shipments") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/warehouse"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/warehouse") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <WarehouseIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Warehouse</span>
                  {isActive("/warehouse") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/inventory"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/inventory") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <InventoryIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Inventory</span>
                  {isActive("/inventory") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/analytics"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/analytics") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <AnalyticsIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Analytics</span>
                  {isActive("/analytics") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
            </div>
          </div>

          <div>
            <p className="px-4 text-xs font-medium text-muted-foreground mb-2">
              SMART TOOLS
            </p>
            
            <div className="space-y-1.5">
              <Link href="/document-scanner"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/document-scanner") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <CameraIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Document Scanner</span>
                  {isActive("/document-scanner") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/shipping-recommendations"
                className={`group flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/shipping-recommendations") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <SparklesIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">AI Recommendations</span>
                  <Badge className="ml-auto bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-1 py-0 text-[9px] rounded-sm h-4 font-medium">
                    AI
                  </Badge>
              </Link>
              
              <Link href="/freight-matching"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/freight-matching") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <TruckIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Freight Matching</span>
                  {isActive("/freight-matching") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
            </div>
          </div>
          
          {user?.role === "admin" && (
            <div>
              <p className="px-4 text-xs font-medium text-muted-foreground mb-2">
                ADMIN PANEL
              </p>
              
              <div className="space-y-1.5">
                <Link href="/users"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive("/users") 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <UsersIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">Users</span>
                    {isActive("/users") && (
                      <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                    )}
                </Link>

                <Link href="/vehicle-management"
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive("/vehicle-management") 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                  }`}>
                    <TruckIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">Vehicle Management</span>
                    {isActive("/vehicle-management") && (
                      <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                    )}
                </Link>
              </div>
            </div>
          )}
          
          <div>
            <p className="px-4 text-xs font-medium text-muted-foreground mb-2">
              ACCOUNT
            </p>
            
            <div className="space-y-1.5">
              <Link href="/device-management"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/device-management") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <DeviceIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Device Management</span>
                  {isActive("/device-management") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
              
              <Link href="/settings"
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive("/settings") 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-foreground hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-foreground"
                }`}>
                  <SettingsIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">Settings</span>
                  {isActive("/settings") && (
                    <div className="ml-auto w-1.5 h-5 rounded-full bg-primary" />
                  )}
              </Link>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Logout button */}
      <div className="p-4 mt-auto border-t border-gray-100 dark:border-gray-800">
        <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-green-500" />
            <span className="text-xs font-medium">Status: Online</span>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2 text-sm bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700" 
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 text-muted-foreground" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
