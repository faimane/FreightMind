import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-xl text-sm sm:text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 touch-manipulation",
          "bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary text-white px-4 py-2 sm:py-2.5 font-medium shadow-md min-h-[40px] sm:min-h-[44px]",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }