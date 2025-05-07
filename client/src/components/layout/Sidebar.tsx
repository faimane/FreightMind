import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useMobile } from "@/hooks/use-mobile";
import { 
  Menu as MenuIcon,
  Home as HomeIcon,
  Package as PackageIcon,
  Warehouse as WarehouseIcon,
  PackageCheck as InventoryIcon,
  BarChart as AnalyticsIcon,
  Users as UsersIcon,
  Settings as SettingsIcon,
  Camera as CameraIcon,
  MapPin as MapPinIcon,
  Search as SearchIcon,
  Box as BoxIcon,
  Smartphone as DeviceIcon,
  Map as MapIcon,
} from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const isMobile = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebarElement = document.getElementById("sidebar");
      const toggleButton = document.getElementById("sidebarToggle");
      
      if (sidebarElement && toggleButton) {
        const isClickInsideSidebar = sidebarElement.contains(event.target as Node);
        const isClickInsideToggle = toggleButton.contains(event.target as Node);
        
        if (isMobile && sidebarOpen && !isClickInsideSidebar && !isClickInsideToggle) {
          setSidebarOpen(false);
        }
      }
    };
    
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMobile, sidebarOpen]);
  
  const isActive = (path: string) => {
    if (path === "/dashboard" && location === "/") return true;
    return location === path;
  };
  
  return (
    <>
      {/* Mobile sidebar toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          id="sidebarToggle"
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          className="bg-white shadow-md text-gray-700"
        >
          <MenuIcon className="h-5 w-5" />
        </Button>
      </div>
      
      {/* Sidebar */}
      <div
        id="sidebar"
        className={`w-64 bg-white shadow-lg fixed inset-y-0 left-0 z-40 md:relative md:translate-x-0 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-6">
          <div className="flex items-center space-x-3">
            <span className="text-primary text-3xl">
              <PackageIcon className="h-8 w-8" />
            </span>
            <h1 className="text-2xl font-semibold text-gray-800">LogiTrack</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">Logistics Management System</p>
        </div>
        
        <div className="mt-2">
          {/* User profile section */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center">
                <span className="font-semibold">
                  {user?.fullName?.charAt(0) || 'U'}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-800">{user?.fullName || 'User'}</p>
                <p className="text-xs text-gray-500">
                  {user?.role === "admin" ? "Administrator" :
                   user?.role === "warehouse_staff" ? "Warehouse Staff" :
                   user?.role === "driver" ? "Driver" : "Client"}
                </p>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          <div className="mt-4 px-3">
            <p className="px-3 text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Main Menu</p>
            
            <Link href="/dashboard" 
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/dashboard") ? "active" : "text-gray-700"
              }`}>
                <HomeIcon className="h-5 w-5" />
                <span>Dashboard</span>
            </Link>
            
            <Link href="/shipments"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/shipments") ? "active" : "text-gray-700"
              }`}>
                <PackageIcon className="h-5 w-5" />
                <span>Shipments</span>
            </Link>
            
            <Link href="/warehouse"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/warehouse") ? "active" : "text-gray-700"
              }`}>
                <WarehouseIcon className="h-5 w-5" />
                <span>Warehouse</span>
            </Link>
            
            <Link href="/inventory"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/inventory") ? "active" : "text-gray-700"
              }`}>
                <InventoryIcon className="h-5 w-5" />
                <span>Inventory</span>
            </Link>
            
            <Link href="/analytics"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/analytics") ? "active" : "text-gray-700"
              }`}>
                <AnalyticsIcon className="h-5 w-5" />
                <span>Analytics</span>
            </Link>
            
            <Link href="/document-scanner"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/document-scanner") ? "active" : "text-gray-700"
              }`}>
                <CameraIcon className="h-5 w-5" />
                <span>Document Scanner</span>
            </Link>
            
            <Link href="/shipping-recommendations"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/shipping-recommendations") ? "active" : "text-gray-700"
              }`}>
                <SearchIcon className="h-5 w-5" />
                <span>AI Recommendations</span>
            </Link>
            
            <Link href="/ar-preview"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/ar-preview") ? "active" : "text-gray-700"
              }`}>
                <BoxIcon className="h-5 w-5" />
                <span>AR Package Preview</span>
            </Link>
            
            <Link href="/maps-example"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/maps-example") ? "active" : "text-gray-700"
              }`}>
                <MapIcon className="h-5 w-5" />
                <span>Maps Example</span>
            </Link>
            
            {user?.role === "admin" && (
              <>
                <p className="px-3 text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 mt-6">Management</p>
                
                <Link href="/users"
                  className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                    isActive("/users") ? "active" : "text-gray-700"
                  }`}>
                    <UsersIcon className="h-5 w-5" />
                    <span>Users</span>
                </Link>
              </>
            )}
            
            <Link href="/device-management"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/device-management") ? "active" : "text-gray-700"
              }`}>
                <DeviceIcon className="h-5 w-5" />
                <span>Device Management</span>
            </Link>
            
            <Link href="/settings"
              className={`sidebar-item flex items-center space-x-3 px-3 py-3 rounded-md hover:bg-gray-50 transition-colors ${
                isActive("/settings") ? "active" : "text-gray-700"
              }`}>
                <SettingsIcon className="h-5 w-5" />
                <span>Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
