/**
 * Fityra Root Layout
 * Configures SafeAreaProvider, AppStateProvider, and Stack Navigation.
 */

import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStateProvider } from '../src/context/AppStateContext';
import colors from '../src/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: colors.background,
            },
            headerTintColor: colors.textPrimary,
            headerTitleStyle: {
              fontWeight: '600',
            },
            contentStyle: {
              backgroundColor: colors.background,
            },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="exercise-detail"
            options={{
              presentation: 'modal',
              title: 'Exercise Details',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="workout-preview"
            options={{
              presentation: 'modal',
              title: 'Workout Player',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="food-log-modal"
            options={{
              presentation: 'modal',
              title: 'Log Nutrition',
              headerShown: true,
            }}
          />
          <Stack.Screen
            name="photo-log-modal"
            options={{
              presentation: 'modal',
              title: 'Photo Food Estimation',
              headerShown: true,
            }}
          />
        </Stack>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
