import { ReactNode } from "react";
import FuturisticSidebar from "./FuturisticSidebar";
import { useMobile } from "@/hooks/use-mobile";

interface FuturisticLayoutProps {
  children: ReactNode;
}

export default function FuturisticLayout({ children }: FuturisticLayoutProps) {
  const { isMobile } = useMobile();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 flex">
      {/* Futuristic Sidebar */}
      <FuturisticSidebar />
      
      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-50" style={{
          backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%2300BFFF\" fill-opacity=\"0.03\"%3E%3Cpath d=\"M20 20c0-11.046-8.954-20-20-20v40c11.046 0 20-8.954 20-20z\"/%3E%3C/g%3E%3C/svg%3E')"
        }}></div>
        
        {/* Glass header bar */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-900/80 border-b border-white/10 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400 font-medium">System Online</span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-gradient-to-r from-electric-500/20 to-blue-500/20 border border-electric-500/30 rounded-full">
                <span className="text-sm font-medium text-electric-400">Enterprise Plan</span>
              </div>
              
              <div className="w-8 h-8 bg-gradient-to-br from-electric-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <div className="w-3 h-3 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </header>
        
        {/* Content wrapper with premium styling */}
        <div className="relative p-6 space-y-6 max-w-screen-2xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}