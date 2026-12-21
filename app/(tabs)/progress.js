/**
 * Fityra Progress Screen
 * Bright, transparent progress hub with verified weight tracking, BMI calculations,
 * streak metrics, and moving trends.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { StatTile } from '../../src/components/ui/StatTile';
import { useAppState } from '../../src/context/AppStateContext';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import spacing from '../../src/theme/spacing';
import borderRadius from '../../src/theme/borderRadius';
import shadows from '../../src/theme/shadows';

export default function ProgressScreen() {
  const { onboardingData, weighIns, streaks, logWeighIn } = useAppState();

  const [isLoggingWeight, setIsLoggingWeight] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startWeight = Number(onboardingData.currentWeightKg) || (weighIns.length > 0 ? weighIns[weighIns.length - 1].weightKg : null);
  const currentWeight = weighIns.length > 0 ? weighIns[0].weightKg : (Number(onboardingData.currentWeightKg) || null);
  const targetWeight = Number(onboardingData.targetWeightKg) || null;

  const weightChange = startWeight && currentWeight ? (currentWeight - startWeight).toFixed(1) : null;

  const handleSaveWeighIn = async () => {
    const val = parseFloat(newWeightInput.trim());
    if (isNaN(val) || val < 30 || val > 300) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight between 30 and 300 kg.');
      return;
    }

    setIsSubmitting(true);
    try {
      await logWeighIn(val);
      setNewWeightInput('');
      setIsLoggingWeight(false);
      Alert.alert('Weigh-In Saved', `Recorded ${val} kg to your progress history.`);
    } catch {
      Alert.alert('Error', 'Could not save weigh-in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Weight tracking & workout volume</Text>
        </View>
        <Button
          title={isLoggingWeight ? 'Close' : '+ Log Weight'}
          onPress={() => setIsLoggingWeight(!isLoggingWeight)}
          variant={isLoggingWeight ? 'ghost' : 'outline'}
          size="sm"
        />
      </View>

      {/* Log Weight Inline Form */}
      {isLoggingWeight && (
        <Card variant="elevated" padding="md" style={styles.logWeightCard}>
          <Text style={styles.logWeightTitle}>{"Record Today's Weigh-In"}</Text>
          <Text style={styles.logWeightSubtitle}>
            Weigh yourself under consistent conditions (e.g. morning after waking).
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.weightInput}
              placeholder="e.g. 72.5"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              value={newWeightInput}
              onChangeText={setNewWeightInput}
              maxLength={5}
            />
            <Text style={styles.unitLabel}>kg</Text>
            <Button
              title="Save"
              onPress={handleSaveWeighIn}
              variant="primary"
              size="md"
              loading={isSubmitting}
              style={styles.saveWeightBtn}
            />
          </View>
        </Card>
      )}

      {/* Weight Progress Section */}
      <SectionHeader
        title="Weight Management"
        subtitle="Long-term trend tracking"
        actionLabel={isLoggingWeight ? undefined : '+ Record'}
        onAction={() => setIsLoggingWeight(true)}
      />

      <View style={styles.weightTilesRow}>
        <StatTile
          label="Current Weight"
          value={currentWeight || '—'}
          unit="kg"
          subtitle={weightChange ? `${weightChange > 0 ? '+' : ''}${weightChange} kg net` : 'Self-reported'}
          accentColor={colors.primaryDark}
        />
        <View style={{ width: spacing.sm }} />
        <StatTile
          label="Target Weight"
          value={targetWeight || '—'}
          unit="kg"
          subtitle={startWeight && targetWeight ? `${Math.abs(currentWeight - targetWeight).toFixed(1)} kg to goal` : 'Target goal'}
          accentColor={colors.secondary}
        />
      </View>

      {/* Weigh-in Records List */}
      {weighIns.length > 0 ? (
        <View style={styles.weighInList}>
          {weighIns.map((item) => (
            <Card key={item.id} variant="standard" padding="md" style={styles.weighInCard}>
              <View style={styles.weighInRow}>
                <View style={styles.weighInIcon}>
                  <Ionicons name="scale-outline" size={20} color={colors.primaryDark} />
                </View>
                <View style={styles.weighInInfo}>
                  <Text style={styles.weighInDate}>{item.date}</Text>
                  <Text style={styles.weighInBmi}>Calculated BMI: {item.bmi || '—'}</Text>
                </View>
                <Text style={styles.weighInValue}>{item.weightKg} kg</Text>
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <EmptyState
            icon={<Ionicons name="scale-outline" size={36} color={colors.textMuted} />}
            title="No Weigh-Ins Recorded Yet"
            description="Log your first weigh-in to begin charting your moving trend."
            actionLabel="+ Record Weigh-In"
            onAction={() => setIsLoggingWeight(true)}
          />
        </View>
      )}

      {/* Habit Consistency & Streaks */}
      <SectionHeader
        title="Workout Consistency"
        subtitle="Verified streaks & volume"
      />

      <View style={styles.consistencyTilesRow}>
        <StatTile
          label="Current Streak"
          value={streaks.currentStreak || 0}
          unit="days"
          subtitle={`Best: ${streaks.longestStreak || 0} days`}
          accentColor="#EA580C"
        />
        <View style={{ width: spacing.sm }} />
        <StatTile
          label="Workouts Completed"
          value={streaks.totalWorkoutsCompleted || 0}
          unit="sessions"
          subtitle={`${streaks.totalWorkoutMinutes || 0} mins trained`}
          accentColor={colors.primaryDark}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.md,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.titleLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  logWeightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  logWeightTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  logWeightSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  weightInput: {
    flex: 1,
    height: 48,
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    color: colors.textPrimary,
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.md,
  },
  unitLabel: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  saveWeightBtn: {
    paddingHorizontal: spacing.lg,
  },
  weightTilesRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  weighInList: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  weighInCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  weighInRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weighInIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  weighInInfo: {
    flex: 1,
  },
  weighInDate: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  weighInBmi: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  weighInValue: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  emptyContainer: {
    marginBottom: spacing.lg,
  },
  consistencyTilesRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
});
