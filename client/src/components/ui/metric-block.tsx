import React from "react";
import { cn } from "@/lib/utils";

interface MetricBlockProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
  description?: string;
}

export function MetricBlock({
  label,
  value,
  icon,
  trend,
  trendValue,
  className,
  description
}: MetricBlockProps) {
  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-emerald-600 dark:text-emerald-400';
      case 'down':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-500 dark:text-gray-400';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return '↗';
      case 'down':
        return '↘';
      default:
        return '→';
    }
  };

  return (
    <div className={cn(
      "flex flex-col space-y-3 p-5 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-200/60 dark:border-gray-700/60 transition-all duration-300 hover:bg-white hover:dark:bg-gray-800 hover:shadow-xl hover:scale-[1.02] hover:border-gray-300 dark:hover:border-gray-600 cursor-pointer",
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
          {label}
        </span>
        {icon && (
          <div className="text-neon-primary dark:text-neon-primary opacity-80">
            {icon}
          </div>
        )}
      </div>
      
      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </span>
          {description && (
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {description}
            </span>
          )}
        </div>
        
        {trend && trendValue && (
          <div className={cn("flex items-center text-sm font-medium", getTrendColor())}>
            <span className="mr-1">{getTrendIcon()}</span>
            <span>{trendValue}</span>
          </div>
        )}
      </div>
    </div>
  );
}