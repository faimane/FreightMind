import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Landmark } from "lucide-react";

interface PlaidLinkButtonProps {
  onSuccess?: (accountInfo: any) => void;
  onError?: (error: any) => void;
  planId?: number;
  billingCycle?: string;
}

export default function PlaidLinkButton({ 
  onSuccess, 
  onError,
  planId,
  billingCycle = 'monthly'
}: PlaidLinkButtonProps) {
  const [isPlaidAvailable, setIsPlaidAvailable] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { toast } = useToast();

  // Query to check if Plaid is configured and available
  useEffect(() => {
    const checkPlaidAvailability = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/plaid/status');
        const data = await response.json();
        setIsPlaidAvailable(data.configured);
      } catch (error) {
        console.error('Error checking Plaid availability:', error);
        setIsPlaidAvailable(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkPlaidAvailability();
  }, []);

  // Mutation to create a link token
  const linkTokenMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('GET', '/api/plaid/create-link-token');
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.linkToken) {
        openPlaidLink(data.linkToken);
      } else {
        toast({
          title: "Error",
          description: "Failed to initialize bank connection",
          variant: "destructive",
        });
        if (onError) onError('No link token received');
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Connection Error",
        description: error.message || "Could not connect to bank services",
        variant: "destructive",
      });
      if (onError) onError(error);
    }
  });

  // Mutation to exchange public token for access token
  const exchangeTokenMutation = useMutation({
    mutationFn: async (publicToken: string) => {
      const response = await apiRequest('POST', '/api/plaid/exchange-token', {
        publicToken,
        planId,
        billingCycle
      });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Bank Connected",
          description: "Your bank account has been successfully connected",
        });
        if (onSuccess) onSuccess(data.accountInfo);
      } else {
        toast({
          title: "Connection Issue",
          description: data.error || "There was a problem connecting your bank account",
          variant: "destructive",
        });
        if (onError) onError(data.error);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect bank account",
        variant: "destructive",
      });
      if (onError) onError(error);
    }
  });

  // Handle Plaid link success
  const handlePlaidSuccess = (publicToken: string) => {
    exchangeTokenMutation.mutate(publicToken);
  };

  // Initialize and open Plaid Link
  const openPlaidLink = (linkToken: string) => {
    if (!window.Plaid) {
      // Load Plaid Link script dynamically if not already loaded
      const script = document.createElement('script');
      script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
      script.async = true;
      script.onload = () => {
        initializePlaidLink(linkToken);
      };
      document.body.appendChild(script);
    } else {
      initializePlaidLink(linkToken);
    }
  };

  // Initialize Plaid Link
  const initializePlaidLink = (linkToken: string) => {
    if (window.Plaid) {
      const handler = window.Plaid.create({
        token: linkToken,
        onSuccess: (public_token: string) => {
          handlePlaidSuccess(public_token);
        },
        onExit: (err?: any) => {
          if (err) {
            toast({
              title: "Connection Cancelled",
              description: err.error_message || "Bank connection was cancelled",
              variant: "destructive",
            });
            if (onError) onError(err);
          }
        },
        onLoad: () => {
          // Handler called when Link loads
        },
        receivedRedirectUri: window.location.href,
      });
      handler.open();
    }
  };

  // Start the connection process
  const startBankConnection = () => {
    linkTokenMutation.mutate();
  };

  // If not available or still loading, show appropriate button state
  if (isLoading) {
    return (
      <Button disabled className="w-full">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Checking bank payment availability
      </Button>
    );
  }

  if (!isPlaidAvailable) {
    return (
      <Button disabled className="w-full">
        <Landmark className="mr-2 h-4 w-4" />
        Bank payments unavailable
      </Button>
    );
  }

  return (
    <Button 
      onClick={startBankConnection}
      disabled={linkTokenMutation.isPending || exchangeTokenMutation.isPending}
      className="w-full"
    >
      {linkTokenMutation.isPending || exchangeTokenMutation.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting to bank...
        </>
      ) : (
        <>
          <Landmark className="mr-2 h-4 w-4" />
          Connect Bank Account
        </>
      )}
    </Button>
  );
}

// Add TypeScript interface for Plaid's global object
declare global {
  interface Window {
    Plaid?: {
      create: (config: any) => {
        open: () => void;
        exit: () => void;
      };
    };
  }
}