import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../styles/colors';

const { width } = Dimensions.get('window');

export default function CustomMapView({ origin, destination, style }) {
  const openMapsApp = () => {
    const query = `${origin} to ${destination}`;
    const url = `https://maps.google.com/maps?q=${encodeURIComponent(query)}`;
    Linking.openURL(url);
  };

  return (
    <TouchableOpacity style={[styles.container, style]} onPress={openMapsApp}>
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map" size={48} color={colors.primary} />
        <Text style={styles.mapText}>Tap to Open Maps</Text>
        <Text style={styles.routeText}>Route: {origin} → {destination}</Text>
        <View style={styles.directionsButton}>
          <Ionicons name="navigate" size={16} color={colors.white} />
          <Text style={styles.directionsText}>Get Directions</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 8,
  },
  mapPlaceholder: {
    alignItems: 'center',
    padding: 20,
    justifyContent: 'center',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    height: '100%',
  },
  mapText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkGray,
    marginTop: 8,
  },
  routeText: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 4,
    textAlign: 'center',
    marginBottom: 12,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  directionsText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
});
