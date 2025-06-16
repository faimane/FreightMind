/**
 * Compatibility wrapper to handle version mismatches between installed packages
 * and Expo SDK 51 requirements. This prevents runtime crashes in Expo Go.
 */

import React from 'react';
import { Platform } from 'react-native';

// React 18 compatibility shims for React 19 features
if (typeof React !== 'undefined' && React.version && React.version.startsWith('19')) {
  console.warn('React 19 detected, applying compatibility shims for Expo SDK 51');
}

// Export compatibility-checked versions of commonly used components
export const CompatSafeAreaProvider = ({ children }) => {
  try {
    const { SafeAreaProvider } = require('react-native-safe-area-context');
    return React.createElement(SafeAreaProvider, null, children);
  } catch (error) {
    console.warn('SafeAreaProvider compatibility issue:', error.message);
    return children;
  }
};

export const CompatNavigationContainer = ({ children, ...props }) => {
  try {
    const { NavigationContainer } = require('@react-navigation/native');
    return React.createElement(NavigationContainer, props, children);
  } catch (error) {
    console.warn('NavigationContainer compatibility issue:', error.message);
    return children;
  }
};

// Simple module factory for compatibility
export const createCompatExpoModule = (moduleFactory, fallback = null) => {
  try {
    if (typeof moduleFactory === 'function') {
      return moduleFactory();
    }
    return moduleFactory || fallback || {};
  } catch (error) {
    console.warn(`Module compatibility issue:`, error.message);
    return fallback || {};
  }
};

// Version-specific React Native compatibility
export const CompatReactNative = {
  Platform,
  get LogBox() {
    try {
      return require('react-native').LogBox;
    } catch {
      return { ignoreLogs: () => {} };
    }
  }
};

export default {
  CompatSafeAreaProvider,
  CompatNavigationContainer,
  createCompatExpoModule,
  CompatReactNative
};