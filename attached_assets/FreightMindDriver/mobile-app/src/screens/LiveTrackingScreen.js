import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
// Native maps replaced with linking solution to avoid bundle conflicts
import { useLocation } from '../context/LocationContext';
import { apiService } from '../services/api';

const { width, height } = Dimensions.get('window');

export default function LiveTrackingScreen() {
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [gpsHistory, setGpsHistory] = useState([]);
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const {
    location,
    isTracking,
    startTracking,
    stopTracking,
    getCurrentLocation,
    hasPermission,
  } = useLocation();

  useEffect(() => {
    loadShipments();
    initializeLocation();
  }, []);

  useEffect(() => {
    if (selectedShipment && location) {
      updateMapRegion(location.coords);
    }
  }, [location, selectedShipment]);

  const initializeLocation = async () => {
    if (hasPermission) {
      const currentLoc = await getCurrentLocation();
      if (currentLoc) {
        updateMapRegion(currentLoc.coords);
      }
    }
  };

  const loadShipments = async () => {
    try {
      const data = await apiService.getShipments();
      const activeShipments = data.filter(s => 
        s.status === 'assigned' || s.status === 'in_transit'
      );
      setShipments(activeShipments);
      
      if (activeShipments.length > 0 && !selectedShipment) {
        setSelectedShipment(activeShipments[0]);
        loadGpsHistory(activeShipments[0].id);
      }
    } catch (error) {
      console.error('Failed to load shipments:', error);
      Alert.alert('Error', 'Failed to load shipments.');
    }
  };

  const loadGpsHistory = async (shipmentId) => {
    try {
      const history = await apiService.getGpsHistory(shipmentId);
      setGpsHistory(history || []);
    } catch (error) {
      console.error('Failed to load GPS history:', error);
    }
  };

  const updateMapRegion = (coords) => {
    setMapRegion({
      latitude: coords.latitude,
      longitude: coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleTrackingToggle = async () => {
    if (!selectedShipment) {
      Alert.alert('No Shipment Selected', 'Please select a shipment to track.');
      return;
    }

    if (isTracking) {
      stopTracking();
    } else {
      await startTracking(selectedShipment.id);
    }
  };

  const handleShipmentChange = (shipment) => {
    setSelectedShipment(shipment);
    loadGpsHistory(shipment.id);
  };

  const renderShipmentSelector = () => (
    <View style={styles.shipmentSelector}>
      <Text style={styles.selectorTitle}>Select Shipment:</Text>
      <View style={styles.shipmentButtons}>
        {shipments.map((shipment) => (
          <TouchableOpacity
            key={shipment.id}
            style={[
              styles.shipmentButton,
              selectedShipment?.id === shipment.id && styles.shipmentButtonActive
            ]}
            onPress={() => handleShipmentChange(shipment)}
          >
            <Text style={[
              styles.shipmentButtonText,
              selectedShipment?.id === shipment.id && styles.shipmentButtonTextActive
            ]}>
              {shipment.shipmentId}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderTrackingInfo = () => (
    <View style={styles.trackingInfo}>
      <View style={styles.statusRow}>
        <View style={[
          styles.statusIndicator,
          { backgroundColor: isTracking ? '#10B981' : '#EF4444' }
        ]} />
        <Text style={styles.statusText}>
          {isTracking ? 'GPS Tracking Active' : 'GPS Tracking Inactive'}
        </Text>
      </View>

      {location && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>Current Location:</Text>
          <Text style={styles.locationText}>
            {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
          </Text>
          <Text style={styles.accuracyText}>
            Accuracy: {location.coords.accuracy?.toFixed(0)}m
          </Text>
          {location.coords.speed && (
            <Text style={styles.speedText}>
              Speed: {(location.coords.speed * 3.6).toFixed(1)} km/h
            </Text>
          )}
        </View>
      )}
    </View>
  );

  const getPolylineCoordinates = () => {
    return gpsHistory.map(point => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="location-outline" size={64} color="#9CA3AF" />
          <Text style={styles.permissionTitle}>Location Permission Required</Text>
          <Text style={styles.permissionText}>
            This app needs location access to provide GPS tracking functionality.
          </Text>
          <TouchableOpacity style={styles.permissionButton}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {shipments.length > 1 && renderShipmentSelector()}

      <View style={styles.mapContainer}>
        <TouchableOpacity 
          style={styles.mapPlaceholder}
          onPress={() => {
            if (selectedShipment) {
              const query = `${selectedShipment.origin} to ${selectedShipment.destination}`;
              const url = `https://maps.google.com/maps?q=${encodeURIComponent(query)}`;
              Linking.openURL(url);
            }
          }}
        >
          <Ionicons name="map" size={64} color="#1E40AF" />
          <Text style={styles.mapText}>Live Tracking Map</Text>
          {selectedShipment && (
            <Text style={styles.routeText}>
              {selectedShipment.origin} → {selectedShipment.destination}
            </Text>
          )}
          <View style={styles.openMapsButton}>
            <Ionicons name="navigate" size={16} color="#FFFFFF" />
            <Text style={styles.openMapsText}>Open in Maps</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.mapOverlay}>
          <TouchableOpacity
            style={[
              styles.trackingButton,
              { backgroundColor: isTracking ? '#EF4444' : '#10B981' }
            ]}
            onPress={handleTrackingToggle}
          >
            <Ionicons
              name={isTracking ? "stop-circle" : "play-circle"}
              size={24}
              color="#FFFFFF"
            />
            <Text style={styles.trackingButtonText}>
              {isTracking ? 'Stop Tracking' : 'Start Tracking'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderTrackingInfo()}

      {selectedShipment && (
        <View style={styles.shipmentInfo}>
          <Text style={styles.shipmentTitle}>{selectedShipment.shipmentId}</Text>
          <Text style={styles.shipmentRoute}>
            {selectedShipment.origin} → {selectedShipment.destination}
          </Text>
          <View style={styles.shipmentMeta}>
            <Text style={styles.shipmentStatus}>
              Status: {selectedShipment.status.replace('_', ' ')}
            </Text>
            {selectedShipment.estimatedDelivery && (
              <Text style={styles.shipmentDelivery}>
                ETA: {new Date(selectedShipment.estimatedDelivery).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  shipmentSelector: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  shipmentButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  shipmentButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  shipmentButtonActive: {
    backgroundColor: '#1E40AF',
    borderColor: '#1E40AF',
  },
  shipmentButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  shipmentButtonTextActive: {
    color: '#FFFFFF',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    margin: 16,
    borderRadius: 12,
    padding: 20,
  },
  mapText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
  },
  routeText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  openMapsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E40AF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 16,
  },
  openMapsText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  trackingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  trackingButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  trackingInfo: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  locationInfo: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  locationLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#111827',
    marginBottom: 2,
  },
  accuracyText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  speedText: {
    fontSize: 12,
    color: '#6B7280',
  },
  shipmentInfo: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  shipmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  shipmentRoute: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  shipmentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shipmentStatus: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  shipmentDelivery: {
    fontSize: 12,
    color: '#6B7280',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});