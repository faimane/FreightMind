import React from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 rounded-2xl shadow-xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-lg transition-colors",
        className
      )}
    >
      {children}
    </div>
  );
}