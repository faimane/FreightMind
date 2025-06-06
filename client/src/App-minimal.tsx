import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-8">
          <h1 className="text-3xl font-bold mb-6">FreightMind Logistics Platform</h1>
          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-semibold mb-4">Application Loading Test</h2>
            <p className="text-muted-foreground">
              The application is now loading with a minimal React setup to resolve JSX compilation issues.
            </p>
          </div>
        </div>
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}