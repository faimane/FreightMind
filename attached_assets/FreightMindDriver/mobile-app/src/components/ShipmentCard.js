import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../styles/colors';

export default function ShipmentCard({ shipment, onPress }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'in_transit': return colors.warning;
      case 'delivered': return colors.success;
      case 'pending': return colors.gray;
      default: return colors.gray;
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(shipment)}>
      <View style={styles.header}>
        <Text style={styles.shipmentId}>#{shipment.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(shipment.status) }]}>
          <Text style={styles.statusText}>{shipment.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <Text style={styles.routeLabel}>FROM</Text>
          <Text style={styles.routeLocation} numberOfLines={2}>
            {shipment.origin}
          </Text>
        </View>
        <Text style={styles.routeArrow}>→</Text>
        <View style={styles.routePoint}>
          <Text style={styles.routeLabel}>TO</Text>
          <Text style={styles.routeLocation} numberOfLines={2}>
            {shipment.destination}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.etaContainer}>
          <Text style={styles.etaLabel}>ETA:</Text>
          <Text style={styles.etaValue}>{formatDate(shipment.eta)}</Text>
        </View>
        {shipment.customer && (
          <Text style={styles.customer}>{shipment.customer}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  shipmentId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.darkGray,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 10,
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  routePoint: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 10,
    color: colors.gray,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  routeLocation: {
    fontSize: 14,
    color: colors.darkGray,
    fontWeight: '600',
  },
  routeArrow: {
    fontSize: 20,
    color: colors.primary,
    marginHorizontal: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  etaLabel: {
    fontSize: 12,
    color: colors.gray,
    marginRight: 6,
  },
  etaValue: {
    fontSize: 12,
    color: colors.darkGray,
    fontWeight: '600',
  },
  customer: {
    fontSize: 12,
    color: colors.gray,
    fontStyle: 'italic',
  },
});
