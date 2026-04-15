import { QueryClient } from '@tanstack/react-query';

// Default query function for TanStack Query
const defaultQueryFn = async ({ queryKey }: { queryKey: readonly unknown[] }) => {
  const url = queryKey[0] as string;
  
  try {
    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      let errorData: any = {};
      let errorText = '';
      
      try {
        errorText = await response.text();
        errorData = errorText ? JSON.parse(errorText) : {};
      } catch (parseError) {
        errorData = { error: errorText || `HTTP ${response.status}` };
      }
      
      const errorMessage = errorData.error || errorData.message || `Request failed with ${response.status}: ${response.statusText}`;
      
      console.error("API Error Details:", {
        url,
        status: response.status,
        statusText: response.statusText,
        error: errorMessage,
        responseData: errorData,
        rawResponse: errorText
      });

      if (response.status === 401) {
        const path = window.location.pathname;
        // Affiliate routes use a separate session — never redirect them to the main app login
        if (!path.startsWith('/affiliate') && path !== '/login' && !path.startsWith('/driver')) {
          window.location.href = '/login';
        }
        throw new Error("Authentication required.");
      }

      if (response.status === 403) {
        const errorCode = errorData.code || errorData.error;
        if (errorCode === 'TRIAL_EXPIRED' || errorCode === 'SUBSCRIPTION_REQUIRED' || errorCode === 'PREMIUM_REQUIRED') {
          window.location.href = errorData.redirect || '/subscription';
          const subErr: any = new Error(errorMessage);
          subErr.code = errorCode;
          subErr.subscriptionRequired = true;
          throw subErr;
        }
      }
      
      // For fallback responses (non-critical errors), log but don't throw
      if (errorData.fallback && response.status !== 500) {
        console.info("API returned fallback data:", {
          url,
          fallback: errorData.fallback,
          message: errorMessage
        });
        // Return the error data instead of throwing for fallback scenarios
        return { success: false, ...errorData };
      }
      
      throw new Error(errorMessage);
    }
    
    return response.json();
  } catch (error) {
    // Provide better error context and prevent empty error objects
    const errorMessage = error instanceof Error ? error.message : 'Unknown network error';
    const errorDetails = {
      url,
      error: errorMessage,
      type: error instanceof TypeError ? 'Network Error' : 'API Error',
      stack: error instanceof Error ? error.stack : undefined
    };
    
    console.error("API call failed:", errorDetails);
    
    // Throw a more descriptive error
    const enhancedError = new Error(errorMessage);
    enhancedError.name = errorDetails.type;
    throw enhancedError;
  }
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export async function apiRequest(method: string, url: string, data?: any) {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  };

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const errorText = await response.text();
      let errorData: any = {};
      let errorMessage = `HTTP error! status: ${response.status}`;
      
      try {
        errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      // Log detailed error information
      console.error("API Request Error:", {
        method,
        url,
        status: response.status,
        statusText: response.statusText,
        error: errorMessage,
        responseData: errorData,
        requestData: data
      });
      
      // Handle authentication errors specifically
      if (response.status === 401) {
        const path = window.location.pathname;
        // Affiliate routes use a separate session — never redirect them to the main app login
        if (!path.startsWith('/affiliate') && path !== '/login' && !path.startsWith('/driver')) {
          window.location.href = '/login';
        }
        throw new Error("Authentication required.");
      }
      
      // Handle subscription/trial errors specifically
      if (response.status === 403) {
        const errorCode = errorData.code || errorData.error;
        if (errorCode === 'TRIAL_EXPIRED' || errorCode === 'SUBSCRIPTION_REQUIRED' || errorCode === 'PREMIUM_REQUIRED') {
          window.location.href = errorData.redirect || '/subscription';
          const subErr: any = new Error(errorMessage);
          subErr.code = errorCode;
          subErr.subscriptionRequired = true;
          throw subErr;
        }
      }
      
      throw new Error(errorMessage);
    }
    
    // Parse JSON response
    const responseText = await response.text();
    try {
      return JSON.parse(responseText);
    } catch {
      // If not JSON, return as text
      return responseText;
    }
  } catch (error) {
    // Enhanced error handling for better debugging
    const errorMessage = error instanceof Error ? error.message : 'Unknown network error';
    const errorDetails = {
      method,
      url,
      error: errorMessage,
      type: error instanceof TypeError ? 'Network Error' : 'API Error',
      stack: error instanceof Error ? error.stack : undefined,
      requestData: data
    };
    
    console.error("API Request Failed:", errorDetails);
    
    // Create enhanced error with better context
    const enhancedError = new Error(`${method} ${url}: ${errorMessage}`);
    enhancedError.name = errorDetails.type;
    throw enhancedError;
  }
}