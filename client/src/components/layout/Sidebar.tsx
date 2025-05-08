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
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { isMobile } = useMobile();
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && (location === "/" || location === "/dashboard")) return true;
    if (path.startsWith("/shipments") && location.startsWith("/shipments")) return true;
    if (path === "/freight-matching" && location.startsWith("/freight-matching")) return true;
    if (path === "/vehicle-management" && location.startsWith("/vehicle-management")) return true;
    return location === path;
  };
  
  return (
    <div className="h-full flex flex-col bg-sidebar-background border-r border-sidebar-border">
      {/* Logo and Application Name */}
      <div className="p-4 flex items-center gap-2 border-b border-sidebar-border">
        <PackageIcon className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-xl font-semibold text-sidebar-foreground">LogiTrack</h1>
          <p className="text-xs text-muted-foreground">Logistics Management</p>
        </div>
      </div>
      
      {/* User Profile */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
            <span className="font-semibold">
              {user?.fullName?.charAt(0) || 'U'}
            </span>
          </div>
          <div>
            <p className="font-medium text-sidebar-foreground">{user?.fullName || 'User'}</p>
            <p className="text-xs text-muted-foreground">
              {user?.role === "admin" ? "Administrator" :
               user?.role === "warehouse_staff" ? "Warehouse Staff" :
               user?.role === "driver" ? "Driver" : "Client"}
            </p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          <div className="pb-1">
            <p className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Main Menu
            </p>
            
            <Link href="/dashboard" 
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/dashboard") ? "active" : "text-sidebar-foreground"
              }`}>
                <HomeIcon className="h-4 w-4 flex-shrink-0" />
                <span>Dashboard</span>
            </Link>
            
            <Link href="/shipments"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/shipments") ? "active" : "text-sidebar-foreground"
              }`}>
                <PackageIcon className="h-4 w-4 flex-shrink-0" />
                <span>Shipments</span>
            </Link>
            
            <Link href="/warehouse"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/warehouse") ? "active" : "text-sidebar-foreground"
              }`}>
                <WarehouseIcon className="h-4 w-4 flex-shrink-0" />
                <span>Warehouse</span>
            </Link>
            
            <Link href="/inventory"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/inventory") ? "active" : "text-sidebar-foreground"
              }`}>
                <InventoryIcon className="h-4 w-4 flex-shrink-0" />
                <span>Inventory</span>
            </Link>
            
            <Link href="/analytics"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/analytics") ? "active" : "text-sidebar-foreground"
              }`}>
                <AnalyticsIcon className="h-4 w-4 flex-shrink-0" />
                <span>Analytics</span>
            </Link>
          </div>

          <div className="mt-4 pb-1">
            <p className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Tools
            </p>
            
            <Link href="/document-scanner"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/document-scanner") ? "active" : "text-sidebar-foreground"
              }`}>
                <CameraIcon className="h-4 w-4 flex-shrink-0" />
                <span>Document Scanner</span>
            </Link>
            
            <Link href="/shipping-recommendations"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/shipping-recommendations") ? "active" : "text-sidebar-foreground"
              }`}>
                <SearchIcon className="h-4 w-4 flex-shrink-0" />
                <span>AI Recommendations</span>
            </Link>
            
            <Link href="/freight-matching"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/freight-matching") ? "active" : "text-sidebar-foreground"
              }`}>
                <TruckIcon className="h-4 w-4 flex-shrink-0" />
                <span>Freight Matching</span>
            </Link>
          </div>
          
          {user?.role === "admin" && (
            <div className="mt-4 pb-1">
              <p className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                Management
              </p>
              
              <Link href="/users"
                className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                  isActive("/users") ? "active" : "text-sidebar-foreground"
                }`}>
                  <UsersIcon className="h-4 w-4 flex-shrink-0" />
                  <span>Users</span>
              </Link>

              <Link href="/vehicle-management"
                className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                  isActive("/vehicle-management") ? "active" : "text-sidebar-foreground"
                }`}>
                  <TruckIcon className="h-4 w-4 flex-shrink-0" />
                  <span>Vehicle Management</span>
              </Link>
            </div>
          )}
          
          <div className="mt-4 pb-1">
            <p className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Settings
            </p>
            
            <Link href="/device-management"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/device-management") ? "active" : "text-sidebar-foreground"
              }`}>
                <DeviceIcon className="h-4 w-4 flex-shrink-0" />
                <span>Device Management</span>
            </Link>
            
            <Link href="/settings"
              className={`sidebar-item flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/10 transition-colors ${
                isActive("/settings") ? "active" : "text-sidebar-foreground"
              }`}>
                <SettingsIcon className="h-4 w-4 flex-shrink-0" />
                <span>Settings</span>
            </Link>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
