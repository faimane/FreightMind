import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  
  // Handle language selection
  const handleLanguageSelect = async (lang: string) => {
    if (lang !== currentLanguage) {
      await setLanguage(lang as Language);
    }
  };
  
  if (variant === 'minimal') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "flex items-center gap-1 h-8 px-2", 
              isLanguageChanging && "opacity-70 cursor-not-allowed",
              className
            )}
            disabled={isLanguageChanging}
          >
            <span className="text-base">{languageFlags[currentLanguage]}</span>
            {isLanguageChanging && <Loader2 className="h-3 w-3 animate-spin ml-1" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {Object.entries(languageLabels).map(([code, label]) => (
            <DropdownMenuItem
              key={code}
              className={cn(
                "flex items-center gap-2 cursor-pointer",
                code === currentLanguage && "bg-secondary"
              )}
              onClick={() => handleLanguageSelect(code)}
            >
              <span>{languageFlags[code as Language]}</span>
              <span>{label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  
  // Default variant with full language names
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className={cn(
            "w-[180px] justify-start", 
            isLanguageChanging && "opacity-70",
            className
          )}
          disabled={isLanguageChanging}
        >
          <div className="flex items-center gap-2 w-full">
            <span>{languageFlags[currentLanguage]}</span>
            <span className="flex-grow text-left">{languageLabels[currentLanguage]}</span>
            {isLanguageChanging && <Loader2 className="h-3 w-3 animate-spin ml-auto" />}
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[180px]">
        {Object.entries(languageLabels).map(([code, label]) => (
          <DropdownMenuItem
            key={code}
            className={cn(
              "flex items-center gap-2 cursor-pointer",
              code === currentLanguage && "bg-secondary"
            )}
            onClick={() => handleLanguageSelect(code)}
          >
            <span>{languageFlags[code as Language]}</span>
            <span>{label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}