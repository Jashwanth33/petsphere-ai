import React, { createContext, useContext, useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, ActivityIndicator, StyleSheet, LogBox } from 'react-native';
import AuthNavigator from './src/navigation/AuthNavigator';
import MainNavigator from './src/navigation/MainNavigator';

// Suppress non-critical warnings for production
LogBox.ignoreLogs(['Remote debugger']);

export const AuthContext = createContext(null);

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🐾</Text>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorText}>Please restart the app</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const savedToken = await AsyncStorage.getItem('petsphere_token');
      const savedUser = await AsyncStorage.getItem('petsphere_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error('Failed to load token:', e);
    }
    setLoading(false);
  };

  const login = async (userData, authToken) => {
    try {
      await AsyncStorage.setItem('petsphere_token', authToken);
      await AsyncStorage.setItem('petsphere_user', JSON.stringify(userData));
      setToken(authToken);
      setUser(userData);
    } catch (e) {
      console.error('Login error:', e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('petsphere_token');
      await AsyncStorage.removeItem('petsphere_user');
      setToken(null);
      setUser(null);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const deleteAccount = async () => {
    try {
      await AsyncStorage.multiRemove(['petsphere_token', 'petsphere_user']);
      setToken(null);
      setUser(null);
    } catch (e) {
      console.error('Delete error:', e);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading PetSphere...</Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <AuthContext.Provider value={{ user, token, login, logout, deleteAccount }}>
        <NavigationContainer>
          {token ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
      </AuthContext.Provider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  loadingText: { marginTop: 12, color: '#6B7280', fontSize: 14 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 24 },
  errorEmoji: { fontSize: 64, marginBottom: 16 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  errorText: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
});
