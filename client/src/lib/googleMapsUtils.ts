import { LoaderOptions, Loader, Libraries, type Library } from '@googlemaps/js-api-loader';

// Cache for the Google Maps API key to avoid unnecessary fetches
let cachedApiKey: string | null = null;
const CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
let cacheTimestamp = 0;

/**
 * Load the Google Maps API with a Promise
 * @param apiKey Google Maps API key
 * @param libraries Libraries to load
 * @returns Promise that resolves when the API is loaded
 */
export function loadGoogleMapsApi(apiKey: string, libraries: string[] = ['places', 'geometry']): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    // Check if API is already loaded
    if (window.google && window.google.maps) {
      console.log("Google Maps API already loaded");
      resolve();
      return;
    }
    
    // Validate API key
    if (!apiKey || apiKey.trim() === '') {
      console.error('Empty or invalid Google Maps API key');
      // Return a resolved promise with a console warning instead of rejecting
      console.warn('Proceeding without Google Maps API key, maps functionality will be limited');
      resolve();
      return;
    }

    try {
      // Create loader options
      const options: LoaderOptions = {
        apiKey,
        version: 'weekly',
        libraries: libraries.filter(lib => 
          ['places', 'geometry', 'drawing', 'visualization'].includes(lib)
        ) as Library[]
      };

      // Create loader and load the API
      const loader = new Loader(options);
      loader.load()
        .then(() => {
          console.log("Google Maps API loaded");
          resolve();
        })
        .catch((error) => {
          console.error('Error loading Google Maps API:', error);
          // Return a resolved promise with a console warning instead of rejecting
          console.warn('Failed to load Google Maps API, maps functionality will be limited');
          resolve();
        });
    } catch (error) {
      console.error('Exception during Google Maps API loading setup:', error);
      // Return a resolved promise with a console warning instead of rejecting
      console.warn('Failed to set up Google Maps API, maps functionality will be limited');
      resolve();
    }
  });
}

/**
 * Fetch Google Maps API key from server
 * @param forceRefresh Force a refresh of the API key even if cached
 * @returns Promise that resolves with the API key
 */
export async function fetchGoogleMapsApiKey(forceRefresh: boolean = false): Promise<string> {
  // Return cached API key if available and not forcing refresh
  if (!forceRefresh && cachedApiKey && (Date.now() - cacheTimestamp) < CACHE_EXPIRY_MS) {
    console.log("API key fetched:", true);
    return cachedApiKey || '';
  }

  try {
    // Add cache-busting query parameter
    const timestamp = Date.now();
    const url = `/api/config/maps?_=${timestamp}`;
    
    // Fetch API key from the server
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      },
      credentials: 'same-origin'
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Google Maps API key: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.googleMapsApiKey) {
      throw new Error('Google Maps API key not found in response');
    }

    // Cache the API key
    cachedApiKey = data.googleMapsApiKey;
    cacheTimestamp = Date.now();
    
    console.log("API key fetched:", true);
    return cachedApiKey || '';
  } catch (error) {
    console.error('Error fetching Google Maps API key:', error);
    // Instead of throwing, return an empty string and let the caller handle the error
    return '';
  }
}

interface LocationCoordinates {
  lat: number;
  lng: number;
}

/**
 * Create a marker with custom styling
 * @param map Google Maps map instance
 * @param position Marker position
 * @param options Additional marker options
 * @returns Google Maps marker instance (either AdvancedMarkerElement or legacy Marker)
 */
export function createMarker(
  map: google.maps.Map, 
  position: google.maps.LatLngLiteral, 
  options: {
    title?: string, 
    icon?: string | google.maps.Icon | google.maps.Symbol,
    label?: string | google.maps.MarkerLabel,
    zIndex?: number,
    animation?: google.maps.Animation,
    draggable?: boolean,
    clickable?: boolean,
    opacity?: number
  } = {}
): google.maps.Marker | google.maps.marker.AdvancedMarkerElement {
  // Check if the AdvancedMarkerElement is available
  if (google.maps.marker && google.maps.marker.AdvancedMarkerElement) {
    // Create an AdvancedMarkerElement
    const position_ = new google.maps.LatLng(position.lat, position.lng);
    
    // Create the pin with appropriate options
    const pinOptions: google.maps.marker.PinElementOptions = {};
    
    // Handle label conversion
    if (options.label) {
      if (typeof options.label === 'string') {
        pinOptions.glyph = options.label;
      } else if (options.label.text) {
        pinOptions.glyph = options.label.text;
      }
    }
    
    // Handle icon conversion
    if (options.icon) {
      if (typeof options.icon === 'string') {
        // String URL for icon - we'll use a custom element later
      } else if (typeof options.icon === 'object') {
        // Check for SVG path icon properties
        const iconObj = options.icon as any;
        if ('path' in iconObj) {
          // SVG path icon - use background and scale
          if ('fillColor' in iconObj && typeof iconObj.fillColor === 'string') {
            pinOptions.background = iconObj.fillColor;
          }
          // Handle scale if present
          if ('scale' in iconObj && typeof iconObj.scale === 'number') {
            pinOptions.scale = iconObj.scale / 10; // Adjust scale for difference between API versions
          }
        }
      }
    }
    
    // Create the pin element
    let content: HTMLElement | google.maps.marker.PinElement;
    
    // If we have a string URL icon, create a custom element
    if (typeof options.icon === 'string') {
      const element = document.createElement('div');
      element.style.width = '24px';
      element.style.height = '24px';
      element.style.backgroundImage = `url(${options.icon})`;
      element.style.backgroundSize = 'contain';
      element.style.backgroundRepeat = 'no-repeat';
      content = element;
    } else {
      // Otherwise use PinElement
      content = new google.maps.marker.PinElement(pinOptions);
    }
    
    // Set up advanced marker options
    const advancedMarkerOptions: google.maps.marker.AdvancedMarkerElementOptions = {
      map,
      position: position_,
      content,
      title: options.title,
      zIndex: options.zIndex,
    };
    
    // Create the advanced marker
    const marker = new google.maps.marker.AdvancedMarkerElement(advancedMarkerOptions);
    
    // Make draggable if specified
    if (options.draggable) {
      marker.gmpDraggable = true;
    }
    
    return marker;
  } else {
    // Fall back to legacy Marker if AdvancedMarkerElement is not available
    // Create marker with default options overridden by passed options
    const marker = new google.maps.Marker({
      position,
      map,
      ...options
    });
    
    return marker;
  }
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
    markerIcon?: string | google.maps.Icon | google.maps.Symbol,
    showAccuracyRadius?: boolean,
    accuracyRadiusOptions?: google.maps.CircleOptions,
    trackingFrequency?: number,
    enableHighAccuracy?: boolean,
    animateCenterChanges?: boolean,
    centerAnimationDuration?: number
  } = {},
  onLocationChange?: (location: LocationCoordinates) => void
) {
  // Set default options
  const {
    markerIcon = {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: '#4285F4',
      fillOpacity: 1,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
      scale: 7
    },
    showAccuracyRadius = true,
    accuracyRadiusOptions = {
      fillColor: '#4285F4',
      fillOpacity: 0.15,
      strokeColor: '#4285F4',
      strokeOpacity: 0.3,
      strokeWeight: 1
    },
    trackingFrequency = 5000,
    enableHighAccuracy = true,
    animateCenterChanges = true,
    centerAnimationDuration = 500
  } = options;
  
  let marker: google.maps.Marker | null = null;
  let accuracyCircle: google.maps.Circle | null = null;
  let watchId: number | null = null;
  let isTracking = false;
  let lastPosition: LocationCoordinates | null = null;
  
  // Function to update marker position
  const handleLocationUpdate = (position: LocationCoordinates) => {
    lastPosition = position;
    
    // Create marker if it doesn't exist
    if (!marker) {
      const newMarker = createMarker(map, position, {
        icon: markerIcon,
        zIndex: 100,
        clickable: false
      });
      
      // We know we'll only get a legacy Marker here because we need to call setPosition later
      // Cast safely only for legacy Marker
      if (newMarker instanceof google.maps.Marker) {
        marker = newMarker;
      } else {
        // If we got an AdvancedMarkerElement, remove it and create a legacy Marker instead
        // since we need Marker-specific methods for the tracking functionality
        if (newMarker instanceof google.maps.marker.AdvancedMarkerElement) {
          newMarker.map = null;
        }
        
        marker = new google.maps.Marker({
          position,
          map,
          icon: markerIcon,
          zIndex: 100,
          clickable: false
        });
      }
    } else {
      // Update existing marker
      marker.setPosition(position);
    }
    
    // Center map on location if requested
    if (animateCenterChanges) {
      map.panTo(position);
    } else {
      map.setCenter(position);
    }
    
    // Call the callback if provided
    if (onLocationChange) {
      onLocationChange(position);
    }
  };
  
  // Start tracking the user's location
  const startTracking = () => {
    if (isTracking) return;
    
    if (navigator.geolocation) {
      isTracking = true;
      
      // Watch the user's position
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Update the accuracy circle if enabled
          if (showAccuracyRadius && position.coords.accuracy) {
            if (!accuracyCircle) {
              accuracyCircle = new google.maps.Circle({
                map,
                center: { lat, lng },
                radius: position.coords.accuracy,
                ...accuracyRadiusOptions
              });
            } else {
              accuracyCircle.setCenter({ lat, lng });
              accuracyCircle.setRadius(position.coords.accuracy);
            }
          }
          
          handleLocationUpdate({ lat, lng });
        },
        (error) => {
          console.error('Error getting location:', error);
        },
        {
          enableHighAccuracy,
          maximumAge: trackingFrequency,
          timeout: 10000
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };
  
  // Stop tracking
  const stopTracking = () => {
    if (!isTracking) return;
    
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    
    isTracking = false;
  };
  
  // Remove the marker and circle
  const removeMarker = () => {
    stopTracking();
    
    if (marker) {
      marker.setMap(null);
      marker = null;
    }
    
    if (accuracyCircle) {
      accuracyCircle.setMap(null);
      accuracyCircle = null;
    }
  };
  
  // Get one-time location
  const getCurrentLocation = (): Promise<LocationCoordinates> => {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            handleLocationUpdate(location);
            resolve(location);
          },
          (error) => {
            console.error('Error getting current location:', error);
            reject(error);
          },
          { enableHighAccuracy }
        );
      } else {
        reject(new Error("Geolocation is not supported by this browser."));
      }
    });
  };
  
  // Return controls for the marker
  return {
    startTracking,
    stopTracking,
    removeMarker,
    getCurrentLocation,
    isTracking: () => isTracking,
    getLastPosition: () => lastPosition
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
  controlButton.innerHTML = '<span class="material-icons">my_location</span>';
  controlButton.style.backgroundColor = '#fff';
  controlButton.style.border = 'none';
  controlButton.style.borderRadius = '2px';
  controlButton.style.boxShadow = '0 1px 4px rgba(0,0,0,0.3)';
  controlButton.style.cursor = 'pointer';
  controlButton.style.margin = '10px';
  controlButton.style.padding = '0';
  controlButton.style.textAlign = 'center';
  controlButton.style.width = '40px';
  controlButton.style.height = '40px';
  controlButton.title = 'Show my location';
  
  // Active state
  let active = false;
  
  // Add the control to the map
  map.controls[position].push(controlButton);
  
  // Add event listeners
  controlButton.addEventListener('click', () => {
    if (!locationTracker) return;
    
    if (!active) {
      // Start tracking
      locationTracker.getCurrentLocation()
        .then(() => {
          locationTracker.startTracking();
          
          // Change button appearance
          controlButton.style.backgroundColor = '#4285F4';
          controlButton.style.color = '#fff';
          active = true;
        })
        .catch((error) => {
          console.error('Error getting location:', error);
          // Show error or notification to user
        });
    } else {
      // Stop tracking
      locationTracker.stopTracking();
      
      // Restore button appearance
      controlButton.style.backgroundColor = '#fff';
      controlButton.style.color = '#666';
      active = false;
    }
  });
  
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