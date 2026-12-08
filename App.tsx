import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  ImageBackground,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initializeDatabase } from './src/database/database';
import AppNavigator from './src/navigation/AppNavigator';
import { seedSampleHabits } from './src/services/HabitService';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [startupError, setStartupError] = useState('');

  useEffect(() => {
    const prepareApp = async () => {
      try {
        initializeDatabase();
        await seedSampleHabits();
      } catch (error) {
        console.error(
          'Failed to initialize application:',
          error
        );

        setStartupError(
          'The local database could not be initialized.'
        );
      } finally {
        setIsReady(true);
      }
    };

    prepareApp();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />

        <ActivityIndicator size="large" color="#8B5CF6" />

        <Text style={styles.loadingText}>
          Preparing Habit Tracker...
        </Text>
      </View>
    );
  }

  if (startupError) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />

        <Text style={styles.errorTitle}>
          Something went wrong
        </Text>

        <Text style={styles.errorText}>{startupError}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 15,
    marginTop: 14,
  },
  errorTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '700',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
});