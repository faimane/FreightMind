import React from "react";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const getStatusStyles = (status: string) => {
    const statusLower = status.toLowerCase();
    
    switch (statusLower) {
      case 'offered':
      case 'pending':
        return "bg-blue-100 text-blue-600 dark:bg-blue-600/20 dark:text-blue-300 border-blue-200 dark:border-blue-600/30";
      case 'in_transit':
      case 'shipped':
      case 'active':
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-600/20 dark:text-yellow-300 border-yellow-200 dark:border-yellow-600/30";
      case 'delivered':
      case 'completed':
      case 'success':
        return "bg-emerald-100 text-emerald-600 dark:bg-emerald-600/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-600/30";
      case 'cancelled':
      case 'rejected':
      case 'failed':
        return "bg-red-100 text-red-600 dark:bg-red-600/20 dark:text-red-300 border-red-200 dark:border-red-600/30";
      case 'delayed':
      case 'warning':
        return "bg-orange-100 text-orange-600 dark:bg-orange-600/20 dark:text-orange-300 border-orange-200 dark:border-orange-600/30";
      default:
        return "bg-gray-100 text-gray-600 dark:bg-gray-600/20 dark:text-gray-300 border-gray-200 dark:border-gray-600/30";
    }
  };

  return (
    <span 
      className={cn(
        "text-xs font-medium px-3 py-1 rounded-full border tracking-wide uppercase transition-colors",
        getStatusStyles(status),
        className
      )}
    >
      {status}
    </span>
  );
}