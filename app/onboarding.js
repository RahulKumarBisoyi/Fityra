/**
 * Fityra Onboarding Flow
 * Implements a structured 4-step wizard covering all required profile fields.
 * Does not fabricate or persist fake server health records.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Button } from '../src/components/ui/Button';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { Badge } from '../src/components/ui/Badge';
import { useAppState } from '../src/context/AppStateContext';
import {
  ONBOARDING_STEPS,
  INITIAL_ONBOARDING_DATA,
  validateStep,
} from '../src/modules/onboarding/onboardingSchema';
import { calculateBMI } from '../src/modules/nutrition/nutritionEngine';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';
import borderRadius from '../src/theme/borderRadius';

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAppState();

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(INITIAL_ONBOARDING_DATA);
  const [errors, setErrors] = useState({});

  const liveBMI = calculateBMI(formData.currentWeightKg, formData.heightCm);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const toggleArrayItem = (field, item) => {
    setFormData((prev) => {
      const exists = prev[field].includes(item);
      const updated = exists
        ? prev[field].filter((x) => x !== item)
        : [...prev[field], item];
      return { ...prev, [field]: updated };
    });
  };

  const handleNext = () => {
    const validation = validateStep(currentStep, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Completed all steps
      completeOnboarding(formData);
      router.replace('/(tabs)');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setErrors({});
    } else {
      router.back();
    }
  };

  const progress = (currentStep + 1) / ONBOARDING_STEPS.length;
  const stepInfo = ONBOARDING_STEPS[currentStep];

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Step Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Pressable onPress={handleBack} hitSlop={12} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Badge label={`Step ${currentStep + 1} of ${ONBOARDING_STEPS.length}`} variant="secondary" />
        </View>

        <ProgressBar progress={progress} height={6} style={styles.progressBar} />

        <Text style={styles.stepTitle}>{stepInfo.title}</Text>
        <Text style={styles.stepSubtitle}>{stepInfo.subtitle}</Text>
      </View>

      {/* Step Content */}
      <View style={styles.content}>
        {/* Step 0: Body Metrics */}
        {currentStep === 0 && (
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>Age</Text>
            <TextInput
              style={[styles.input, errors.age && styles.inputError]}
              placeholder="e.g. 26"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={formData.age}
              onChangeText={(val) => updateField('age', val)}
            />
            {errors.age ? <Text style={styles.errorText}>{errors.age}</Text> : null}

            <Text style={styles.inputLabel}>Height (cm)</Text>
            <TextInput
              style={[styles.input, errors.heightCm && styles.inputError]}
              placeholder="e.g. 175"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={formData.heightCm}
              onChangeText={(val) => updateField('heightCm', val)}
            />
            {errors.heightCm ? <Text style={styles.errorText}>{errors.heightCm}</Text> : null}

            <View style={styles.row}>
              <View style={styles.halfCol}>
                <Text style={styles.inputLabel}>Current Weight (kg)</Text>
                <TextInput
                  style={[styles.input, errors.currentWeightKg && styles.inputError]}
                  placeholder="e.g. 78"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={formData.currentWeightKg}
                  onChangeText={(val) => updateField('currentWeightKg', val)}
                />
                {errors.currentWeightKg ? (
                  <Text style={styles.errorText}>{errors.currentWeightKg}</Text>
                ) : null}
              </View>

              <View style={styles.halfCol}>
                <Text style={styles.inputLabel}>Target Weight (kg)</Text>
                <TextInput
                  style={[styles.input, errors.targetWeightKg && styles.inputError]}
                  placeholder="e.g. 72"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={formData.targetWeightKg}
                  onChangeText={(val) => updateField('targetWeightKg', val)}
                />
                {errors.targetWeightKg ? (
                  <Text style={styles.errorText}>{errors.targetWeightKg}</Text>
                ) : null}
              </View>
            </View>

            {/* Real-time BMI Display with clinical caveat */}
            {liveBMI.bmi ? (
              <View style={styles.bmiCard}>
                <View style={styles.bmiHeaderRow}>
                  <Text style={styles.bmiTitle}>Calculated BMI</Text>
                  <Badge
                    label={`${liveBMI.bmi} • ${liveBMI.category}`}
                    variant={liveBMI.category === 'Normal weight' ? 'primary' : 'warning'}
                  />
                </View>
                <Text style={styles.bmiSummary}>{liveBMI.summary}</Text>
                <Text style={styles.bmiDisclaimer}>
                  Note: BMI is an epidemiological screening ratio, not a comprehensive measure of body fat, muscle distribution, or metabolic health.
                </Text>
              </View>
            ) : null}

            {/* Under-18 Growth Pathway Notice */}
            {Number(formData.age) > 0 && Number(formData.age) < 18 ? (
              <View style={styles.youthNoticeBox}>
                <Text style={styles.youthNoticeTitle}>⚠️ Adolescent Growth Pathway Active</Text>
                <Text style={styles.youthNoticeText}>
                  Caloric deficits are clinically restricted for individuals under 18 to protect growth and bone density. Fityra will prioritize energy balance and nutrient-dense routines.
                </Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Step 1: Primary Goal */}
        {currentStep === 1 && (
          <View style={styles.optionsList}>
            {[
              {
                id: 'weight_loss',
                title: 'Weight Loss',
                desc: 'Focus on a gradual, sustainable calorie deficit while preserving muscle.',
              },
              {
                id: 'weight_maintenance',
                title: 'Weight Maintenance',
                desc: 'Balance caloric intake with expenditure to maintain your body composition.',
              },
              {
                id: 'general_fitness',
                title: 'General Fitness & Energy',
                desc: 'Improve stamina, cardiovascular endurance, and joint mobility.',
              },
            ].map((option) => {
              const isSelected = formData.goal === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => updateField('goal', option.id)}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                >
                  <View style={styles.optionHeader}>
                    <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
                      {option.title}
                    </Text>
                    <View style={[styles.radioDot, isSelected && styles.radioDotSelected]} />
                  </View>
                  <Text style={styles.optionDesc}>{option.desc}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Step 2: Activity & Nutrition */}
        {currentStep === 2 && (
          <View style={styles.formGroup}>
            <Text style={styles.sectionHeaderTitle}>Activity Level</Text>
            {[
              { id: 'sedentary', label: 'Sedentary (Desk job, little intentional exercise)' },
              { id: 'lightly_active', label: 'Lightly Active (1–3 light walks or workouts/week)' },
              { id: 'moderately_active', label: 'Moderately Active (3–5 moderate workouts/week)' },
              { id: 'very_active', label: 'Very Active (Hard workouts 6–7 days/week)' },
            ].map((item) => {
              const isSelected = formData.activityLevel === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => updateField('activityLevel', item.id)}
                  style={[styles.selectChip, isSelected && styles.selectChipActive]}
                >
                  <Text style={[styles.selectChipText, isSelected && styles.selectChipTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}

            <Text style={[styles.sectionHeaderTitle, { marginTop: spacing.lg }]}>
              Food Preference
            </Text>
            {[
              { id: 'vegetarian', label: 'Vegetarian (Plant-based & Dairy)' },
              { id: 'eggetarian', label: 'Eggetarian (Vegetarian + Eggs)' },
              { id: 'non_vegetarian', label: 'Non-Vegetarian (Poultry, Fish, Meat)' },
            ].map((diet) => {
              const isSelected = formData.foodPreference === diet.id;
              return (
                <Pressable
                  key={diet.id}
                  onPress={() => updateField('foodPreference', diet.id)}
                  style={[styles.selectChip, isSelected && styles.selectChipActive]}
                >
                  <Text style={[styles.selectChipText, isSelected && styles.selectChipTextActive]}>
                    {diet.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Step 3: Schedule, Equipment & Safety */}
        {currentStep === 3 && (
          <View style={styles.formGroup}>
            <Text style={styles.sectionHeaderTitle}>Available Workout Time</Text>
            <View style={styles.timeRow}>
              {[15, 30, 45, 60].map((mins) => {
                const isSelected = formData.availableMinutes === mins;
                return (
                  <Pressable
                    key={mins}
                    onPress={() => updateField('availableMinutes', mins)}
                    style={[styles.timeChip, isSelected && styles.timeChipActive]}
                  >
                    <Text style={[styles.timeChipText, isSelected && styles.timeChipTextActive]}>
                      {mins} min
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionHeaderTitle, { marginTop: spacing.lg }]}>
              Available Equipment
            </Text>
            {[
              { id: 'bodyweight', label: 'Bodyweight Only' },
              { id: 'dumbbells', label: 'Dumbbells' },
              { id: 'resistance_bands', label: 'Resistance Bands' },
            ].map((eq) => {
              const isSelected = formData.equipment.includes(eq.id);
              return (
                <Pressable
                  key={eq.id}
                  onPress={() => toggleArrayItem('equipment', eq.id)}
                  style={[styles.selectChip, isSelected && styles.selectChipActive]}
                >
                  <Text style={[styles.selectChipText, isSelected && styles.selectChipTextActive]}>
                    {isSelected ? '✓ ' : '+ '} {eq.label}
                  </Text>
                </Pressable>
              );
            })}

            <Text style={[styles.sectionHeaderTitle, { marginTop: spacing.lg }]}>
              Exercise Limitations / Joint Sensitivities
            </Text>
            {[
              { id: 'knee_pain', label: 'Knee discomfort (avoids deep squatting load)' },
              { id: 'wrist_pain', label: 'Wrist sensitivity (prefers forearm plank / fists)' },
              { id: 'lower_back', label: 'Lower back stiffness (focuses on core bracing)' },
            ].map((limit) => {
              const isSelected = formData.limitations.includes(limit.id);
              return (
                <Pressable
                  key={limit.id}
                  onPress={() => toggleArrayItem('limitations', limit.id)}
                  style={[styles.selectChip, isSelected && styles.selectChipWarning]}
                >
                  <Text
                    style={[
                      styles.selectChipText,
                      isSelected && styles.selectChipTextWarning,
                    ]}
                  >
                    {isSelected ? '⚠️ ' : '○ '} {limit.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Footer Controls */}
      <View style={styles.footer}>
        <Button
          title={currentStep === ONBOARDING_STEPS.length - 1 ? 'Finish Onboarding' : 'Continue'}
          onPress={handleNext}
          variant="primary"
          size="lg"
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  backButton: {
    paddingVertical: spacing.xs,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
  progressBar: {
    marginBottom: spacing.lg,
  },
  stepTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  stepSubtitle: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: typography.lineHeights.bodySm,
  },
  content: {
    flex: 1,
    marginBottom: spacing.xl,
  },
  formGroup: {
    gap: spacing.sm,
  },
  inputLabel: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontSize: typography.sizes.body,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    fontSize: typography.sizes.caption,
    color: colors.error,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfCol: {
    flex: 1,
  },
  optionsList: {
    gap: spacing.md,
  },
  optionCard: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  optionTitle: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  optionTitleSelected: {
    color: colors.primaryLight,
  },
  radioDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.cardBorder,
  },
  radioDotSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  optionDesc: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.bodySm,
  },
  sectionHeaderTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  selectChip: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
  selectChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  selectChipWarning: {
    borderColor: colors.warning,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  selectChipText: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
  },
  selectChipTextActive: {
    color: colors.primaryLight,
    fontWeight: typography.weights.semibold,
  },
  selectChipTextWarning: {
    color: colors.warning,
    fontWeight: typography.weights.semibold,
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  timeChip: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeChipActive: {
    borderColor: colors.secondary,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
  },
  timeChipText: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    fontWeight: typography.weights.semibold,
  },
  timeChipTextActive: {
    color: colors.secondaryLight,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  bmiCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  bmiHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  bmiTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  bmiSummary: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  bmiDisclaimer: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    lineHeight: 15,
  },
  youthNoticeBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  youthNoticeTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: colors.warning,
    marginBottom: 4,
  },
  youthNoticeText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    lineHeight: 17,
  },
});
