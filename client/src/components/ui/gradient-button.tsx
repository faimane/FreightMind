import React from "react";
import { cn } from "@/lib/utils";

export function GradientButton({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "bg-gradient-to-r from-neon-primary to-neon-accent text-white px-5 py-2 rounded-xl shadow-lg hover:from-cyan-600 hover:to-blue-700 hover:ring-2 hover:ring-neon-primary transition-all font-semibold tracking-wide flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  );
}