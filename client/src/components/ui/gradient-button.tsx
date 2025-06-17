import React from "react";
import { cn } from "@/lib/utils";

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}

export function GradientButton({
  children,
  className = "",
  variant = "primary",
  ...props
}: GradientButtonProps) {
  const baseClasses = "px-5 py-2 rounded-xl shadow-lg font-semibold tracking-wide flex items-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    primary: "bg-gradient-to-r from-neon-primary to-neon-accent text-white hover:from-cyan-600 hover:to-blue-700 hover:ring-2 hover:ring-neon-primary hover:shadow-xl",
    secondary: "bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:from-gray-700 hover:to-gray-800 hover:ring-2 hover:ring-gray-500"
  };

  return (
    <button
      {...props}
      className={cn(baseClasses, variantClasses[variant], className)}
    >
      {children}
    </button>
  );
}