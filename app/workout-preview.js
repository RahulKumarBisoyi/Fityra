/**
 * Fityra Guided Workout Player
 * Real functioning state machine countdown using timerEngine:
 * - Timed exercises and rep-based movements
 * - Automatic 15-second rest periods between exercises
 * - Automatic advancement after rest
 * - Pause, resume, skip, restart, and stop controls
 * - Wall-clock timestamp calculation prevents timer drift
 * - Automatic session persistence with conservative MET calorie calculation
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, Text, View, Alert, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Badge } from '../src/components/ui/Badge';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { useAppState } from '../src/context/AppStateContext';
import { getRecommendedRoutine, calculateWorkoutCalories } from '../src/modules/workouts/workoutEngine';
import {
  TIMER_STATUS,
  createTimerSession,
  startTimer,
  tickTimer,
  pauseTimer,
  resumeTimer,
  skipCurrentPhase,
  restartTimer,
  stopTimer,
} from '../src/modules/workouts/timerEngine';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';
import borderRadius from '../src/theme/borderRadius';

export default function WorkoutPreviewScreen() {
  const router = useRouter();
  const { onboardingData, logCompletedWorkout } = useAppState();

  // Load personalized routine tailored for user's available time and limitations
  const personalizedRoutine = useMemo(() => {
    return getRecommendedRoutine({
      availableMinutes: Number(onboardingData.availableWorkoutTime) || 30,
      fitnessLevel: onboardingData.fitnessExperience || 'beginner',
      limitations: onboardingData.limitations || [],
      goal: onboardingData.goal || 'weight_loss',
    });
  }, [
    onboardingData.availableWorkoutTime,
    onboardingData.fitnessExperience,
    onboardingData.limitations,
    onboardingData.goal,
  ]);

  const [session, setSession] = useState(() =>
    createTimerSession(personalizedRoutine.exercises || [])
  );
  const timerIntervalRef = useRef(null);
  const hasLoggedRef = useRef(false);
  const [loggedBurnStats, setLoggedBurnStats] = useState(null);

  // Interval hook driving the timer engine with actual Date.now() timestamps
  useEffect(() => {
    if (session.status === TIMER_STATUS.EXERCISE || session.status === TIMER_STATUS.REST) {
      timerIntervalRef.current = setInterval(() => {
        setSession((prev) => tickTimer(prev, Date.now()));
      }, 500);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [session.status]);

  // When workout completes, save session and calculate MET calories
  useEffect(() => {
    if (session.status === TIMER_STATUS.COMPLETED && !hasLoggedRef.current) {
      hasLoggedRef.current = true;
      const weightKg = Number(onboardingData.currentWeightKg) || 70;
      const burnCalc = calculateWorkoutCalories(
        session.totalElapsedSeconds,
        weightKg,
        5.0
      );
      setLoggedBurnStats(burnCalc);

      logCompletedWorkout({
        routineTitle: personalizedRoutine.title || 'Bodyweight Circuit',
        durationSeconds: session.totalElapsedSeconds,
        exercisesCompleted: session.completedExerciseIds,
        totalExercises: session.exercises.length,
        caloriesBurned: burnCalc.estimatedCalories,
        status: 'completed',
      });
    }
  }, [
    session.status,
    session.totalElapsedSeconds,
    session.completedExerciseIds,
    session.exercises.length,
    onboardingData.currentWeightKg,
    personalizedRoutine.title,
    logCompletedWorkout,
  ]);

  const handleStart = () => {
    setSession((prev) => startTimer(prev, Date.now()));
  };

  const handlePause = () => {
    setSession((prev) => pauseTimer(prev, Date.now()));
  };

  const handleResume = () => {
    setSession((prev) => resumeTimer(prev, Date.now()));
  };

  const handleSkip = () => {
    setSession((prev) => skipCurrentPhase(prev, Date.now()));
  };

  const handleRestart = () => {
    hasLoggedRef.current = false;
    setLoggedBurnStats(null);
    setSession((prev) => restartTimer(prev, Date.now()));
  };

  const handleStop = () => {
    Alert.alert(
      'End Workout Session?',
      'Are you sure you want to stop? Your completed exercises will be logged.',
      [
        { text: 'Keep Going', style: 'cancel' },
        {
          text: 'End & Log',
          style: 'destructive',
          onPress: () => {
            const weightKg = Number(onboardingData.currentWeightKg) || 70;
            const burnCalc = calculateWorkoutCalories(
              session.totalElapsedSeconds,
              weightKg,
              5.0
            );
            if (!hasLoggedRef.current && session.totalElapsedSeconds >= 20) {
              hasLoggedRef.current = true;
              logCompletedWorkout({
                routineTitle: personalizedRoutine.title || 'Bodyweight Circuit',
                durationSeconds: session.totalElapsedSeconds,
                exercisesCompleted: session.completedExerciseIds,
                totalExercises: session.exercises.length,
                caloriesBurned: burnCalc.estimatedCalories,
                status: 'ended_early',
              });
            }
            setSession((prev) => stopTimer(prev));
            router.back();
          },
        },
      ]
    );
  };

  const currentExercise = session.exercises[session.currentIndex] || session.exercises[0];
  const progressRatio =
    session.exercises.length > 0
      ? session.completedExerciseIds.length / session.exercises.length
      : 0;

  const formatSeconds = (sec = 0) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    if (mins === 0) return `${remainingSecs}s`;
    return `${mins}m ${remainingSecs}s`;
  };

  return (
    <ScreenContainer scrollable={false} contentContainerStyle={styles.container}>
      {/* Session Progress Header */}
      <View style={styles.header}>
        <View style={styles.topInfoRow}>
          <Text style={styles.exerciseCounter}>
            Exercise {Math.min(session.currentIndex + 1, session.exercises.length)} of {session.exercises.length}
          </Text>
          <Badge
            label={
              session.status === TIMER_STATUS.REST
                ? 'REST INTERVAL (15s)'
                : session.status === TIMER_STATUS.COMPLETED
                ? 'WORKOUT COMPLETE'
                : session.status.toUpperCase()
            }
            variant={
              session.status === TIMER_STATUS.REST
                ? 'secondary'
                : session.status === TIMER_STATUS.COMPLETED
                ? 'primary'
                : session.status === TIMER_STATUS.EXERCISE
                ? 'primary'
                : 'muted'
            }
          />
        </View>
        <ProgressBar progress={progressRatio} height={6} style={styles.progress} />
      </View>

      {/* Main Workout Stage */}
      <View style={styles.stage}>
        {session.status === TIMER_STATUS.COMPLETED ? (
          <Card variant="elevated" padding="lg" style={styles.cardCenter}>
            <Ionicons name="checkmark-circle" size={64} color={colors.primaryLight} />
            <Text style={styles.completedTitle}>Workout Completed!</Text>
            <Text style={styles.completedSubtitle}>
              Great job completing all {session.completedExerciseIds.length} exercises in {personalizedRoutine.title}.
            </Text>

            <View style={styles.completedStatsRow}>
              <View style={styles.completedStatItem}>
                <Text style={styles.completedStatValue}>{formatSeconds(session.totalElapsedSeconds)}</Text>
                <Text style={styles.completedStatLabel}>Total Time</Text>
              </View>
              <View style={styles.completedStatDivider} />
              <View style={styles.completedStatItem}>
                <Text style={styles.completedStatValue}>
                  {loggedBurnStats?.estimatedCalories || Math.round((session.totalElapsedSeconds / 3600) * 5.0 * 70)}
                </Text>
                <Text style={styles.completedStatLabel}>kcal Burned (MET)</Text>
              </View>
            </View>

            {/* Crucial Policy Notice */}
            <View style={styles.policyNoticeBox}>
              <Ionicons name="information-circle-outline" size={16} color={colors.secondaryLight} />
              <Text style={styles.policyNoticeText}>
                Conservative MET estimate logged to your history. Exercise calories are kept separate and not added back to your daily food intake budget.
              </Text>
            </View>

            <Button
              title="Return to Workouts"
              onPress={() => router.back()}
              variant="primary"
              size="md"
              style={styles.doneBtn}
            />
          </Card>
        ) : session.status === TIMER_STATUS.REST ? (
          <Card variant="elevated" padding="lg" style={styles.cardCenter}>
            <Badge label="Rest Period" variant="secondary" size="md" />
            <Text style={styles.restCountdown}>{session.timeRemainingSeconds}s</Text>
            <Text style={styles.restNotice}>Catch your breath and hydrate.</Text>
            <Text style={styles.nextUpText}>
              Next up:{' '}
              {session.exercises[session.currentIndex + 1]?.name || 'Final Stretch'}
            </Text>
          </Card>
        ) : (
          <Card variant="elevated" padding="lg" style={styles.cardCenter}>
            <Badge label={currentExercise.difficulty} variant="primary" size="sm" />
            <Text style={styles.exerciseTitle}>{currentExercise.name}</Text>
            <Text style={styles.targetMusclesText}>
              Targets: {(currentExercise.targetMuscles?.primary || []).map((m) => String(m).replace('_', ' ')).join(', ')}
            </Text>

            <Pressable
              onPress={() => router.push({ pathname: '/exercise-detail', params: { id: currentExercise.id } })}
              style={styles.anatomyLinkBtn}
            >
              <Ionicons name="body-outline" size={14} color={colors.primaryDark} />
              <Text style={styles.anatomyLinkText}>View 2D Muscle Chart & Form →</Text>
            </Pressable>

            {/* Countdown Display */}
            <View style={styles.timerCircle}>
              <Text style={styles.timerDigits}>{session.timeRemainingSeconds}</Text>
              <Text style={styles.timerUnit}>seconds</Text>
            </View>

            <Text style={styles.cuesText}>
              {currentExercise.instructions?.[0] || 'Maintain proper form and steady breathing.'}
            </Text>
          </Card>
        )}
      </View>

      {/* Control Panel */}
      <View style={styles.controlPanel}>
        {session.status === TIMER_STATUS.IDLE ? (
          <Button
            title="Start Exercise Session"
            onPress={handleStart}
            variant="primary"
            size="lg"
            icon={<Ionicons name="play" size={20} color={colors.textInverted} />}
          />
        ) : session.status === TIMER_STATUS.PAUSED ? (
          <View style={styles.buttonRow}>
            <Button
              title="Resume"
              onPress={handleResume}
              variant="primary"
              size="md"
              icon={<Ionicons name="play" size={18} color={colors.textInverted} />}
              style={styles.flexBtn}
            />
            <Button
              title="Restart"
              onPress={handleRestart}
              variant="outline"
              size="md"
              icon={<Ionicons name="refresh" size={18} color={colors.textPrimary} />}
              style={styles.flexBtn}
            />
          </View>
        ) : session.status === TIMER_STATUS.COMPLETED ? (
          <Button
            title="Repeat Workout"
            onPress={handleRestart}
            variant="outline"
            size="md"
          />
        ) : (
          <View style={styles.activeControlsCol}>
            <View style={styles.buttonRow}>
              <Button
                title="Pause"
                onPress={handlePause}
                variant="outline"
                size="md"
                icon={<Ionicons name="pause" size={18} color={colors.textPrimary} />}
                style={styles.flexBtn}
              />
              <Button
                title="Skip"
                onPress={handleSkip}
                variant="secondary"
                size="md"
                icon={<Ionicons name="play-forward" size={18} color={colors.textInverted} />}
                style={styles.flexBtn}
              />
            </View>

            <Button
              title="End Workout"
              onPress={handleStop}
              variant="ghost"
              size="sm"
              textStyle={{ color: colors.textMuted }}
            />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.md,
  },
  topInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  exerciseCounter: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  progress: {
    marginTop: spacing.xs,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
  },
  cardCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  exerciseTitle: {
    fontSize: typography.sizes.titleLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  targetMusclesText: {
    fontSize: typography.sizes.caption,
    color: colors.primaryDark,
    textTransform: 'capitalize',
    marginTop: 4,
    marginBottom: 6,
  },
  anatomyLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginBottom: spacing.lg,
  },
  anatomyLinkText: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.semibold,
    color: colors.primaryDark,
  },
  timerCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    marginBottom: spacing.lg,
  },
  timerDigits: {
    fontSize: 44,
    fontWeight: typography.weights.heavy,
    color: colors.textPrimary,
  },
  timerUnit: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  cuesText: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.bodySm,
    maxWidth: 290,
  },
  restCountdown: {
    fontSize: 56,
    fontWeight: typography.weights.heavy,
    color: colors.secondaryLight,
    marginVertical: spacing.md,
  },
  restNotice: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  nextUpText: {
    fontSize: typography.sizes.caption,
    color: colors.primaryLight,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.md,
  },
  completedTitle: {
    fontSize: typography.sizes.titleLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  completedSubtitle: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  completedStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  completedStatItem: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  completedStatValue: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  completedStatLabel: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
    marginTop: 2,
  },
  completedStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.divider,
  },
  policyNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    gap: spacing.xs,
    maxWidth: 300,
    marginBottom: spacing.md,
  },
  policyNoticeText: {
    flex: 1,
    fontSize: typography.sizes.caption - 1,
    color: colors.secondaryLight,
    lineHeight: 14,
  },
  doneBtn: {
    marginTop: spacing.sm,
    width: 220,
  },
  controlPanel: {
    marginTop: 'auto',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexBtn: {
    flex: 1,
  },
  activeControlsCol: {
    gap: spacing.sm,
  },
});
