import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <div
      className={cn(
        "bg-gray-800/90 backdrop-blur-lg rounded-xl shadow-xl p-6 border border-gray-700/50 transition-all duration-300 hover:shadow-2xl hover:bg-gray-800/95 hover:scale-105",
        className
      )}
    >
      {children}
    </div>
  );
}