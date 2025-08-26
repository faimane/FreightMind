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
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error || errorData.message || `Request failed with ${response.status}`;
      
      console.error("API Error Details:", {
        url,
        status: response.status,
        statusText: response.statusText,
        error: errorMessage,
        responseData: errorData
      });
      
      throw new Error(errorMessage);
    }
    
    return response.json();
  } catch (error) {
    console.error("API call failed:", {
      url,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    throw error;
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
        throw new Error("Please log in to perform this action. Authentication required.");
      }
      
      // Handle subscription/trial errors specifically
      if (response.status === 403) {
        const errorCode = errorData.code;
        if (errorCode === 'TRIAL_EXPIRED' || errorCode === 'SUBSCRIPTION_REQUIRED' || errorCode === 'PREMIUM_REQUIRED') {
          // Redirect to subscription page for subscription issues
          window.location.href = '/subscription';
          throw new Error(errorMessage);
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
    console.error("API call failed:", {
      method,
      url,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      requestData: data
    });
    throw error;
  }
}