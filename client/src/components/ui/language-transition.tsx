import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface LanguageTransitionProps {
  className?: string;
  fullScreen?: boolean;
}

export function LanguageTransition({ 
  className,
  fullScreen = false
}: LanguageTransitionProps) {
  const { isLanguageChanging, currentLanguage } = useLanguage();
  
  // If not changing language, don't render anything
  if (!isLanguageChanging) return null;
  
  if (fullScreen) {
    return (
      <AnimatePresence>
        {isLanguageChanging && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <div className="bg-card rounded-lg shadow-lg p-6 max-w-md mx-auto text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Changing Language</h3>
              <p className="text-muted-foreground">Please wait while we update the content...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  
  return (
    <div className={cn(
      "inline-flex items-center gap-2 py-1 px-2 bg-background/80 rounded-md",
      className
    )}>
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-sm">Changing language...</span>
    </div>
  );
}