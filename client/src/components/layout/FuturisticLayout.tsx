import { ReactNode, useState } from "react";
import FuturisticSidebar from "./FuturisticSidebar";
import { useMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

interface FuturisticLayoutProps {
  children: ReactNode;
}

export default function FuturisticLayout({ children }: FuturisticLayoutProps) {
  const { isMobile } = useMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 flex relative">
      
      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Futuristic Sidebar */}
      <div className={`${
        isMobile 
          ? `fixed left-0 top-0 h-full z-50 transform transition-transform duration-300 ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`
          : 'relative'
      }`}>
        <FuturisticSidebar />
      </div>
      
      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-50" style={{
          backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%2300BFFF\" fill-opacity=\"0.03\"%3E%3Cpath d=\"M20 20c0-11.046-8.954-20-20-20v40c11.046 0 20-8.954 20-20z\"/%3E%3C/g%3E%3C/svg%3E')"
        }}></div>
        
        {/* Glass header bar with mobile menu button */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-900/80 border-b border-white/10 px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button */}
              {isMobile && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="text-gray-400 hover:text-white hover:bg-white/10 rounded-xl p-2"
                >
                  {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              )}
              
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-400 font-medium hidden sm:block">System Online</span>
                <span className="text-xs text-gray-400 font-medium sm:hidden">Online</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-electric-500/20 to-blue-500/20 border border-electric-500/30 rounded-full">
                <span className="text-xs sm:text-sm font-medium text-electric-400">Enterprise</span>
              </div>
              
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-electric-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </header>
        
        {/* Content wrapper with enhanced responsive styling */}
        <div className="relative p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-screen-2xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}