// Type declarations for Google Maps API
declare global {
  interface Window {
    google?: typeof google;
    initGoogleMap?: () => void;
    initMap?: () => void;
  }
}

// Augment the maps namespace
declare namespace google.maps.marker {
  class AdvancedMarkerElement implements google.maps.marker.AdvancedMarkerElement {
    constructor(options: google.maps.marker.AdvancedMarkerElementOptions);
    position: google.maps.LatLng | google.maps.LatLngLiteral;
    map: google.maps.Map | null;
    title?: string;
    zIndex?: number;
  }

  interface AdvancedMarkerElementOptions {
    map?: google.maps.Map;
    position?: google.maps.LatLng | google.maps.LatLngLiteral;
    title?: string;
    content?: Node;
    gmpDraggable?: boolean;
    collisionBehavior?: string;
    zIndex?: number;
  }
}

export {};