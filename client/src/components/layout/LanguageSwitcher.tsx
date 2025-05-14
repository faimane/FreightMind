import React, { useState, useEffect, useRef } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Language, languageFlags, languageLabels, useLanguage } from '@/lib/language-context';
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  variant?: 'default' | 'minimal';
  className?: string;
}

export default function LanguageSwitcher({ 
  variant = 'default',
  className
}: LanguageSwitcherProps) {
  const { currentLanguage, setLanguage, isLanguageChanging } = useLanguage();
  // Local state to handle the open/close of the language menu
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    
    // Add event listener when menu is open
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    // Cleanup
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);
  
  // Handle language selection
  const handleLanguageSelect = async (lang: string) => {
    if (lang !== currentLanguage) {
      await setLanguage(lang as Language);
    }
    setIsOpen(false);
  };
  
  if (variant === 'minimal') {
    return (
      <div className={cn("relative inline-block", className)} ref={menuRef}>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "flex items-center gap-1 h-8 px-2", 
            isLanguageChanging && "opacity-70 cursor-not-allowed"
          )}
          disabled={isLanguageChanging}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="text-base">{languageFlags[currentLanguage]}</span>
          {isLanguageChanging && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
        </Button>
        
        {isOpen && (
          <>
            {/* Mobile menu - fixed position */}
            <div className="sm:hidden fixed top-16 left-2 right-2 p-2 bg-card rounded-md border shadow-lg z-[100] max-h-[280px] overflow-y-auto">
              <h3 className="text-xs font-semibold mb-1 px-2">Select Language</h3>
              {Object.entries(languageLabels).map(([code, label]) => (
                <Button
                  key={code}
                  variant={code === currentLanguage ? "secondary" : "ghost"}
                  className="w-full justify-start text-left mb-1"
                  onClick={() => handleLanguageSelect(code)}
                >
                  <span className="mr-2">{languageFlags[code as Language]}</span>
                  {label}
                </Button>
              ))}
            </div>
            
            {/* Desktop menu - dropdown */}
            <div className="hidden sm:block absolute top-full right-0 mt-1 w-48 p-1 bg-card rounded-md border shadow-lg z-[100] max-h-[280px] overflow-y-auto">
              {Object.entries(languageLabels).map(([code, label]) => (
                <Button
                  key={code}
                  variant={code === currentLanguage ? "secondary" : "ghost"}
                  className="w-full justify-start text-left mb-1"
                  onClick={() => handleLanguageSelect(code)}
                >
                  <span className="mr-2">{languageFlags[code as Language]}</span>
                  {label}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }
  
  return (
    <div className={className}>
      <Select
        disabled={isLanguageChanging}
        value={currentLanguage}
        onValueChange={handleLanguageSelect}
      >
        <SelectTrigger 
          className={cn("w-[180px] flex", isLanguageChanging && "opacity-70")}
        >
          <SelectValue>
            <div className="flex items-center gap-2">
              <span>{languageFlags[currentLanguage]}</span>
              <span>{languageLabels[currentLanguage]}</span>
              {isLanguageChanging && <Loader2 className="h-3 w-3 animate-spin ml-auto" />}
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {Object.entries(languageLabels).map(([code, label]) => (
            <SelectItem key={code} value={code}>
              <div className="flex items-center gap-2">
                <span>{languageFlags[code as Language]}</span>
                <span>{label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}