import * as React from "react"

type ToastProps = {
  title?: string
  description?: string
  variant?: "default" | "destructive"
}

export function useToast() {
  const toast = React.useCallback(({ title, description, variant = "default" }: ToastProps) => {
    // Simple toast implementation using browser alert for now
    // In a real app, this would show a proper toast notification
    const message = title ? `${title}: ${description || ''}` : description || '';
    if (variant === "destructive") {
      console.error(message);
      alert(`Error: ${message}`);
    } else {
      console.log(message);
      alert(message);
    }
  }, []);

  return { toast };
}