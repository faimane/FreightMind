import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    let errorDetails = {};
    
    try {
      // Try to parse the response as JSON
      const errorResponse = await res.text();
      if (errorResponse) {
        try {
          const parsedError = JSON.parse(errorResponse);
          errorDetails = parsedError;
          
          // Use the message from the response if available
          if (parsedError.message) {
            errorMessage = parsedError.message;
          } else if (parsedError.error) {
            errorMessage = parsedError.error;
          }
        } catch (e) {
          // If JSON parsing fails, use the raw text
          errorMessage = errorResponse;
        }
      }
    } catch (e) {
      console.error("Error parsing error response:", e);
    }
    
    const error = new Error(`${res.status}: ${errorMessage}`);
    (error as any).status = res.status;
    (error as any).details = errorDetails;
    throw error;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  options: { skipErrorHandling?: boolean } = {}
): Promise<Response> {
  try {
    // Add cache-busting for GET requests to avoid stale data
    const finalUrl = method === 'GET' && !url.includes('?_=') 
      ? `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}` 
      : url;
    
    const res = await fetch(finalUrl, {
      method,
      headers: {
        ...(data ? { "Content-Type": "application/json" } : {}),
        // Add cache control headers for GET requests
        ...(method === 'GET' ? {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        } : {})
      },
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });

    if (!options.skipErrorHandling) {
      await throwIfResNotOk(res);
    }
    
    return res;
  } catch (error) {
    console.error(`API request error (${method} ${url}):`, error);
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    try {
      const url = queryKey[0] as string;
      console.log(`Fetching data from: ${url}`);
      
      const timestamp = new Date().getTime();
      const finalUrl = url.includes('?') 
        ? `${url}&_=${timestamp}` 
        : `${url}?_=${timestamp}`;
      
      console.log(`Adding cache-busting timestamp: ${finalUrl}`);
      
      const res = await fetch(finalUrl, {
        credentials: "include",
        headers: {
          "Accept": "application/json",
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        },
      });

      // Log response details
      console.log(`Response for ${url}: status=${res.status}, statusText=${res.statusText}`);

      // Handle unauthorized accesses
      if (res.status === 401) {
        console.log(`401 Unauthorized for ${url}`);
        if (unauthorizedBehavior === "returnNull") {
          console.log(`Returning null for unauthorized access to ${url} based on config`);
          return null;
        }
        // Otherwise, let the error handling process continue
        console.log(`Proceeding with error handling for 401 response from ${url}`);
      }
      
      // Handle other errors
      await throwIfResNotOk(res);
      
      // Parse the response as JSON
      try {
        const data = await res.json();
        console.log(`Successfully received data from ${url}`);
        return data;
      } catch (jsonError) {
        console.error(`Error parsing JSON response from ${url}:`, jsonError);
        throw new Error(`Failed to parse response from ${url} as JSON`);
      }
    } catch (error) {
      // Log the error with query details for easier debugging
      console.error(`Query error for ${JSON.stringify(queryKey)}:`, error);
      throw error;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
