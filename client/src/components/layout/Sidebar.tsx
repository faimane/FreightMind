import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMobile } from "@/hooks/use-mobile";
import { 
  Home as HomeIcon,
  Package as PackageIcon,
  Warehouse as WarehouseIcon,
  PackageCheck as InventoryIcon,
  BarChart as AnalyticsIcon,
  Users as UsersIcon,
  Settings as SettingsIcon,
  Camera as CameraIcon,
  Search as SearchIcon,
  Smartphone as DeviceIcon,
  Truck as TruckIcon,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { isMobile } = useMobile();
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && (location === "/" || location === "/dashboard")) return true;
    if (path.startsWith("/shipments") && location.startsWith("/shipments")) return true;
    if (path === "/freight-matching" && location.startsWith("/freight-matching")) return true;
    if (path === "/vehicle-management" && location.startsWith("/vehicle-management")) return true;
    return location === path;
  };

  const handleLogout = async () => {
    await logoutMutation.mutate();
  };
  
  return (
    <div className="h-full flex flex-col bg-sidebar-background text-sidebar-foreground">
      {/* Logo and Application Name */}
      <div className="p-6 flex items-center gap-3">
        <div className="bg-white rounded-lg p-2 shadow-md">
          <PackageIcon className="h-8 w-8 text-sidebar-background" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">LogiTrack</h1>
          <p className="text-xs text-white/70">Logistics Management</p>
        </div>
      </div>
      
      {/* User Profile */}
      <div className="mx-4 my-6 p-4 bg-white/10 rounded-xl border border-white/20 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-sidebar-background shadow-md">
            <span className="text-xl font-bold">
              {user?.fullName?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-white">{user?.fullName || 'User'}</p>
            <div className="flex items-center mt-1">
              <ShieldCheck className="h-3 w-3 text-secondary mr-1" />
              <p className="text-xs text-white/70">
                {user?.role === "admin" ? "Administrator" :
                 user?.role === "warehouse_staff" ? "Warehouse Staff" :
                 user?.role === "driver" ? "Driver" : "Client"}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-6">
          <div>
            <p className="px-4 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              Main Menu
            </p>
            
            <div className="space-y-1">
              <Link href="/dashboard" 
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/dashboard") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/dashboard") ? "bg-white/20" : "bg-transparent"}`}>
                    <HomeIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Dashboard</span>
              </Link>
              
              <Link href="/shipments"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/shipments") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/shipments") ? "bg-white/20" : "bg-transparent"}`}>
                    <PackageIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Shipments</span>
              </Link>
              
              <Link href="/warehouse"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/warehouse") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/warehouse") ? "bg-white/20" : "bg-transparent"}`}>
                    <WarehouseIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Warehouse</span>
              </Link>
              
              <Link href="/inventory"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/inventory") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/inventory") ? "bg-white/20" : "bg-transparent"}`}>
                    <InventoryIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Inventory</span>
              </Link>
              
              <Link href="/analytics"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/analytics") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/analytics") ? "bg-white/20" : "bg-transparent"}`}>
                    <AnalyticsIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Analytics</span>
              </Link>
            </div>
          </div>

          <div>
            <p className="px-4 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              Tools
            </p>
            
            <div className="space-y-1">
              <Link href="/document-scanner"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/document-scanner") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/document-scanner") ? "bg-white/20" : "bg-transparent"}`}>
                    <CameraIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Document Scanner</span>
              </Link>
              
              <Link href="/shipping-recommendations"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/shipping-recommendations") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/shipping-recommendations") ? "bg-white/20" : "bg-transparent"}`}>
                    <SearchIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>AI Recommendations</span>
              </Link>
              
              <Link href="/freight-matching"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/freight-matching") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/freight-matching") ? "bg-white/20" : "bg-transparent"}`}>
                    <TruckIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Freight Matching</span>
              </Link>
            </div>
          </div>
          
          {user?.role === "admin" && (
            <div>
              <p className="px-4 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
                Management
              </p>
              
              <div className="space-y-1">
                <Link href="/users"
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                    isActive("/users") 
                      ? "bg-white/20 text-white font-medium" 
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}>
                    <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/users") ? "bg-white/20" : "bg-transparent"}`}>
                      <UsersIcon className="h-5 w-5 flex-shrink-0" />
                    </div>
                    <span>Users</span>
                </Link>

                <Link href="/vehicle-management"
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                    isActive("/vehicle-management") 
                      ? "bg-white/20 text-white font-medium" 
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}>
                    <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/vehicle-management") ? "bg-white/20" : "bg-transparent"}`}>
                      <TruckIcon className="h-5 w-5 flex-shrink-0" />
                    </div>
                    <span>Vehicle Management</span>
                </Link>
              </div>
            </div>
          )}
          
          <div>
            <p className="px-4 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              Settings
            </p>
            
            <div className="space-y-1">
              <Link href="/device-management"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/device-management") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/device-management") ? "bg-white/20" : "bg-transparent"}`}>
                    <DeviceIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Device Management</span>
              </Link>
              
              <Link href="/settings"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive("/settings") 
                    ? "bg-white/20 text-white font-medium" 
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
                  <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${isActive("/settings") ? "bg-white/20" : "bg-transparent"}`}>
                    <SettingsIcon className="h-5 w-5 flex-shrink-0" />
                  </div>
                  <span>Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Logout button */}
      <div className="p-4 mt-auto">
        <Button 
          variant="ghost" 
          className="w-full border border-white/20 text-white hover:bg-white/20 hover:text-white flex items-center gap-2 rounded-lg" 
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );
}
