import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../services/auth';

// Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ShipmentDetailsScreen from '../screens/ShipmentDetailsScreen';
import LiveTrackingScreen from '../screens/LiveTrackingScreen';
import UploadPODScreen from '../screens/UploadPODScreen';
import DocumentsScreen from '../screens/DocumentsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1E40AF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="DashboardMain" 
        component={DashboardScreen} 
        options={{ title: 'Dashboard' }}
      />
      <Stack.Screen 
        name="ShipmentDetails" 
        component={ShipmentDetailsScreen} 
        options={{ title: 'Shipment Details' }}
      />
      <Stack.Screen 
        name="UploadPOD" 
        component={UploadPODScreen} 
        options={{ title: 'Upload POD' }}
      />
    </Stack.Navigator>
  );
}

function MainDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerStyle: {
          backgroundColor: '#f8f9fa',
        },
        drawerActiveTintColor: '#1E40AF',
        drawerInactiveTintColor: '#6b7280',
        headerStyle: {
          backgroundColor: '#1E40AF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Drawer.Screen 
        name="Dashboard" 
        component={DashboardStack}
        options={{
          drawerLabel: 'Dashboard',
          headerShown: false,
        }}
      />
      <Drawer.Screen 
        name="LiveTracking" 
        component={LiveTrackingScreen}
        options={{
          drawerLabel: 'Live Tracking',
          title: 'GPS Tracking',
        }}
      />
      <Drawer.Screen 
        name="Documents" 
        component={DocumentsScreen}
        options={{
          drawerLabel: 'Documents',
          headerShown: false,
        }}
      />
      <Drawer.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{
          drawerLabel: 'Settings',
          headerShown: false,
        }}
      />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // You could return a loading screen here
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={MainDrawer} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
