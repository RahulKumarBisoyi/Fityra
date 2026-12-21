/**
 * Fityra 2D Anatomical Human Muscle Map
 *
 * Renders an anatomically structured 2D human muscle chart:
 * - Dual-view (Front / Anterior and Back / Posterior) shown side-by-side or individually toggled
 * - Trained (Primary) muscles highlighted in vivid red (#EF4444)
 * - Secondary target muscles highlighted in soft coral-red (#FCA5A5)
 * - Untrained muscles in crisp pure white (#FFFFFF) with slate outlines (#CBD5E1)
 * - Comprehensive muscle coverage: Chest, Traps/Upper Back, Lats, Shoulders, Biceps,
 *   Triceps, Core/Abs, Obliques, Quads, Hamstrings, Glutes, and Calves
 * - Safe data fallbacks to prevent crashes if an exercise lacks target data
 */

import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import borderRadius from '../../theme/borderRadius';
import shadows from '../../theme/shadows';
import {
  MUSCLE_GROUPS,
  getMuscleHighlightMap,
} from '../../modules/muscleMap/muscleGroups';

export function MuscleMapPreview({
  primaryMuscles = [],
  secondaryMuscles = [],
  selectedExerciseName = 'Exercise Anatomy',
  style,
}) {
  // Safe array guarantees
  const safePrimary = useMemo(
    () => (Array.isArray(primaryMuscles) ? primaryMuscles : []),
    [primaryMuscles]
  );
  const safeSecondary = useMemo(
    () => (Array.isArray(secondaryMuscles) ? secondaryMuscles : []),
    [secondaryMuscles]
  );

  // View state: 'both' (default so everything is visible), 'front', or 'back'
  const [viewMode, setViewMode] = useState('both');

  const highlightMap = useMemo(() => {
    return getMuscleHighlightMap(safePrimary, safeSecondary);
  }, [safePrimary, safeSecondary]);

  // Helper to safely get muscle style
  const getStyle = (muscleId) => {
    const data = highlightMap[muscleId];
    return {
      backgroundColor: data?.fill || '#FFFFFF',
      borderColor: data?.borderColor || '#CBD5E1',
    };
  };

  const getTextColor = (muscleId) => {
    return highlightMap[muscleId]?.textColor || '#64748B';
  };

  /* -------------------------------------------------------------
   * RENDER: Anterior (Front) Figure
   * ----------------------------------------------------------- */
  const renderFrontFigure = (isSingleView) => (
    <View style={[styles.figureContainer, isSingleView && styles.figureContainerLarge]}>
      <Text style={styles.figureLabel}>Front (Anterior)</Text>

      {/* Head & Neck */}
      <View style={styles.headSilhouette} />
      <View style={styles.neckSilhouette} />

      {/* Shoulder Row & Pectorals */}
      <View style={styles.shouldersRow}>
        {/* Left Deltoid */}
        <View style={[styles.shoulderCap, getStyle(MUSCLE_GROUPS.SHOULDERS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.SHOULDERS) }]}>Delt</Text>
        </View>

        {/* Chest (Pectorals) */}
        <View style={[styles.chestBlock, getStyle(MUSCLE_GROUPS.CHEST)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.CHEST) }]}>Chest</Text>
        </View>

        {/* Right Deltoid */}
        <View style={[styles.shoulderCap, getStyle(MUSCLE_GROUPS.SHOULDERS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.SHOULDERS) }]}>Delt</Text>
        </View>
      </View>

      {/* Arms (Biceps) & Midsection (Core + Obliques) */}
      <View style={styles.midsectionRow}>
        {/* Left Bicep */}
        <View style={[styles.bicepArm, getStyle(MUSCLE_GROUPS.BICEPS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.BICEPS) }]}>Bi</Text>
        </View>

        {/* Left Oblique */}
        <View style={[styles.obliqueFlank, getStyle(MUSCLE_GROUPS.OBLIQUES)]} />

        {/* Abdominals (Core) */}
        <View style={[styles.absCore, getStyle(MUSCLE_GROUPS.ABS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.ABS) }]}>Core</Text>
        </View>

        {/* Right Oblique */}
        <View style={[styles.obliqueFlank, getStyle(MUSCLE_GROUPS.OBLIQUES)]} />

        {/* Right Bicep */}
        <View style={[styles.bicepArm, getStyle(MUSCLE_GROUPS.BICEPS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.BICEPS) }]}>Bi</Text>
        </View>
      </View>

      {/* Lower Forearms */}
      <View style={styles.forearmsRow}>
        <View style={styles.forearmArm} />
        <View style={styles.hipBridge} />
        <View style={styles.forearmArm} />
      </View>

      {/* Upper Legs: Quadriceps */}
      <View style={styles.quadsRow}>
        <View style={[styles.quadLeg, getStyle(MUSCLE_GROUPS.QUADS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.QUADS) }]}>Quad</Text>
        </View>
        <View style={[styles.quadLeg, getStyle(MUSCLE_GROUPS.QUADS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.QUADS) }]}>Quad</Text>
        </View>
      </View>

      {/* Knees */}
      <View style={styles.kneesRow}>
        <View style={styles.kneeCap} />
        <View style={styles.kneeCap} />
      </View>

      {/* Lower Legs: Shins / Calves Front */}
      <View style={styles.lowerLegsRow}>
        <View style={[styles.shinLeg, getStyle(MUSCLE_GROUPS.CALVES)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.CALVES) }]}>Calf</Text>
        </View>
        <View style={[styles.shinLeg, getStyle(MUSCLE_GROUPS.CALVES)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.CALVES) }]}>Calf</Text>
        </View>
      </View>

      {/* Feet */}
      <View style={styles.feetRow}>
        <View style={styles.footBase} />
        <View style={styles.footBase} />
      </View>
    </View>
  );

  /* -------------------------------------------------------------
   * RENDER: Posterior (Back) Figure
   * ----------------------------------------------------------- */
  const renderBackFigure = (isSingleView) => (
    <View style={[styles.figureContainer, isSingleView && styles.figureContainerLarge]}>
      <Text style={styles.figureLabel}>Back (Posterior)</Text>

      {/* Head & Neck */}
      <View style={styles.headSilhouette} />
      <View style={styles.neckSilhouette} />

      {/* Upper Back / Traps + Rear Shoulders */}
      <View style={styles.shouldersRow}>
        {/* Left Rear Delt */}
        <View style={[styles.shoulderCap, getStyle(MUSCLE_GROUPS.SHOULDERS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.SHOULDERS) }]}>Delt</Text>
        </View>

        {/* Traps / Upper Back */}
        <View style={[styles.upperBackBlock, getStyle(MUSCLE_GROUPS.UPPER_BACK)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.UPPER_BACK) }]}>Traps / Back</Text>
        </View>

        {/* Right Rear Delt */}
        <View style={[styles.shoulderCap, getStyle(MUSCLE_GROUPS.SHOULDERS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.SHOULDERS) }]}>Delt</Text>
        </View>
      </View>

      {/* Mid Back: Lats & Triceps */}
      <View style={styles.midsectionRow}>
        {/* Left Tricep */}
        <View style={[styles.bicepArm, getStyle(MUSCLE_GROUPS.TRICEPS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.TRICEPS) }]}>Tri</Text>
        </View>

        {/* Lats (V-Taper) */}
        <View style={[styles.latsBlock, getStyle(MUSCLE_GROUPS.LATS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.LATS) }]}>Lats</Text>
        </View>

        {/* Right Tricep */}
        <View style={[styles.bicepArm, getStyle(MUSCLE_GROUPS.TRICEPS)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.TRICEPS) }]}>Tri</Text>
        </View>
      </View>

      {/* Glutes (Hip Posterior) */}
      <View style={styles.glutesRow}>
        <View style={[styles.glutePlate, getStyle(MUSCLE_GROUPS.GLUTES)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.GLUTES) }]}>Glute</Text>
        </View>
        <View style={[styles.glutePlate, getStyle(MUSCLE_GROUPS.GLUTES)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.GLUTES) }]}>Glute</Text>
        </View>
      </View>

      {/* Hamstrings (Back of Thighs) */}
      <View style={styles.quadsRow}>
        <View style={[styles.quadLeg, getStyle(MUSCLE_GROUPS.HAMSTRINGS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.HAMSTRINGS) }]}>Hamstring</Text>
        </View>
        <View style={[styles.quadLeg, getStyle(MUSCLE_GROUPS.HAMSTRINGS)]}>
          <Text style={[styles.muscleLabel, { color: getTextColor(MUSCLE_GROUPS.HAMSTRINGS) }]}>Hamstring</Text>
        </View>
      </View>

      {/* Knee Backs */}
      <View style={styles.kneesRow}>
        <View style={styles.kneeCap} />
        <View style={styles.kneeCap} />
      </View>

      {/* Calves (Gastrocnemius) */}
      <View style={styles.lowerLegsRow}>
        <View style={[styles.shinLeg, getStyle(MUSCLE_GROUPS.CALVES)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.CALVES) }]}>Calf</Text>
        </View>
        <View style={[styles.shinLeg, getStyle(MUSCLE_GROUPS.CALVES)]}>
          <Text style={[styles.microLabel, { color: getTextColor(MUSCLE_GROUPS.CALVES) }]}>Calf</Text>
        </View>
      </View>

      {/* Feet */}
      <View style={styles.feetRow}>
        <View style={styles.footBase} />
        <View style={styles.footBase} />
      </View>
    </View>
  );

  return (
    <View style={[styles.card, style]}>
      {/* Header with Title and Mode Switcher */}
      <View style={styles.header}>
        <View style={styles.titleCol}>
          <Text style={styles.title}>2D Muscle Chart</Text>
          <Text style={styles.subtitle}>{selectedExerciseName}</Text>
        </View>

        {/* View Toggle (Both / Front / Back) */}
        <View style={styles.viewToggle}>
          <Pressable
            onPress={() => setViewMode('both')}
            style={[styles.toggleBtn, viewMode === 'both' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, viewMode === 'both' && styles.toggleTextActive]}>Both</Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('front')}
            style={[styles.toggleBtn, viewMode === 'front' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, viewMode === 'front' && styles.toggleTextActive]}>Front</Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('back')}
            style={[styles.toggleBtn, viewMode === 'back' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, viewMode === 'back' && styles.toggleTextActive]}>Back</Text>
          </Pressable>
        </View>
      </View>

      {/* Active Targeted Muscle Tags */}
      {(safePrimary.length > 0 || safeSecondary.length > 0) && (
        <View style={styles.chipsRow}>
          {safePrimary.map((m) => (
            <View key={m} style={styles.primaryChip}>
              <View style={styles.redDot} />
              <Text style={styles.primaryChipText}>
                {highlightMap[m]?.name || m}
              </Text>
            </View>
          ))}
          {safeSecondary.map((m) => (
            <View key={m} style={styles.secondaryChip}>
              <View style={styles.coralDot} />
              <Text style={styles.secondaryChipText}>
                {highlightMap[m]?.name || m}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Anatomical Canvas */}
      <View style={styles.canvas}>
        {viewMode === 'both' ? (
          <View style={styles.dualFiguresRow}>
            {renderFrontFigure(false)}
            <View style={styles.figureDivider} />
            {renderBackFigure(false)}
          </View>
        ) : viewMode === 'front' ? (
          <View style={styles.singleFigureCenter}>
            {renderFrontFigure(true)}
          </View>
        ) : (
          <View style={styles.singleFigureCenter}>
            {renderBackFigure(true)}
          </View>
        )}
      </View>

      {/* Legend Footer */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#EF4444', borderColor: '#DC2626' }]} />
          <Text style={styles.legendText}>Trained (Primary)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FCA5A5', borderColor: '#F87171' }]} />
          <Text style={styles.legendText}>Secondary</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FFFFFF', borderColor: '#CBD5E1' }]} />
          <Text style={styles.legendText}>Untrained</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: spacing.md,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.sizes.caption,
    color: colors.primaryDark,
    fontWeight: typography.weights.medium,
    marginTop: 1,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: borderRadius.full,
    padding: 2,
  },
  toggleBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: borderRadius.full,
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...shadows.sm,
  },
  toggleText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  toggleTextActive: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: spacing.xs,
  },
  primaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  primaryChipText: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.bold,
    color: '#991B1B',
  },
  secondaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  coralDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F87171',
  },
  secondaryChipText: {
    fontSize: typography.sizes.caption - 1,
    color: '#475569',
    fontWeight: typography.weights.medium,
  },
  canvas: {
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    marginTop: spacing.xs,
  },
  dualFiguresRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
  },
  singleFigureCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  figureContainer: {
    alignItems: 'center',
    width: 140,
  },
  figureContainerLarge: {
    width: 200,
  },
  figureDivider: {
    width: 1,
    height: '90%',
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
  },
  figureLabel: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  headSilhouette: {
    width: 28,
    height: 32,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  neckSilhouette: {
    width: 10,
    height: 6,
    backgroundColor: '#E2E8F0',
  },
  shouldersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shoulderCap: {
    width: 20,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestBlock: {
    width: 72,
    height: 36,
    borderRadius: 6,
    marginHorizontal: 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upperBackBlock: {
    width: 72,
    height: 36,
    borderRadius: 6,
    marginHorizontal: 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  midsectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  bicepArm: {
    width: 16,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  obliqueFlank: {
    width: 6,
    height: 36,
    borderWidth: 1,
    borderRadius: 3,
    marginHorizontal: 1,
  },
  absCore: {
    width: 56,
    height: 40,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  latsBlock: {
    width: 68,
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forearmsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 104,
    marginTop: 2,
  },
  forearmArm: {
    width: 14,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  hipBridge: {
    width: 56,
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
  },
  glutesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
    marginTop: 2,
  },
  glutePlate: {
    width: 34,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quadsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 2,
  },
  quadLeg: {
    width: 32,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kneesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 2,
  },
  kneeCap: {
    width: 16,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  lowerLegsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  shinLeg: {
    width: 26,
    height: 42,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feetRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 2,
  },
  footBase: {
    width: 20,
    height: 7,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
  },
  muscleLabel: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  microLabel: {
    fontSize: 7,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.sm,
    paddingTop: spacing.xs + 2,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
  legendText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
});

export default MuscleMapPreview;
