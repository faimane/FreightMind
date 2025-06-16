import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { apiService } from '../services/api';

export default function DashboardScreen({ navigation }) {
  const [shipments, setShipments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const { location, isTracking, startTracking, stopTracking } = useLocation();

  useEffect(() => {
    loadShipments();
  }, []);

  const loadShipments = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getShipments();
      setShipments(data);
    } catch (error) {
      console.error('Failed to load shipments:', error);
      Alert.alert('Error', 'Failed to load shipments. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadShipments();
    setRefreshing(false);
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

  const handleTrackingToggle = async () => {
    if (isTracking) {
      stopTracking();
    } else {
      const activeShipment = shipments.find(s => s.status === 'in_transit');
      if (activeShipment) {
        await startTracking(activeShipment.id);
      } else {
        Alert.alert('No Active Shipment', 'You need an active shipment to start tracking.');
      }
    }
  };

  const renderShipmentCard = (shipment) => (
    <TouchableOpacity
      key={shipment.id}
      style={styles.shipmentCard}
      onPress={() => navigation.navigate('ShipmentDetails', { shipmentId: shipment.id })}
    >
      <View style={styles.shipmentHeader}>
        <Text style={styles.shipmentId}>{shipment.shipmentId}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(shipment.status) }]}>
          <Text style={styles.statusText}>{getStatusText(shipment.status)}</Text>
        </View>
      </View>
      
      <View style={styles.shipmentDetails}>
        <View style={styles.routeContainer}>
          <Ionicons name="location-outline" size={16} color="#6B7280" />
          <Text style={styles.routeText}>{shipment.origin}</Text>
        </View>
        <Ionicons name="arrow-down" size={16} color="#6B7280" style={styles.arrowIcon} />
        <View style={styles.routeContainer}>
          <Ionicons name="flag-outline" size={16} color="#6B7280" />
          <Text style={styles.routeText}>{shipment.destination}</Text>
        </View>
      </View>

      {shipment.estimatedDelivery && (
        <View style={styles.deliveryInfo}>
          <Ionicons name="time-outline" size={16} color="#6B7280" />
          <Text style={styles.deliveryText}>
            Est. Delivery: {new Date(shipment.estimatedDelivery).toLocaleDateString()}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderStats = () => {
    const assigned = shipments.filter(s => s.status === 'assigned').length;
    const inTransit = shipments.filter(s => s.status === 'in_transit').length;
    const delivered = shipments.filter(s => s.status === 'delivered').length;

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{assigned}</Text>
          <Text style={styles.statLabel}>Assigned</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{inTransit}</Text>
          <Text style={styles.statLabel}>In Transit</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{delivered}</Text>
          <Text style={styles.statLabel}>Delivered</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.welcomeText}>
            Welcome back, {user?.firstName || 'Driver'}!
          </Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </View>

        {renderStats()}

        <View style={styles.quickActions}>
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

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('ProofOfDelivery')}
          >
            <Ionicons name="camera" size={24} color="#1E40AF" />
            <Text style={styles.actionButtonText}>Upload POD</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Shipments</Text>
          
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading shipments...</Text>
            </View>
          ) : shipments.length > 0 ? (
            shipments.map(renderShipmentCard)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>No shipments assigned</Text>
              <Text style={styles.emptySubtext}>
                You currently have no active shipments
              </Text>
            </View>
          )}
        </View>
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
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 16,
    color: '#6B7280',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E40AF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  trackingButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  trackingButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  actionButtonText: {
    color: '#1E40AF',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  shipmentCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  shipmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  shipmentId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  shipmentDetails: {
    marginBottom: 12,
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  routeText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  arrowIcon: {
    alignSelf: 'center',
    marginLeft: 24,
    marginBottom: 4,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deliveryText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9CA3AF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});