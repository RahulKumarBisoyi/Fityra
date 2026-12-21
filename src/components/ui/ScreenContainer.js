/**
 * Fityra UI Component — ScreenContainer
 * Ensures consistent Android safe areas, scroll containment, and status bar styling.
 */

import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import colors from '../../theme/colors';
import spacing from '../../theme/spacing';

export function ScreenContainer({
  children,
  scrollable = true,
  style,
  contentContainerStyle,
  edges = ['top', 'left', 'right'],
}) {
  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, style]}>
      <StatusBar style="dark" backgroundColor={colors.background} />
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fixedContainer, contentContainerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 84,
  },
  fixedContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: 84,
  },
});

export default ScreenContainer;
