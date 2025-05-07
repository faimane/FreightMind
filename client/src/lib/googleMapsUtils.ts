import { locationService, type LocationCoordinates } from './locationService';

/**
 * Load the Google Maps API with a Promise
 * @param apiKey Google Maps API key
 * @param libraries Libraries to load
 * @returns Promise that resolves when the API is loaded
 */
export function loadGoogleMapsApi(apiKey: string, libraries: string[] = ['places', 'geometry', 'marker']): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    // Check if API is already loaded
    if (window.google && window.google.maps) {
      console.log("Google Maps API already loaded, reusing existing instance");
      resolve();
      return;
    }
    
    // Safety check for empty API key
    if (!apiKey) {
      console.error("No Google Maps API key provided");
      reject(new Error('Google Maps API key is missing or empty'));
      return;
    }
    
    try {
      // Clear any existing callback that might be lingering
      if ('initGoogleMap' in window) {
        (window as any).initGoogleMap = undefined;
      }
      
      // Define callback function that Google Maps will call
      window.initGoogleMap = () => {
        console.log("Google Maps API loaded successfully");
        resolve();
      };
      
      // Remove any existing Google Maps script tags to avoid conflicts
      const existingScripts = document.querySelectorAll('script[src*="maps.googleapis.com/maps/api/js"]');
      existingScripts.forEach(script => script.remove());
      
      // Create script element
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=${libraries.join(',')}&loading=async&callback=initGoogleMap`;
      script.async = true;
      script.defer = true;
      
      // Handle errors
      script.onerror = (event) => {
        console.error("Failed to load Google Maps API script:", event);
        reject(new Error('Failed to load Google Maps API script'));
      };
      
      // Set a timeout in case Google never calls our callback
      const timeoutId = setTimeout(() => {
        if (!window.google || !window.google.maps) {
          console.error("Google Maps API loading timed out after 10 seconds");
          reject(new Error('Google Maps API loading timed out'));
        }
      }, 10000);
      
      // Override the callback to clear the timeout
      const originalCallback = window.initGoogleMap;
      window.initGoogleMap = () => {
        clearTimeout(timeoutId);
        originalCallback();
      };
      
      // Add script to document
      document.head.appendChild(script);
      console.log("Google Maps API script added to document");
    } catch (error) {
      console.error("Error during Google Maps API setup:", error);
      reject(error);
    }
  });
}

/**
 * Cache for the Google Maps API key to avoid unnecessary fetches
 */
let cachedApiKey: string | null = null;

/**
 * Fetch Google Maps API key from server
 * @param forceRefresh Force a refresh of the API key even if cached
 * @returns Promise that resolves with the API key
 */
export async function fetchGoogleMapsApiKey(forceRefresh: boolean = false): Promise<string> {
  // Return cached API key if available and not forcing refresh
  if (!forceRefresh && cachedApiKey) {
    console.log("Using cached Google Maps API key");
    return cachedApiKey;
  }
  
  try {
    console.log("Fetching Google Maps API key from server");
    
    // Use our improved apiRequest function from queryClient.ts
    const { apiRequest } = await import('./queryClient');
    
    // Use apiRequest with skipErrorHandling option to handle errors here
    const response = await apiRequest('GET', '/api/config/maps', undefined, { skipErrorHandling: true });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Server returned ${response.status}: ${errorText}`);
      throw new Error(`Failed to fetch API key: ${response.status} ${response.statusText}`);
    }
    
    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      console.error("Failed to parse API key response:", await response.text());
      throw new Error("Invalid response format from server");
    }
    
    // Handle both property names for backward compatibility
    const apiKey = data.googleMapsApiKey || data.apiKey || '';
    
    if (!apiKey) {
      console.error("No API key in server response:", data);
      throw new Error('No API key provided by the server');
    }
    
    // Cache the API key for future use
    cachedApiKey = apiKey;
    
    return apiKey;
  } catch (error: any) {
    console.error('Error fetching Google Maps API key:', error);
    
    // If we have a cached key, fall back to it in case of network errors
    if (cachedApiKey) {
      console.warn('Falling back to cached API key after fetch error');
      return cachedApiKey;
    }
    
    // Check if the GOOGLE_MAPS_API_KEY is missing on the server
    if (error.message && (
      error.message.includes('No API key provided') || 
      error.message.includes('API key is missing')
    )) {
      throw new Error('Google Maps API key is not configured on the server. Please add GOOGLE_MAPS_API_KEY to your environment variables.');
    }
    
    throw error;
  }
}

/**
 * Create a marker with custom styling
 * @param map Google Maps map instance
 * @param position Marker position
 * @param options Additional marker options
 * @returns Google Maps marker instance
 */
export function createMarker(
  map: google.maps.Map, 
  position: google.maps.LatLngLiteral, 
  options: {
    title?: string,
    label?: string,
    color?: string,
    zIndex?: number,
    draggable?: boolean
  } = {}
): google.maps.Marker | google.maps.marker.AdvancedMarkerElement {
  const { title = '', label = '', color = '#3b82f6', zIndex = 1, draggable = false } = options;
  
  // Try to use AdvancedMarkerElement if available
  try {
    if (window.google.maps.marker && window.google.maps.marker.AdvancedMarkerElement) {
      // Create marker element
      const markerDiv = document.createElement('div');
      markerDiv.className = 'marker-container';
      markerDiv.innerHTML = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: ${color};
          color: white;
          font-weight: bold;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          cursor: ${draggable ? 'move' : 'pointer'};
        ">${label}</div>
      `;
      
      // The AdvancedMarkerElement API uses different properties
      const markerOptions: google.maps.marker.AdvancedMarkerElementOptions = {
        map,
        position,
        title,
        content: markerDiv
      };
      
      // Add draggable property if it exists in this version of API
      if (draggable) {
        // @ts-ignore - gmpDraggable might not be in all API versions
        markerOptions.gmpDraggable = true;
      }
      
      return new window.google.maps.marker.AdvancedMarkerElement(markerOptions);
    }
  } catch (err) {
    console.warn('AdvancedMarkerElement not available, falling back to standard Marker:', err);
  }
  
  // Fallback to standard Marker
  return new google.maps.Marker({
    position,
    map,
    title,
    draggable,
    zIndex,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: color,
      fillOpacity: 1,
      strokeColor: '#ffffff',
      strokeWeight: 2,
      scale: 8,
    },
    label: {
      text: label,
      color: 'white',
      fontSize: '12px',
      fontWeight: 'bold'
    }
  });
}

/**
 * Add user's current location marker to the map
 * @param map Google Maps map instance
 * @param options Options for the current location marker
 * @returns Object with methods to control the location tracking
 */
export function addCurrentLocationMarker(
  map: google.maps.Map,
  options: {
    followUser?: boolean,
    markerTitle?: string,
    markerColor?: string,
    onLocationChange?: (location: LocationCoordinates) => void
  } = {}
): {
  startTracking: () => void,
  stopTracking: () => void,
  isTracking: () => boolean,
  getMarker: () => google.maps.Marker | google.maps.marker.AdvancedMarkerElement | null
} {
  const { 
    followUser = true, 
    markerTitle = 'Your location', 
    markerColor = '#f87171',
    onLocationChange
  } = options;
  
  let locationMarker: google.maps.Marker | google.maps.marker.AdvancedMarkerElement | null = null;
  let isActive = false;
  const MARKER_ID = 'user-location-marker';
  
  // Handler for location updates
  const handleLocationUpdate = (position: LocationCoordinates) => {
    const latLng = { lat: position.lat, lng: position.lng };
    
    // Create marker if it doesn't exist yet
    if (!locationMarker) {
      locationMarker = createMarker(map, latLng, {
        title: markerTitle,
        color: markerColor,
        zIndex: 1000, // Ensure it's on top of other markers
        label: '📍'
      });
      
      // Add accuracy circle
      new google.maps.Circle({
        map,
        center: latLng,
        radius: 50, // Default accuracy in meters
        strokeColor: markerColor,
        strokeOpacity: 0.8,
        strokeWeight: 1,
        fillColor: markerColor,
        fillOpacity: 0.2
      });
    } else {
      // Update marker position based on marker type
      // Using type detection and capability detection together for safety
      if (locationMarker instanceof google.maps.Marker) {
        locationMarker.setPosition(latLng);
      } else {
        // For AdvancedMarkerElement
        try {
          // @ts-ignore TypeScript doesn't know about this property
          locationMarker.position = latLng;
        } catch (err) {
          console.warn('Error updating marker position:', err);
        }
      }
    }
    
    // Center map on user's location if followUser is true
    if (followUser) {
      map.panTo(latLng);
    }
    
    // Call the onLocationChange callback if provided
    if (onLocationChange) {
      onLocationChange(position);
    }
  };
  
  // Handler for location errors
  const handleLocationError = (error: any) => {
    console.error('Error getting location:', error.message);
    
    // Show error message in an info window if we have a marker
    if (locationMarker) {
      const infoWindow = new google.maps.InfoWindow({
        content: `<div style="padding: 10px;">
          <p style="color: #ef4444; margin: 0 0 8px 0;">Location Error</p>
          <p style="margin: 0;">${error.message}</p>
        </div>`
      });
      
      if ('position' in locationMarker) {
        infoWindow.open(map, locationMarker);
      } else {
        const position = (locationMarker as google.maps.marker.AdvancedMarkerElement).position;
        infoWindow.setPosition(position);
        infoWindow.open(map);
      }
      
      // Close after 5 seconds
      setTimeout(() => infoWindow.close(), 5000);
    }
  };
  
  return {
    startTracking: () => {
      if (isActive) return;
      
      isActive = true;
      
      // Subscribe to location updates
      locationService.subscribe(MARKER_ID, handleLocationUpdate);
      locationService.onError(MARKER_ID, handleLocationError);
    },
    
    stopTracking: () => {
      if (!isActive) return;
      
      isActive = false;
      
      // Unsubscribe from location updates
      locationService.unsubscribe(MARKER_ID);
      locationService.removeErrorHandler(MARKER_ID);
      
      // Remove marker from map
      if (locationMarker) {
        if ('setMap' in locationMarker) {
          locationMarker.setMap(null);
        } else {
          (locationMarker as google.maps.marker.AdvancedMarkerElement).map = null;
        }
        locationMarker = null;
      }
    },
    
    isTracking: () => isActive,
    
    getMarker: () => locationMarker
  };
}

/**
 * Add a control to the map for enabling/disabling location tracking
 * @param map Google Maps map instance
 * @param options Options for the location control
 * @returns The control element added to the map
 */
export function addLocationControl(
  map: google.maps.Map,
  options: {
    position?: google.maps.ControlPosition,
    locationTracker?: ReturnType<typeof addCurrentLocationMarker>
  } = {}
): HTMLElement {
  const { 
    position = google.maps.ControlPosition.RIGHT_BOTTOM,
    locationTracker
  } = options;
  
  // Create the control button
  const controlButton = document.createElement('button');
  controlButton.className = 'location-control';
  controlButton.title = 'Show my location';
  controlButton.type = 'button';
  controlButton.style.backgroundColor = '#fff';
  controlButton.style.border = 'none';
  controlButton.style.borderRadius = '2px';
  controlButton.style.boxShadow = '0 1px 4px rgba(0,0,0,0.3)';
  controlButton.style.cursor = 'pointer';
  controlButton.style.margin = '10px';
  controlButton.style.padding = '0';
  controlButton.style.display = 'flex';
  controlButton.style.alignItems = 'center';
  controlButton.style.justifyContent = 'center';
  controlButton.style.width = '40px';
  controlButton.style.height = '40px';
  
  // SVG icon for the control button
  const icon = document.createElement('div');
  icon.style.width = '24px';
  icon.style.height = '24px';
  icon.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  `;
  controlButton.appendChild(icon);
  
  // Create a local location tracker if none is provided
  const tracker = locationTracker || addCurrentLocationMarker(map, { followUser: true });
  
  // Update button state based on tracking status
  const updateButtonState = () => {
    if (tracker.isTracking()) {
      controlButton.style.backgroundColor = '#3b82f6';
      icon.style.color = 'white';
    } else {
      controlButton.style.backgroundColor = 'white';
      icon.style.color = 'black';
    }
  };
  
  // Toggle location tracking on click
  controlButton.addEventListener('click', () => {
    if (tracker.isTracking()) {
      tracker.stopTracking();
    } else {
      tracker.startTracking();
    }
    updateButtonState();
  });
  
  // Initial state
  updateButtonState();
  
  // Add the control to the map
  map.controls[position].push(controlButton);
  
  return controlButton;
}

/**
 * Get the formatted address for coordinates using our cached Geocoding API endpoint
 * @param coordinates Latitude and longitude
 * @returns Promise that resolves with the formatted address
 */
export async function getAddressFromCoordinates(
  coordinates: google.maps.LatLngLiteral
): Promise<string | null> {
  try {
    // Use our improved apiRequest function from queryClient.ts
    const { apiRequest } = await import('./queryClient');
    
    // Call our cached reverse geocoding endpoint
    const response = await apiRequest(
      'GET',
      `/api/maps/reverse-geocode?lat=${coordinates.lat}&lng=${coordinates.lng}`,
      undefined,
      { skipErrorHandling: true }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Server returned ${response.status}: ${errorText}`);
      throw new Error(`Reverse geocoding request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data || !data.formatted_address) {
      throw new Error('Invalid reverse geocoding result format');
    }
    
    // Return the formatted address
    return data.formatted_address;
  } catch (error) {
    console.error('Error getting address from coordinates:', error);
    return null;
  }
}

/**
 * Get coordinates for an address using our cached Geocoding API endpoint
 * @param address The address to geocode
 * @returns Promise that resolves with the coordinates
 */
export async function getCoordinatesFromAddress(
  address: string
): Promise<google.maps.LatLngLiteral | null> {
  try {
    if (!address || address.trim().length < 3) {
      return null;
    }
    
    // Use our improved apiRequest function from queryClient.ts
    const { apiRequest } = await import('./queryClient');
    
    // Call our cached geocoding endpoint
    const response = await apiRequest(
      'GET',
      `/api/maps/geocode?address=${encodeURIComponent(address)}`,
      undefined,
      { skipErrorHandling: true }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Server returned ${response.status}: ${errorText}`);
      throw new Error(`Geocoding request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data || !data.geometry || !data.geometry.location) {
      throw new Error('Invalid geocoding result format');
    }
    
    // Return the coordinates
    return {
      lat: data.geometry.location.lat,
      lng: data.geometry.location.lng
    };
  } catch (error) {
    console.error('Error getting coordinates from address:', error);
    return null;
  }
}

/**
 * Get route directions between two points using our cached API endpoint
 * @param origin Origin coordinates
 * @param destination Destination coordinates
 * @returns Promise that resolves with the route information
 */
export async function getRouteDirections(
  origin: google.maps.LatLngLiteral,
  destination: google.maps.LatLngLiteral
): Promise<{
  routePoints: Array<{ lat: number; lng: number }>;
  distanceMeters: number;
  durationSeconds: number;
} | null> {
  try {
    // Use our improved apiRequest function from queryClient.ts
    const { apiRequest } = await import('./queryClient');
    
    // Call our cached directions endpoint
    const response = await apiRequest(
      'GET',
      `/api/maps/directions?originLat=${origin.lat}&originLng=${origin.lng}&destinationLat=${destination.lat}&destinationLng=${destination.lng}`,
      undefined,
      { skipErrorHandling: true }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Server returned ${response.status}: ${errorText}`);
      throw new Error(`Directions request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data || !data.routePoints || !data.distanceMeters || !data.durationSeconds) {
      throw new Error('Invalid directions result format');
    }
    
    // Return the route information
    return {
      routePoints: data.routePoints,
      distanceMeters: data.distanceMeters,
      durationSeconds: data.durationSeconds
    };
  } catch (error) {
    console.error('Error getting route directions:', error);
    return null;
  }
}

/**
 * Generate a session token for Places API requests
 * Google recommends using a session token to group related place requests
 * and reduce billing
 * @returns A random session token string
 */
export function generatePlacesSessionToken(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

/**
 * Get place autocomplete predictions using our cached API endpoint
 * @param query The search query
 * @param sessionToken A session token for grouping related queries
 * @returns Promise that resolves with the autocomplete suggestions
 */
export async function getPlaceAutocomplete(
  query: string,
  sessionToken: string
): Promise<Array<{
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}>> {
  try {
    if (!query || query.trim().length < 2) {
      return [];
    }
    
    // Generate a session token if not provided
    const token = sessionToken || generatePlacesSessionToken();
    
    // Use our improved apiRequest function from queryClient.ts
    const { apiRequest } = await import('./queryClient');
    
    // Call our cached places autocomplete endpoint
    const response = await apiRequest(
      'GET',
      `/api/maps/places/autocomplete?query=${encodeURIComponent(query)}&sessionToken=${token}`,
      undefined,
      { skipErrorHandling: true }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Server returned ${response.status}: ${errorText}`);
      throw new Error(`Places autocomplete request failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting place autocomplete suggestions:', error);
    return [];
  }
}

/**
 * Add window global declarations for Google Maps
 * NOTE: Main type definitions are in client/src/types/google-maps.d.ts
 * This is kept for reference only and compatibility with existing code
 */