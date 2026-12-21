/**
 * Fityra Entry Screen
 * Directs navigation to Welcome/Onboarding or Tabs.
 */

import React from 'react';
import { Redirect } from 'expo-router';
import { useAppState } from '../src/context/AppStateContext';

export default function Index() {
  const { hasCompletedOnboarding } = useAppState();

  if (hasCompletedOnboarding) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/welcome" />;
}
