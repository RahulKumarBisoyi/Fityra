/**
 * Fityra Profile Screen
 * Sections: Personal profile, calculated BMI & body metrics, goals & preferences,
 * daily nutrition targets, reminder settings, and privacy isolation.
 */

import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useAppState } from '../../src/context/AppStateContext';
import { calculateBMI } from '../../src/modules/nutrition/nutritionEngine';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import spacing from '../../src/theme/spacing';
import borderRadius from '../../src/theme/borderRadius';
import shadows from '../../src/theme/shadows';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    userProfile,
    onboardingData,
    energyTargets,
    resetOnboarding,
  } = useAppState();

  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [mealReminders, setMealReminders] = useState(false);

  const bmiData = useMemo(() => {
    const weight = Number(onboardingData.currentWeightKg) || 0;
    const height = Number(onboardingData.heightCm) || 0;
    const age = Number(onboardingData.age) || 25;
    return calculateBMI(weight, height, age);
  }, [onboardingData.currentWeightKg, onboardingData.heightCm, onboardingData.age]);

  const handleResetSession = () => {
    Alert.alert(
      'Reset Local Session',
      'This will reset your local profile, timetable, and diary history, returning to the Welcome screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetOnboarding();
            router.replace('/welcome');
          },
        },
      ]
    );
  };

  const goalLabels = {
    weight_loss: 'Weight Loss (Sustainable)',
    weight_maintenance: 'Weight Maintenance',
    general_fitness: 'General Fitness & Energy',
  };

  const isUnder18 = Number(onboardingData.age) > 0 && Number(onboardingData.age) < 18;

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Account & Settings</Text>
        <Badge label="Client-Only Mode" variant="secondary" size="sm" />
      </View>

      {/* Personal Profile Section */}
      <Card variant="elevated" padding="lg" style={styles.profileCard}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {userProfile.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'F'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{userProfile.displayName || 'Rahul'}</Text>
            <Text style={styles.userEmail}>{userProfile.email || 'Local User'}</Text>
            <Badge label="Local Storage Session" variant="muted" size="sm" style={styles.userBadge} />
          </View>
        </View>
      </Card>

      {/* Under-18 Growth Safeguard Banner (if applicable) */}
      {isUnder18 && (
        <Card variant="standard" padding="md" style={styles.pediatricCard}>
          <View style={styles.pediatricHeader}>
            <Ionicons name="shield-checkmark" size={18} color={colors.primaryDark} />
            <Text style={styles.pediatricTitle}>Adolescent Growth Safeguard Active</Text>
          </View>
          <Text style={styles.pediatricText}>
            Because you are under 18, Fityra does not impose restrictive weight-loss calorie deficits. Calorie targets are set to maintenance to support healthy growth and development.
          </Text>
        </Card>
      )}

      {/* Clinical BMI & Body Metrics */}
      <SectionHeader title="Body Composition & BMI" />
      <Card variant="standard" padding="md" style={styles.sectionCard}>
        <View style={styles.bmiTopRow}>
          <View>
            <Text style={styles.bmiValue}>{bmiData.bmi ? bmiData.bmi : '—'}</Text>
            <Text style={styles.bmiLabel}>Body Mass Index (BMI)</Text>
          </View>
          {bmiData.category && (
            <Badge
              label={bmiData.category}
              variant={bmiData.category === 'Normal weight' ? 'primary' : 'secondary'}
            />
          )}
        </View>

        {/* BMI Caveat */}
        <View style={styles.bmiCaveatBox}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.bmiCaveatText}>
            {bmiData.epidemiologicalDisclaimer}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Age</Text>
          <Text style={styles.prefValue}>{onboardingData.age ? `${onboardingData.age} yrs` : 'Not set'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Height</Text>
          <Text style={styles.prefValue}>{onboardingData.heightCm ? `${onboardingData.heightCm} cm` : 'Not set'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Current Weight</Text>
          <Text style={styles.prefValue}>{onboardingData.currentWeightKg ? `${onboardingData.currentWeightKg} kg` : 'Not set'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Target Weight</Text>
          <Text style={styles.prefValue}>{onboardingData.targetWeightKg ? `${onboardingData.targetWeightKg} kg` : 'Not set'}</Text>
        </View>
      </Card>

      {/* Daily Nutrition Targets */}
      <SectionHeader title="Daily Nutrition Targets" />
      <Card variant="standard" padding="md" style={styles.sectionCard}>
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Basal Metabolic Rate (BMR)</Text>
          <Text style={styles.prefValue}>{energyTargets.bmr} kcal</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Daily Energy Expenditure (TDEE)</Text>
          <Text style={styles.prefValue}>{energyTargets.tdee} kcal</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Calorie Target Budget</Text>
          <Text style={[styles.prefValue, { color: colors.primaryDark }]}>
            {energyTargets.targetCalories} kcal / day
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Protein Target</Text>
          <Text style={[styles.prefValue, { color: colors.secondaryDark }]}>
            {energyTargets.targetProteinGrams} g / day ({energyTargets.proteinGramsPerKg} g/kg)
          </Text>
        </View>
      </Card>

      {/* Goal & Preferences */}
      <SectionHeader title="Goals & Nutrition Preferences" />
      <Card variant="standard" padding="md" style={styles.sectionCard}>
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Primary Goal</Text>
          <Text style={styles.prefValue}>
            {goalLabels[onboardingData.goal] || 'General Fitness'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Dietary Preference</Text>
          <Text style={[styles.prefValue, { textTransform: 'capitalize' }]}>
            {onboardingData.foodPreference ? onboardingData.foodPreference.replace('_', ' ') : 'Vegetarian'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Workout Time</Text>
          <Text style={styles.prefValue}>{onboardingData.availableWorkoutTime || 30} mins / day</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Exercise Limitations</Text>
          <Text style={styles.prefValue}>
            {onboardingData.limitations?.length ? onboardingData.limitations.join(', ') : 'None reported'}
          </Text>
        </View>
      </Card>

      {/* Reminder Settings */}
      <SectionHeader title="Notification & Reminders" />
      <Card variant="standard" padding="md" style={styles.sectionCard}>
        <View style={styles.switchRow}>
          <View style={styles.switchTextCol}>
            <Text style={styles.switchTitle}>Workout Reminders</Text>
            <Text style={styles.switchSubtitle}>Daily notification to complete your routine</Text>
          </View>
          <Switch
            value={workoutReminders}
            onValueChange={setWorkoutReminders}
            trackColor={{ false: '#E2E8F0', true: colors.primaryDark }}
            thumbColor={workoutReminders ? colors.primary : '#94A3B8'}
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.switchRow}>
          <View style={styles.switchTextCol}>
            <Text style={styles.switchTitle}>Meal Logging Alerts</Text>
            <Text style={styles.switchSubtitle}>Gentle prompt after lunch and dinner</Text>
          </View>
          <Switch
            value={mealReminders}
            onValueChange={setMealReminders}
            trackColor={{ false: '#E2E8F0', true: colors.primaryDark }}
            thumbColor={mealReminders ? colors.primary : '#94A3B8'}
          />
        </View>
      </Card>

      {/* Privacy, Security & Account Isolation */}
      <SectionHeader title="Privacy & Data Storage" />
      <Card variant="standard" padding="md" style={styles.privacyCard}>
        <View style={styles.privacyHeader}>
          <Ionicons name="shield-checkmark" size={20} color={colors.primaryDark} />
          <Text style={styles.privacyTitle}>Local Data Isolation</Text>
        </View>
        <Text style={styles.privacyDescription}>
          All profile metrics, food logs, and workout history are stored exclusively on your device via encrypted local storage.
        </Text>
      </Card>

      {/* Profile Actions */}
      <View style={styles.actionContainer}>
        <Button
          title="Update Profile & Onboarding"
          onPress={() => router.push('/onboarding')}
          variant="outline"
          size="md"
          style={styles.actionBtn}
        />
        <Button
          title="Reset Local Session"
          onPress={handleResetSession}
          variant="ghost"
          size="md"
          textStyle={{ color: colors.error }}
          style={styles.actionBtn}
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
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarInitials: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  userEmail: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  userBadge: {
    marginTop: spacing.xs,
  },
  pediatricCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginBottom: spacing.md,
  },
  pediatricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  pediatricTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  pediatricText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.md,
  },
  bmiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  bmiValue: {
    fontSize: 28,
    fontWeight: typography.weights.heavy,
    color: colors.primaryDark,
  },
  bmiLabel: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  bmiCaveatBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  bmiCaveatText: {
    flex: 1,
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
    lineHeight: 14,
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  prefLabel: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
  },
  prefValue: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  switchTextCol: {
    flex: 1,
    marginRight: spacing.md,
  },
  switchTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  switchSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  privacyCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginBottom: spacing.xl,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  privacyTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  privacyDescription: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  actionContainer: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionBtn: {
    width: '100%',
  },
});
