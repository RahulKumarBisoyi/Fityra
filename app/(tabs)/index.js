/**
 * Fityra Dashboard (Home Screen)
 * Bright, clean, visual-first fitness overview with green-and-white theme.
 * Displays one prominent workout action, compact daily progress, and clear food logging.
 */

import React, { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useAppState } from '../../src/context/AppStateContext';
import { getTodayDateString } from '../../src/modules/nutrition/foodDiaryEngine';
import { getRecommendedRoutine } from '../../src/modules/workouts/workoutEngine';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import spacing from '../../src/theme/spacing';
import borderRadius from '../../src/theme/borderRadius';
import shadows from '../../src/theme/shadows';

export default function DashboardScreen() {
  const router = useRouter();
  const {
    userProfile,
    onboardingData,
    hasCompletedOnboarding,
    energyTargets,
    todayDiary,
    workoutHistory,
    streaks,
    mealTimetable,
  } = useAppState();

  const todayStr = getTodayDateString();

  // Recommended routine derived deterministically from limitations and schedule
  const recommendedRoutine = useMemo(() => {
    return getRecommendedRoutine({
      availableMinutes: Number(onboardingData.availableWorkoutTime) || 30,
      fitnessLevel: onboardingData.fitnessExperience || 'beginner',
      limitations: onboardingData.limitations || [],
      goal: onboardingData.goal || 'weight_loss',
      previousWorkoutsCount: workoutHistory.length,
    });
  }, [
    onboardingData.availableWorkoutTime,
    onboardingData.fitnessExperience,
    onboardingData.limitations,
    onboardingData.goal,
    workoutHistory.length,
  ]);

  // Today's workout activity (sum of exercise calories burned today)
  const todayWorkoutStats = useMemo(() => {
    const todayWorkouts = workoutHistory.filter((w) => w.date === todayStr);
    const caloriesBurned = todayWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const minutesExercised = todayWorkouts.reduce((sum, w) => sum + (w.durationMinutes || 0), 0);
    return {
      count: todayWorkouts.length,
      caloriesBurned,
      minutesExercised,
    };
  }, [workoutHistory, todayStr]);

  // Daily energy & protein metrics
  const targetCalories = energyTargets.targetCalories || 2000;
  const consumedCalories = todayDiary.totalCalories || 0;
  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const calorieProgress = targetCalories > 0 ? Math.min(1, consumedCalories / targetCalories) : 0;

  const targetProtein = energyTargets.targetProteinGrams || 110;
  const consumedProtein = todayDiary.totalProtein || 0;
  const proteinProgress = targetProtein > 0 ? Math.min(1, consumedProtein / targetProtein) : 0;

  // Day name for meal preview
  const dayName = useMemo(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  }, []);

  const todayPlannedMeals = mealTimetable?.days?.[dayName] || (mealTimetable ? mealTimetable[dayName] : null);

  const goalLabels = {
    weight_loss: 'Weight Loss',
    weight_maintenance: 'Maintenance',
    general_fitness: 'Fitness',
  };

  const handleOpenExercise = (exerciseId) => {
    router.push({
      pathname: '/exercise-detail',
      params: { id: exerciseId },
    });
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Top Header with Greeting & Streak Indicator */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingText}>Welcome back,</Text>
          <Text style={styles.userName}>{userProfile.displayName || 'Fitness Explorer'}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={16} color="#EA580C" />
            <Text style={styles.streakText}>{streaks.currentStreak || 0}d streak</Text>
          </View>
          {!hasCompletedOnboarding && (
            <Pressable onPress={() => router.push('/onboarding')} style={styles.setupChip}>
              <Text style={styles.setupChipText}>Set Profile</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Primary Action Hero: Today's Workout Card */}
      <Card variant="elevated" padding="lg" style={styles.heroWorkoutCard}>
        <View style={styles.workoutHeaderRow}>
          <View style={styles.workoutTagRow}>
            <Badge label="Today's Session" variant="primary" size="sm" />
            <Badge label={`${recommendedRoutine.estimatedMinutes} mins`} variant="secondary" size="sm" />
            <Badge label={recommendedRoutine.difficulty} variant="muted" size="sm" />
          </View>
        </View>

        <Text style={styles.workoutTitle}>{recommendedRoutine.title}</Text>
        <Text style={styles.workoutMeta}>
          {recommendedRoutine.exercises?.length || 4} targeted movements • Bodyweight
        </Text>

        {/* Tappable Exercise Chips to view Form & 2D Muscle Chart */}
        <View style={styles.exerciseChipsRow}>
          {(recommendedRoutine.exercises || []).map((ex) => (
            <Pressable
              key={ex.id}
              onPress={() => handleOpenExercise(ex.id)}
              style={styles.exerciseChip}
            >
              <Text style={styles.exerciseChipText}>{ex.name}</Text>
              <Ionicons name="chevron-forward" size={12} color={colors.primaryDark} />
            </Pressable>
          ))}
        </View>

        {/* ONE Prominent Primary Action */}
        <Button
          title="Start Workout"
          onPress={() => router.push('/workout-preview')}
          variant="primary"
          size="lg"
          icon={<Ionicons name="play" size={20} color="#FFFFFF" />}
          style={styles.startWorkoutBtn}
        />
      </Card>

      {/* Daily Progress: Nutrition & Active Energy */}
      <Card variant="standard" padding="lg" style={styles.progressCard}>
        <View style={styles.progressCardHeader}>
          <Text style={styles.sectionTitle}>Daily Nutrition</Text>
          <Pressable onPress={() => router.push('/(tabs)/nutrition')} hitSlop={8}>
            <Text style={styles.linkText}>View Diary →</Text>
          </Pressable>
        </View>

        {/* Calories Progress */}
        <View style={styles.metricRow}>
          <View style={styles.metricInfo}>
            <Text style={styles.metricName}>Calories</Text>
            <Text style={styles.metricValues}>
              <Text style={styles.boldVal}>{consumedCalories}</Text>
              <Text style={styles.targetVal}> / {targetCalories} kcal</Text>
            </Text>
          </View>
          <ProgressBar progress={calorieProgress} color={colors.primary} height={8} />
          <View style={styles.subMetricRow}>
            <Text style={styles.subLabel}>{remainingCalories} kcal left</Text>
            <Text style={styles.subPercent}>{Math.round(calorieProgress * 100)}%</Text>
          </View>
        </View>

        {/* Protein Progress */}
        <View style={[styles.metricRow, { marginTop: spacing.md }]}>
          <View style={styles.metricInfo}>
            <Text style={styles.metricName}>Protein</Text>
            <Text style={styles.metricValues}>
              <Text style={styles.boldVal}>{consumedProtein}g</Text>
              <Text style={styles.targetVal}> / {targetProtein}g</Text>
            </Text>
          </View>
          <ProgressBar progress={proteinProgress} color={colors.secondary} height={8} />
          <View style={styles.subMetricRow}>
            <Text style={styles.subLabel}>Target: {targetProtein}g</Text>
            <Text style={styles.subPercent}>{Math.round(proteinProgress * 100)}%</Text>
          </View>
        </View>

        {/* Active Exercise Energy Burn */}
        <View style={styles.burnBanner}>
          <Ionicons name="flame" size={18} color="#EA580C" />
          <Text style={styles.burnText}>
            Active Burn: <Text style={{ fontWeight: '700' }}>{todayWorkoutStats.caloriesBurned} kcal</Text>
            {todayWorkoutStats.minutesExercised > 0 ? ` (${todayWorkoutStats.minutesExercised} mins active)` : ''}
          </Text>
        </View>

        {/* Clearly Visible Log Food Action */}
        <View style={styles.nutritionActionsRow}>
          <Button
            title="+ Log Food"
            onPress={() => router.push('/food-log-modal')}
            variant="outline"
            size="md"
            icon={<Ionicons name="add" size={18} color={colors.primaryDark} />}
            style={styles.logFoodBtn}
          />
          <Button
            title="📷 Photo"
            onPress={() => router.push('/photo-log-modal')}
            variant="ghost"
            size="md"
            style={styles.photoLogBtn}
          />
        </View>
      </Card>

      {/* Today's Meals Snapshot (if available) */}
      {todayPlannedMeals && (
        <>
          <SectionHeader
            title={`Meals for ${dayName}`}
            actionLabel="Week Plan"
            onAction={() => router.push('/(tabs)/nutrition')}
          />
          <Card variant="standard" padding="md" style={styles.mealsCard}>
            {todayPlannedMeals.breakfast && (
              <View style={styles.mealRow}>
                <View style={styles.mealIconCircle}>
                  <Ionicons name="sunny-outline" size={16} color={colors.primaryDark} />
                </View>
                <View style={styles.mealTextCol}>
                  <Text style={styles.mealCategory}>Breakfast</Text>
                  <Text style={styles.mealItemsText} numberOfLines={1}>
                    {todayPlannedMeals.breakfast.items?.map((i) => i.name || i.food?.name).join(', ')}
                  </Text>
                </View>
                <Text style={styles.mealCaloriesText}>
                  {todayPlannedMeals.breakfast.calories || todayPlannedMeals.breakfast.totals?.calories || 0} kcal
                </Text>
              </View>
            )}

            {todayPlannedMeals.lunch && (
              <View style={[styles.mealRow, styles.mealRowBorder]}>
                <View style={styles.mealIconCircle}>
                  <Ionicons name="restaurant-outline" size={16} color={colors.primaryDark} />
                </View>
                <View style={styles.mealTextCol}>
                  <Text style={styles.mealCategory}>Lunch</Text>
                  <Text style={styles.mealItemsText} numberOfLines={1}>
                    {todayPlannedMeals.lunch.items?.map((i) => i.name || i.food?.name).join(', ')}
                  </Text>
                </View>
                <Text style={styles.mealCaloriesText}>
                  {todayPlannedMeals.lunch.calories || todayPlannedMeals.lunch.totals?.calories || 0} kcal
                </Text>
              </View>
            )}

            {todayPlannedMeals.dinner && (
              <View style={[styles.mealRow, styles.mealRowBorder]}>
                <View style={styles.mealIconCircle}>
                  <Ionicons name="moon-outline" size={16} color={colors.primaryDark} />
                </View>
                <View style={styles.mealTextCol}>
                  <Text style={styles.mealCategory}>Dinner</Text>
                  <Text style={styles.mealItemsText} numberOfLines={1}>
                    {todayPlannedMeals.dinner.items?.map((i) => i.name || i.food?.name).join(', ')}
                  </Text>
                </View>
                <Text style={styles.mealCaloriesText}>
                  {todayPlannedMeals.dinner.calories || todayPlannedMeals.dinner.totals?.calories || 0} kcal
                </Text>
              </View>
            )}
          </Card>
        </>
      )}

      {/* Weight Progress at a Glance */}
      <SectionHeader
        title="Weight & Goal"
        actionLabel="Trends"
        onAction={() => router.push('/(tabs)/progress')}
      />

      <Card variant="standard" padding="md" style={styles.weightCard}>
        <View style={styles.weightRow}>
          <View style={styles.weightBlock}>
            <Text style={styles.weightLabel}>Current</Text>
            <Text style={styles.weightValue}>
              {onboardingData.currentWeightKg || '—'} <Text style={styles.weightUnit}>kg</Text>
            </Text>
          </View>

          <View style={styles.weightDivider} />

          <View style={styles.weightBlock}>
            <Text style={styles.weightLabel}>Target</Text>
            <Text style={styles.weightValue}>
              {onboardingData.targetWeightKg || '—'} <Text style={styles.weightUnit}>kg</Text>
            </Text>
          </View>

          <View style={styles.weightDivider} />

          <View style={styles.weightBlock}>
            <Text style={styles.weightLabel}>Goal</Text>
            <Text style={styles.goalText}>
              {goalLabels[onboardingData.goal] || 'Fitness'}
            </Text>
          </View>
        </View>
      </Card>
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
  greetingText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  userName: {
    fontSize: typography.sizes.titleLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF7ED',
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  streakText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
    color: '#EA580C',
  },
  setupChip: {
    backgroundColor: colors.primary,
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
  },
  setupChipText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  heroWorkoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  workoutHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  workoutTagRow: {
    flexDirection: 'row',
    gap: 6,
  },
  workoutTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 4,
  },
  workoutMeta: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  exerciseChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.md,
  },
  exerciseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  exerciseChipText: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.medium,
    color: colors.primaryDark,
  },
  startWorkoutBtn: {
    marginTop: spacing.xs,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  progressCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  linkText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primaryDark,
  },
  metricRow: {
    marginBottom: spacing.xs,
  },
  metricInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  metricName: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  metricValues: {
    fontSize: typography.sizes.caption,
  },
  boldVal: {
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  targetVal: {
    color: colors.textMuted,
  },
  subMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  subLabel: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
  },
  subPercent: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  burnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  burnText: {
    fontSize: typography.sizes.caption - 1,
    color: '#C2410C',
  },
  nutritionActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  logFoodBtn: {
    flex: 2,
    borderColor: colors.primary,
  },
  photoLogBtn: {
    flex: 1,
  },
  mealsCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: spacing.md,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  mealRowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: spacing.xs,
    paddingTop: spacing.xs + 4,
  },
  mealIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  mealTextCol: {
    flex: 1,
  },
  mealCategory: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  mealItemsText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    marginTop: 1,
  },
  mealCaloriesText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  weightCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: spacing.xl,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  weightBlock: {
    alignItems: 'center',
    flex: 1,
  },
  weightLabel: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    marginBottom: 2,
  },
  weightValue: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  weightUnit: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.normal,
    color: colors.textSecondary,
  },
  goalText: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.primaryDark,
  },
  weightDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.divider,
  },
});
