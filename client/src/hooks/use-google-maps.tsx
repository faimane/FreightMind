import { useState, useEffect } from "react";
import { loadGoogleMapsApi, fetchGoogleMapsApiKey } from "@/lib/googleMapsUtils";

type Library = 'places' | 'geometry' | 'drawing' | 'visualization';

interface UseGoogleMapsApiResult {
  isLoaded: boolean;
  loadError: Error | null;
}

/**
 * Hook to load Google Maps API and its libraries
 * @param libraries - Array of libraries to load
 * @returns Object containing loading state and error if any
 */
export function useGoogleMapsApi(libraries: Library[] = []): UseGoogleMapsApiResult {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);

  useEffect(() => {
    // Skip if already loaded
    if (window.google && window.google.maps) {
      setIsLoaded(true);
      return;
    }

    let isMounted = true;
    
    const loadApi = async () => {
      try {
        // Fetch the API key from our backend
        const apiKey = await fetchGoogleMapsApiKey();
        
        // Load the Google Maps API
        await loadGoogleMapsApi(apiKey, libraries as string[]);
        
        // Update state if component is still mounted
        if (isMounted) {
          setIsLoaded(true);
        }
      } catch (error) {
        console.error("Error loading Google Maps API:", error);
        if (isMounted) {
          setLoadError(error instanceof Error ? error : new Error(String(error)));
        }
      }
    };

    loadApi();

    return () => {
      isMounted = false;
    };
  }, [libraries.join(',')]);

  return { isLoaded, loadError };
}

/**
 * Export useGoogleMaps as an alias for useGoogleMapsApi to maintain compatibility
 */
export const useGoogleMaps = useGoogleMapsApi;