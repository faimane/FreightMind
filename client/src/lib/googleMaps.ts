// Use the centralized Google Maps loader to prevent memory leaks
export { loadGoogleMaps as loadGoogleMapsAPI } from './loadGoogleMaps';

export function isGoogleMapsLoaded(): boolean {
  return !!window.google?.maps?.places;
}