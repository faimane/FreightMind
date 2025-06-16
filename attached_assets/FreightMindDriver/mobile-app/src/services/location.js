import * as Location from 'expo-location';
import { updateGPSPosition } from './api';

class LocationService {
  constructor() {
    this.watchId = null;
    this.isTracking = false;
    this.updateInterval = 30000; // 30 seconds
  }

  async startTracking() {
    try {
      // Check permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission not granted');
      }

      this.isTracking = true;

      // Start watching position
      this.watchId = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: this.updateInterval,
          distanceInterval: 100, // Update every 100 meters
        },
        this.handleLocationUpdate.bind(this)
      );

      console.log('GPS tracking started');
      return true;
    } catch (error) {
      console.error('Failed to start tracking:', error);
      this.isTracking = false;
      throw error;
    }
  }

  async stopTracking() {
    try {
      if (this.watchId) {
        this.watchId.remove();
        this.watchId = null;
      }
      this.isTracking = false;
      console.log('GPS tracking stopped');
      return true;
    } catch (error) {
      console.error('Failed to stop tracking:', error);
      throw error;
    }
  }

  async handleLocationUpdate(location) {
    if (!this.isTracking) return;

    try {
      const position = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        altitude: location.coords.altitude,
        heading: location.coords.heading,
        speed: location.coords.speed,
        timestamp: location.timestamp,
      };

      await updateGPSPosition(position);
      console.log('GPS position updated:', position);
    } catch (error) {
      console.error('Failed to update GPS position:', error);
    }
  }

  async getCurrentPosition() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission not granted');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return location;
    } catch (error) {
      console.error('Failed to get current position:', error);
      throw error;
    }
  }

  getTrackingStatus() {
    return this.isTracking;
  }
}

const locationService = new LocationService();

export const startTracking = () => locationService.startTracking();
export const stopTracking = () => locationService.stopTracking();
export const getCurrentPosition = () => locationService.getCurrentPosition();
export const getTrackingStatus = () => locationService.getTrackingStatus();

export default locationService;
