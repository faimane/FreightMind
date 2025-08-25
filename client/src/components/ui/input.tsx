import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 sm:h-11 w-full rounded-lg border border-gray-900 bg-white dark:bg-gray-800 px-3 py-2 text-sm sm:text-base text-gray-900 dark:text-white transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-700 dark:placeholder:text-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:border-neon-primary focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:cursor-not-allowed disabled:opacity-50 hover:shadow-md touch-manipulation",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }