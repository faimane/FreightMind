interface LocationCoordinates {
  lat: number;
  lng: number;
}

interface LocationError {
  code: number;
  message: string;
}

type LocationCallback = (position: LocationCoordinates) => void;
type ErrorCallback = (error: LocationError) => void;

class LocationService {
  private watchId: number | null = null;
  private lastPosition: LocationCoordinates | null = null;
  private subscribers: Map<string, LocationCallback> = new Map();
  private errorHandlers: Map<string, ErrorCallback> = new Map();

  constructor() {
    // Check if geolocation is available
    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by this browser');
    }
  }

  /**
   * Check if geolocation services are available
   */
  isAvailable(): boolean {
    return !!navigator.geolocation;
  }

  /**
   * Get the current position once
   */
  async getCurrentPosition(): Promise<LocationCoordinates> {
    return new Promise((resolve, reject) => {
      if (!this.isAvailable()) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: LocationCoordinates = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.lastPosition = coords;
          resolve(coords);
        },
        (error) => {
          reject({
            code: error.code,
            message: this.getErrorMessage(error.code)
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }

  /**
   * Start watching position changes
   */
  startTracking(): void {
    if (!this.isAvailable()) {
      console.warn('Geolocation is not supported by this browser');
      return;
    }

    // If already tracking, stop first
    if (this.watchId !== null) {
      this.stopTracking();
    }

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const coords: LocationCoordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        this.lastPosition = coords;
        
        // Notify all subscribers
        this.subscribers.forEach(callback => {
          callback(coords);
        });
      },
      (error) => {
        const locationError = {
          code: error.code,
          message: this.getErrorMessage(error.code)
        };
        
        // Notify all error handlers
        this.errorHandlers.forEach(handler => {
          handler(locationError);
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }

  /**
   * Stop watching position changes
   */
  stopTracking(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  /**
   * Subscribe to location updates
   * @param id Unique identifier for this subscription
   * @param callback Function to call when location changes
   */
  subscribe(id: string, callback: LocationCallback): void {
    this.subscribers.set(id, callback);
    
    // Start tracking if this is the first subscriber
    if (this.subscribers.size === 1 && this.watchId === null) {
      this.startTracking();
    }
    
    // If we already have a position, call the callback immediately
    if (this.lastPosition) {
      callback(this.lastPosition);
    }
  }

  /**
   * Unsubscribe from location updates
   * @param id Unique identifier for the subscription to remove
   */
  unsubscribe(id: string): void {
    this.subscribers.delete(id);
    
    // Stop tracking if there are no more subscribers
    if (this.subscribers.size === 0 && this.watchId !== null) {
      this.stopTracking();
    }
  }

  /**
   * Register an error handler
   * @param id Unique identifier for this error handler
   * @param handler Function to call when an error occurs
   */
  onError(id: string, handler: ErrorCallback): void {
    this.errorHandlers.set(id, handler);
  }

  /**
   * Remove an error handler
   * @param id Unique identifier for the error handler to remove
   */
  removeErrorHandler(id: string): void {
    this.errorHandlers.delete(id);
  }

  /**
   * Get the last known position
   */
  getLastPosition(): LocationCoordinates | null {
    return this.lastPosition;
  }

  /**
   * Calculate the distance between two coordinates in kilometers
   * @param point1 First coordinate
   * @param point2 Second coordinate
   */
  calculateDistance(point1: LocationCoordinates, point2: LocationCoordinates): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(point2.lat - point1.lat);
    const dLng = this.deg2rad(point2.lng - point1.lng);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(point1.lat)) * Math.cos(this.deg2rad(point2.lat)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   */
  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  /**
   * Get a human-readable error message for geolocation errors
   */
  private getErrorMessage(code: number): string {
    switch(code) {
      case 1:
        return 'Permission denied. Please allow location access to use this feature.';
      case 2:
        return 'Position unavailable. The network is down or the positioning satellites cannot be contacted.';
      case 3:
        return 'Timeout. The request to get user location timed out.';
      default:
        return 'An unknown error occurred while retrieving location.';
    }
  }
}

// Create singleton instance
export const locationService = new LocationService();

// Export types for use in components
export type { LocationCoordinates, LocationError };