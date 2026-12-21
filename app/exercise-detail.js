/**
 * Fityra Exercise Detail Modal Screen
 * Displays step-by-step form instructions, common mistakes, easier variations,
 * safety notes, and the interactive 2D anatomical muscle map.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { Badge } from '../src/components/ui/Badge';
import { Button } from '../src/components/ui/Button';
import { SectionHeader } from '../src/components/ui/SectionHeader';
import { MuscleMapPreview } from '../src/components/muscleMap/MuscleMapPreview';
import { SAMPLE_EXERCISES } from '../src/modules/workouts/sampleExercises';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';
import borderRadius from '../src/theme/borderRadius';

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // Safe exercise lookup with robust fallback to first exercise
  const exercise =
    SAMPLE_EXERCISES.find((ex) => ex.id === id) || SAMPLE_EXERCISES[0] || {};

  const primaryMuscles = exercise?.targetMuscles?.primary || [];
  const secondaryMuscles = exercise?.targetMuscles?.secondary || [];

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Exercise Header */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <Badge label={exercise.difficulty || 'All Levels'} variant="primary" />
          <Badge
            label={(exercise.category || 'Movement').replace('_', ' ')}
            variant="secondary"
            style={{ textTransform: 'capitalize' }}
          />
        </View>
        <Text style={styles.exerciseName}>{exercise.name || 'Exercise Detail'}</Text>
        <Text style={styles.prescriptionText}>
          {exercise.defaultDurationSeconds
            ? `Standard Duration: ${exercise.defaultDurationSeconds} seconds`
            : `Recommended Repetitions: ${exercise.defaultReps || 10} reps`}
        </Text>

        {/* Visible Targeted Muscle Chips */}
        {primaryMuscles.length > 0 && (
          <View style={styles.muscleChipsRow}>
            <View style={styles.muscleChipPrimary}>
              <View style={styles.muscleDotPrimary} />
              <Text style={styles.muscleTextPrimary}>
                Target: {primaryMuscles.map((m) => String(m).replace('_', ' ')).join(', ')}
              </Text>
            </View>
            {secondaryMuscles.length > 0 && (
              <View style={styles.muscleChipSecondary}>
                <View style={styles.muscleDotSecondary} />
                <Text style={styles.muscleTextSecondary}>
                  Secondary: {secondaryMuscles.map((m) => String(m).replace('_', ' ')).join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 2D Anatomical Muscle Map */}
      <View style={styles.mapSection}>
        <MuscleMapPreview
          primaryMuscles={primaryMuscles}
          secondaryMuscles={secondaryMuscles}
          selectedExerciseName={exercise.name || 'Exercise Anatomy'}
        />
      </View>

      {/* Demonstration Video Placeholder */}
      <Card variant="standard" padding="md" style={styles.videoCard}>
        <View style={styles.videoPlaceholder}>
          <Ionicons name="play-circle" size={40} color={colors.primary} />
          <Text style={styles.videoTitle}>Demonstration Video Container</Text>
          <Text style={styles.videoSubtitle}>
            Offline H.264 video with biomechanical form angles
          </Text>
        </View>
      </Card>

      {/* Step-by-Step Instructions */}
      {exercise.instructions?.length > 0 && (
        <>
          <SectionHeader
            title="Form & Execution"
            subtitle="Follow strict form cues to prevent joint strain"
          />
          <Card variant="standard" padding="md" style={styles.sectionCard}>
            {exercise.instructions.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      {/* Common Mistakes */}
      {exercise.commonMistakes?.length > 0 && (
        <>
          <SectionHeader title="Common Mistakes" />
          <Card variant="standard" padding="md" style={styles.sectionCard}>
            {exercise.commonMistakes.map((mistake, idx) => (
              <View key={idx} style={styles.mistakeRow}>
                <Ionicons name="close-circle" size={18} color={colors.error} style={styles.mistakeIcon} />
                <Text style={styles.mistakeText}>{mistake}</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      {/* Easier Variations */}
      {exercise.easierVariations?.length > 0 && (
        <>
          <SectionHeader title="Easier Modification" />
          <Card variant="standard" padding="md" style={styles.sectionCard}>
            {exercise.easierVariations.map((variation, idx) => (
              <View key={idx} style={styles.variationRow}>
                <Ionicons
                  name="arrow-forward-circle"
                  size={18}
                  color={colors.primary}
                  style={styles.variationIcon}
                />
                <Text style={styles.variationText}>{variation}</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      {/* Safety Notes */}
      {exercise.safetyNotes && (
        <>
          <SectionHeader title="Joint Safety" />
          <Card variant="standard" padding="md" style={styles.safetyCard}>
            <View style={styles.safetyHeader}>
              <Ionicons name="warning-outline" size={18} color="#B45309" />
              <Text style={styles.safetyTitle}>Safety Guideline</Text>
            </View>
            <Text style={styles.safetyText}>{exercise.safetyNotes}</Text>
          </Card>
        </>
      )}

      {/* Bottom Button */}
      <Button
        title="Start in Workout Player"
        onPress={() => {
          router.back();
          router.push('/workout-preview');
        }}
        variant="primary"
        size="lg"
        style={styles.startBtn}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.md,
    paddingBottom: 96,
  },
  header: {
    marginBottom: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  exerciseName: {
    fontSize: typography.sizes.titleLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  prescriptionText: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    marginTop: 4,
  },
  muscleChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  muscleChipPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  muscleDotPrimary: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  muscleTextPrimary: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: '#991B1B',
    textTransform: 'capitalize',
  },
  muscleChipSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  muscleDotSecondary: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#94A3B8',
  },
  muscleTextSecondary: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
    color: '#475569',
    textTransform: 'capitalize',
  },
  mapSection: {
    marginBottom: spacing.md,
  },
  videoCard: {
    marginBottom: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  videoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    backgroundColor: '#F8FAF8',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  videoTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  videoSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 280,
    marginTop: 2,
  },
  sectionCard: {
    marginBottom: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  stepNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
  },
  mistakeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  mistakeIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  mistakeText: {
    flex: 1,
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
  },
  variationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  variationIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  variationText: {
    flex: 1,
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
  },
  safetyCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    marginBottom: spacing.xl,
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  safetyTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: '#B45309',
  },
  safetyText: {
    fontSize: typography.sizes.caption,
    color: '#92400E',
    lineHeight: 18,
  },
  startBtn: {
    marginTop: spacing.sm,
  },
});
