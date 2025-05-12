import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { cn } from '@/lib/utils';
import { Languages } from 'lucide-react';

interface LanguageTransitionProps {
  className?: string;
  showIndicator?: boolean;
}

/**
 * Component to display a transition overlay during language changes
 */
export function LanguageTransition({
  className,
  showIndicator = true
}: LanguageTransitionProps) {
  const { isLanguageChanging, currentLanguage } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  
  // Control the appearance and disappearance of the overlay
  useEffect(() => {
    if (isLanguageChanging) {
      setIsVisible(true);
    } else {
      // Add a slight delay before hiding to ensure a smooth transition
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [isLanguageChanging]);
  
  if (!isVisible && !isLanguageChanging) return null;
  
  return (
    <div 
      className={cn(
        "fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-opacity duration-300",
        isLanguageChanging ? "opacity-100" : "opacity-0",
        className
      )}
    >
      {showIndicator && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-full opacity-70 blur-md animate-pulse"></div>
              <div className="relative p-3 bg-white dark:bg-gray-900 rounded-full border border-muted">
                <Languages className="h-8 w-8 text-primary animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col items-center">
              <p className="font-medium text-sm text-foreground animate-pulse">
                {isLanguageChanging ? 'Switching language...' : 'Language switched'}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {currentLanguage.toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}