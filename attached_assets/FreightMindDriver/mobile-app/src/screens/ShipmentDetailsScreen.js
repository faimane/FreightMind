import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
// Native maps replaced with linking solution to avoid bundle conflicts
import { useLocation } from '../context/LocationContext';
import { apiService } from '../services/api';

const { width } = Dimensions.get('window');

export default function ShipmentDetailsScreen({ navigation, route }) {
  const [shipment, setShipment] = useState(null);
  const [gpsHistory, setGpsHistory] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [proofOfDelivery, setProofOfDelivery] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { shipmentId } = route.params;
  const { startTracking, stopTracking, isTracking } = useLocation();

  useEffect(() => {
    loadShipmentDetails();
  }, [shipmentId]);

  const loadShipmentDetails = async () => {
    try {
      setIsLoading(true);
      const [shipmentData, gpsData, documentsData, podData] = await Promise.all([
        apiService.getShipmentDetails(shipmentId),
        apiService.getGpsHistory(shipmentId),
        apiService.getDocuments(shipmentId),
        apiService.getProofOfDelivery(shipmentId),
      ]);
      
      setShipment(shipmentData);
      setGpsHistory(gpsData || []);
      setDocuments(documentsData || []);
      setProofOfDelivery(podData);
    } catch (error) {
      console.error('Failed to load shipment details:', error);
      Alert.alert('Error', 'Failed to load shipment details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!shipment) return;

    Alert.alert(
      'Update Status',
      `Are you sure you want to mark this shipment as ${newStatus.replace('_', ' ')}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setIsUpdatingStatus(true);
              await apiService.updateShipmentStatus(shipment.id, newStatus);
              setShipment({ ...shipment, status: newStatus });
              Alert.alert('Success', 'Shipment status updated successfully!');
            } catch (error) {
              console.error('Failed to update shipment status:', error);
              Alert.alert('Error', 'Failed to update shipment status.');
            } finally {
              setIsUpdatingStatus(false);
            }
          },
        },
      ]
    );
  };

  const handleStartTracking = async () => {
    if (!shipment) return;
    await startTracking(shipment.id);
  };

  const handleOpenMaps = (latitude, longitude, label) => {
    const url = `https://maps.google.com/?q=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'assigned':
        return '#F59E0B';
      case 'in_transit':
        return '#3B82F6';
      case 'delivered':
        return '#10B981';
      case 'delayed':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'assigned':
        return 'Assigned';
      case 'in_transit':
        return 'In Transit';
      case 'delivered':
        return 'Delivered';
      case 'delayed':
        return 'Delayed';
      default:
        return 'Unknown';
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={styles.shipmentId}>{shipment?.shipmentId}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(shipment?.status) }]}>
          <Text style={styles.statusText}>{getStatusText(shipment?.status)}</Text>
        </View>
      </View>
    </View>
  );

  const renderRouteInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Route Information</Text>
      
      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <View style={styles.routeIcon}>
            <Ionicons name="location" size={20} color="#10B981" />
          </View>
          <View style={styles.routeDetails}>
            <Text style={styles.routeLabel}>Origin</Text>
            <Text style={styles.routeText}>{shipment?.origin}</Text>
            {shipment?.originAddress && (
              <Text style={styles.routeAddress}>{shipment.originAddress}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => handleOpenMaps(
              shipment?.originLat || 37.7749,
              shipment?.originLng || -122.4194,
              'Origin'
            )}
          >
            <Ionicons name="map" size={16} color="#1E40AF" />
          </TouchableOpacity>
        </View>

        <View style={styles.routeLine} />

        <View style={styles.routePoint}>
          <View style={styles.routeIcon}>
            <Ionicons name="flag" size={20} color="#EF4444" />
          </View>
          <View style={styles.routeDetails}>
            <Text style={styles.routeLabel}>Destination</Text>
            <Text style={styles.routeText}>{shipment?.destination}</Text>
            {shipment?.destinationAddress && (
              <Text style={styles.routeAddress}>{shipment.destinationAddress}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => handleOpenMaps(
              shipment?.destinationLat || 37.7849,
              shipment?.destinationLng || -122.4094,
              'Destination'
            )}
          >
            <Ionicons name="map" size={16} color="#1E40AF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderShipmentInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Shipment Information</Text>
      
      <View style={styles.infoGrid}>
        {shipment?.estimatedDelivery && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Estimated Delivery</Text>
            <Text style={styles.infoValue}>
              {new Date(shipment.estimatedDelivery).toLocaleDateString()}
            </Text>
          </View>
        )}
        
        {shipment?.cargo?.weight && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Weight</Text>
            <Text style={styles.infoValue}>{shipment.cargo.weight} kg</Text>
          </View>
        )}
        
        {shipment?.cargo?.description && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Cargo Description</Text>
            <Text style={styles.infoValue}>{shipment.cargo.description}</Text>
          </View>
        )}
        
        {shipment?.priority && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Priority</Text>
            <Text style={[styles.infoValue, { textTransform: 'capitalize' }]}>
              {shipment.priority}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderMap = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Route Map</Text>
      
      <TouchableOpacity 
        style={styles.mapContainer}
        onPress={() => {
          if (shipment) {
            const query = `${shipment.origin} to ${shipment.destination}`;
            const url = `https://maps.google.com/maps?q=${encodeURIComponent(query)}`;
            Linking.openURL(url);
          }
        }}
      >
        <View style={styles.mapPlaceholder}>
          <Ionicons name="map" size={48} color="#1E40AF" />
          <Text style={styles.mapText}>Route Overview</Text>
          {shipment && (
            <Text style={styles.routeText}>
              {shipment.origin} → {shipment.destination}
            </Text>
          )}
          <View style={styles.directionsButton}>
            <Ionicons name="navigate" size={16} color="#FFFFFF" />
            <Text style={styles.directionsText}>Open Directions</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Actions</Text>
      
      <View style={styles.actionsGrid}>
        {shipment?.status === 'assigned' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.startButton]}
            onPress={() => handleStatusUpdate('in_transit')}
            disabled={isUpdatingStatus}
          >
            <Ionicons name="play-circle" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Start Delivery</Text>
          </TouchableOpacity>
        )}

        {(shipment?.status === 'assigned' || shipment?.status === 'in_transit') && (
          <TouchableOpacity
            style={[styles.actionButton, styles.trackingButton]}
            onPress={handleStartTracking}
          >
            <Ionicons name="location" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>
              {isTracking ? 'Tracking Active' : 'Start Tracking'}
            </Text>
          </TouchableOpacity>
        )}

        {shipment?.status === 'in_transit' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.podButton]}
            onPress={() => navigation.navigate('ProofOfDelivery', { shipmentId: shipment.id })}
          >
            <Ionicons name="camera" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Upload POD</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.documentsButton]}
          onPress={() => navigation.navigate('Documents')}
        >
          <Ionicons name="document-text" size={24} color="#1E40AF" />
          <Text style={[styles.actionButtonText, { color: '#1E40AF' }]}>
            View Documents
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProofOfDelivery = () => {
    if (!proofOfDelivery) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Proof of Delivery</Text>
        
        <View style={styles.podContainer}>
          <View style={styles.podHeader}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.podTitle}>Delivery Confirmed</Text>
          </View>
          
          <View style={styles.podDetails}>
            <Text style={styles.podLabel}>Recipient: {proofOfDelivery.recipientName}</Text>
            {proofOfDelivery.recipientTitle && (
              <Text style={styles.podLabel}>Title: {proofOfDelivery.recipientTitle}</Text>
            )}
            <Text style={styles.podLabel}>
              Delivered: {new Date(proofOfDelivery.deliveredAt).toLocaleString()}
            </Text>
            {proofOfDelivery.deliveryNotes && (
              <Text style={styles.podNotes}>Notes: {proofOfDelivery.deliveryNotes}</Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading shipment details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!shipment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color="#EF4444" />
          <Text style={styles.errorTitle}>Shipment Not Found</Text>
          <Text style={styles.errorText}>
            The requested shipment could not be found.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderHeader()}
        {renderRouteInfo()}
        {renderShipmentInfo()}
        {renderMap()}
        {renderActions()}
        {renderProofOfDelivery()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shipmentId: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  routeContainer: {
    position: 'relative',
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  routeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  routeDetails: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  routeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  routeAddress: {
    fontSize: 14,
    color: '#6B7280',
  },
  mapButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  routeLine: {
    position: 'absolute',
    left: 19,
    top: 40,
    bottom: 16,
    width: 2,
    backgroundColor: '#E5E7EB',
  },
  infoGrid: {
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  mapText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  routeText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E40AF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 12,
  },
  directionsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  actionsGrid: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  startButton: {
    backgroundColor: '#10B981',
  },
  trackingButton: {
    backgroundColor: '#3B82F6',
  },
  podButton: {
    backgroundColor: '#F59E0B',
  },
  documentsButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E40AF',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  podContainer: {
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  podHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  podTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  podDetails: {
    gap: 4,
  },
  podLabel: {
    fontSize: 14,
    color: '#166534',
  },
  podNotes: {
    fontSize: 14,
    color: '#166534',
    fontStyle: 'italic',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#EF4444',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  backButton: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});