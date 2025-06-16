import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Start authenticated for demo

  useEffect(() => {
    // Simulate user data for demo
    setUser({
      id: 'demo-driver-1',
      firstName: 'John',
      lastName: 'Driver',
      email: 'john.driver@freightmind.com',
    });
  }, []);

  const login = async (credentials) => {
    try {
      setIsLoading(true);
      // Simulate login
      setUser({
        id: 'demo-driver-1',
        firstName: 'John',
        lastName: 'Driver',
        email: credentials.email || 'john.driver@freightmind.com',
      });
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};