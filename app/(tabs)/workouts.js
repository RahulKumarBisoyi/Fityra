/**
 * Fityra Workouts Screen
 * Bright, attractive routine showcase with joint limitation protection,
 * exercise catalog with 2D muscle map access, and verified workout history.
 */

import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { useAppState } from '../../src/context/AppStateContext';
import { getRecommendedRoutine } from '../../src/modules/workouts/workoutEngine';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import spacing from '../../src/theme/spacing';
import borderRadius from '../../src/theme/borderRadius';
import shadows from '../../src/theme/shadows';

export default function WorkoutsScreen() {
  const router = useRouter();
  const { onboardingData, workoutHistory } = useAppState();

  // Personalized routine derived deterministically from user's limitations and schedule
  const routine = useMemo(() => {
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

  const handleOpenExercise = (exerciseId) => {
    router.push({
      pathname: '/exercise-detail',
      params: { id: exerciseId },
    });
  };

  const hasLimitations = (onboardingData.limitations || []).length > 0;

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Workouts</Text>
          <Text style={styles.subtitle}>Daily structured movement routines</Text>
        </View>
      </View>

      {/* Routine Showcase Card */}
      <Card variant="elevated" padding="lg" style={styles.routineCard}>
        <View style={styles.routineBadgeRow}>
          <Badge label={routine.difficulty} variant="primary" size="sm" />
          <Badge label={`${routine.estimatedMinutes} Mins`} variant="secondary" size="sm" />
          {hasLimitations && (
            <Badge label="Low Joint Impact" variant="secondary" size="sm" />
          )}
        </View>

        <Text style={styles.routineTitle}>{routine.title}</Text>
        <Text style={styles.routineDescription}>{routine.description}</Text>

        <View style={styles.routineMetaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>{routine.estimatedMinutes} minutes</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="flame-outline" size={16} color="#EA580C" />
            <Text style={styles.metaText}>{routine.caloriesBurnEstimate}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="body-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>{routine.exercises?.length || 4} exercises</Text>
          </View>
        </View>

        {/* Start Workout Button */}
        <Button
          title="Start Guided Workout"
          onPress={() => router.push('/workout-preview')}
          variant="primary"
          size="lg"
          icon={<Ionicons name="play" size={20} color="#FFFFFF" />}
          style={styles.launchBtn}
        />
      </Card>

      {/* Exercise List for Today */}
      <SectionHeader
        title="Today's Exercises"
        subtitle="Tap to view form & 2D muscle chart"
      />

      <View style={styles.exerciseList}>
        {routine.exercises.map((exercise, index) => {
          const primaryList = exercise.targetMuscles?.primary || [];
          return (
            <Card
              key={exercise.id}
              variant="standard"
              padding="md"
              onPress={() => handleOpenExercise(exercise.id)}
              style={styles.exerciseCard}
            >
              <View style={styles.exerciseContentRow}>
                <View style={styles.indexCircle}>
                  <Text style={styles.indexText}>{index + 1}</Text>
                </View>

                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exercisePrescription}>
                    {exercise.defaultDurationSeconds
                      ? `${exercise.defaultDurationSeconds}s work • 15s rest`
                      : `${exercise.defaultReps} reps • 15s rest`}
                  </Text>
                  {primaryList.length > 0 && (
                    <View style={styles.targetPillRow}>
                      <View style={styles.targetPill}>
                        <View style={styles.targetDot} />
                        <Text style={styles.targetPillText}>
                          {primaryList.map((m) => String(m).replace('_', ' ')).join(', ')}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>

                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </View>
            </Card>
          );
        })}
      </View>

      {/* Workout History Section */}
      <SectionHeader
        title="Workout History"
        subtitle="Logged training sessions"
      />

      {workoutHistory.length > 0 ? (
        <View style={styles.historyList}>
          {workoutHistory.map((item) => (
            <Card key={item.id} variant="standard" padding="md" style={styles.historyCard}>
              <View style={styles.historyContentRow}>
                <View style={styles.historyCheckCircle}>
                  <Ionicons name="checkmark" size={18} color={colors.primaryDark} />
                </View>

                <View style={styles.historyInfo}>
                  <Text style={styles.historyTitle}>{item.routineTitle}</Text>
                  <Text style={styles.historyMeta}>
                    {item.date} • {item.durationMinutes} mins • {item.exercisesCompleted?.length || item.totalExercises} exercises
                  </Text>
                  <Text style={styles.historyBurn}>
                    {item.caloriesBurned} kcal burned
                  </Text>
                </View>

                <Badge label="Logged" variant="muted" size="sm" />
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <EmptyState
          icon={<Ionicons name="barbell-outline" size={32} color={colors.textMuted} />}
          title="No Workouts Logged Yet"
          description="Finish your first session in the player to record duration and energy burn."
          actionLabel="Start Routine"
          onAction={() => router.push('/workout-preview')}
        />
      )}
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
  routineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  routineBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.xs,
  },
  routineTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: 4,
  },
  routineDescription: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
    marginVertical: spacing.sm,
  },
  routineMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginVertical: spacing.xs,
    paddingVertical: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  launchBtn: {
    marginTop: spacing.md,
  },
  exerciseList: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  exerciseContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indexCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  indexText: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  exercisePrescription: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  targetPillRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  targetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  targetDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#EF4444',
  },
  targetPillText: {
    fontSize: typography.sizes.caption - 2,
    color: '#991B1B',
    fontWeight: typography.weights.semibold,
    textTransform: 'capitalize',
  },
  historyList: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.md,
  },
  historyContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyCheckCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  historyMeta: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  historyBurn: {
    fontSize: typography.sizes.caption - 1,
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
    marginTop: 2,
  },
});
