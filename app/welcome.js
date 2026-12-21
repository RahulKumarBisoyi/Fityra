/**
 * Fityra Welcome Screen
 * Displays brand identity, core capabilities, and entry actions without false claims.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import { Badge } from '../src/components/ui/Badge';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';

export default function WelcomeScreen() {
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = () => {
    setIsSigningIn(true);
    setTimeout(() => {
      setIsSigningIn(false);
      Alert.alert(
        'Authentication Status',
        'Milestone 1 implements the offline client architecture. Production user authentication with encrypted backend storage will arrive in Milestone 2. You can continue as a guest or start onboarding.',
        [
          { text: 'Start Onboarding', onPress: () => router.push('/onboarding') },
          { text: 'Explore Guest Shell', onPress: () => router.replace('/(tabs)') },
        ]
      );
    }, 350);
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Brand Header */}
      <View style={styles.heroSection}>
        <Badge label="Milestone 1 Architecture" variant="secondary" style={styles.badge} />
        <Text style={styles.brandTitle}>FITYRA</Text>
        <Text style={styles.heroSubtitle}>
          Sustainable fitness, structured nutrition, and honest progress tracking.
        </Text>
      </View>

      {/* Value Pillars */}
      <View style={styles.pillarsContainer}>
        <Card variant="standard" padding="md" style={styles.pillarCard}>
          <View style={styles.pillarHeader}>
            <View style={[styles.indicatorDot, { backgroundColor: colors.primary }]} />
            <Text style={styles.pillarTitle}>Guided Training</Text>
          </View>
          <Text style={styles.pillarText}>
            Form-focused bodyweight exercises, anatomical muscle targeting, and automated rest intervals.
          </Text>
        </Card>

        <Card variant="standard" padding="md" style={styles.pillarCard}>
          <View style={styles.pillarHeader}>
            <View style={[styles.indicatorDot, { backgroundColor: colors.secondary }]} />
            <Text style={styles.pillarTitle}>Transparent Nutrition</Text>
          </View>
          <Text style={styles.pillarText}>
            Deterministic calorie and protein benchmarks based on established clinical guidelines—no invented figures.
          </Text>
        </Card>

        <Card variant="standard" padding="md" style={styles.pillarCard}>
          <View style={styles.pillarHeader}>
            <View style={[styles.indicatorDot, { backgroundColor: colors.muscleHighlight }]} />
            <Text style={styles.pillarTitle}>Sustainable Progress</Text>
          </View>
          <Text style={styles.pillarText}>
            Progress is built on consistency and real feedback. We never promise rapid or unrealistic weight loss.
          </Text>
        </Card>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <Button
          title="Get Started"
          onPress={() => router.push('/onboarding')}
          variant="primary"
          size="lg"
          style={styles.primaryButton}
        />

        <Button
          title="Sign In"
          onPress={handleSignIn}
          variant="outline"
          size="md"
          loading={isSigningIn}
          style={styles.secondaryButton}
        />

        <Button
          title="Explore as Guest"
          onPress={() => router.replace('/(tabs)')}
          variant="ghost"
          size="sm"
          style={styles.guestButton}
        />
      </View>

      <Text style={styles.disclaimerText}>
        Fityra is designed for personal health optimization. Consult a medical professional before starting any intensive fitness regimen.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.xxl,
    justifyContent: 'space-between',
    minHeight: '100%',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  badge: {
    marginBottom: spacing.md,
  },
  brandTitle: {
    fontSize: typography.sizes.display,
    fontWeight: typography.weights.heavy,
    color: colors.primaryLight,
    letterSpacing: 3,
  },
  heroSubtitle: {
    fontSize: typography.sizes.bodyLg,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.bodyLg,
    marginTop: spacing.sm,
    maxWidth: 320,
  },
  pillarsContainer: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  pillarCard: {
    backgroundColor: colors.card,
  },
  pillarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  pillarTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  pillarText: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
  },
  actionSection: {
    gap: spacing.sm,
    marginTop: 'auto',
    marginBottom: spacing.md,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
  },
  guestButton: {
    alignSelf: 'center',
  },
  disclaimerText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 15,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
});
