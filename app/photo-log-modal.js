/**
 * Fityra Photo-Assisted Food Logging Modal Screen
 *
 * Implements a realistic, free-first food estimation flow:
 * - Camera capture and Gallery selection via expo-image-picker
 * - On-device candidate matching against verified whole-foods database
 * - Interactive correction interface to select correct food
 * - Real-world portion estimation cues (Fist, Palm, Cupped Hand, Custom grams)
 * - Essential culinary disclaimer regarding invisible oils, ghee, and sauces
 * - User confirmation prior to saving into the Food Diary
 * - Always-available manual search fallback
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, Pressable, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Badge } from '../src/components/ui/Badge';
import { StatTile } from '../src/components/ui/StatTile';
import { useAppState } from '../src/context/AppStateContext';
import { MEAL_TYPES } from '../src/modules/nutrition/sampleMeals.js';
import {
  PHOTO_PORTION_PRESETS,
  PHOTO_ESTIMATION_DISCLAIMER,
  analyzeFoodPhoto,
  estimatePhotoNutrition,
} from '../src/modules/nutrition/photoNutritionService.js';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';
import borderRadius from '../src/theme/borderRadius';

export default function PhotoLogModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addFoodLog } = useAppState();

  const mealType = params.mealType || MEAL_TYPES.LUNCH;

  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [portionGrams, setPortionGrams] = useState(180);
  const [customGrams, setCustomGrams] = useState('180');
  const [isSaving, setIsSaving] = useState(false);

  // Pick from Gallery
  const handlePickFromGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Media library permission is required to select photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        processImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not open image library: ' + err.message);
    }
  };

  // Capture with Camera
  const handleTakePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Camera permission is required to take food photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        processImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Camera Error', 'Could not open camera: ' + err.message);
    }
  };

  // Process chosen image with on-device heuristics
  const processImage = async (uri) => {
    setSelectedImage(uri);
    setIsAnalyzing(true);

    try {
      const analysis = await analyzeFoodPhoto(uri, mealType);
      setCandidates(analysis.candidateOptions);
      if (analysis.primaryMatch) {
        setSelectedFood(analysis.primaryMatch.food);
        setPortionGrams(analysis.primaryMatch.suggestedGrams || 180);
        setCustomGrams(String(analysis.primaryMatch.suggestedGrams || 180));
      }
    } catch (err) {
      console.warn('Image analysis notice:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPortionPreset = (preset) => {
    setPortionGrams(preset.grams);
    setCustomGrams(String(preset.grams));
  };

  const handleCustomGramsChange = (text) => {
    setCustomGrams(text);
    const num = Number(text);
    if (!isNaN(num) && num > 0) {
      setPortionGrams(num);
    }
  };

  const estimatedNutrition = selectedFood
    ? estimatePhotoNutrition(selectedFood, portionGrams).nutrition
    : null;

  const handleConfirmAndSave = async () => {
    if (!selectedFood || portionGrams <= 0) {
      Alert.alert('Selection Incomplete', 'Please confirm the identified food and portion size.');
      return;
    }

    try {
      setIsSaving(true);
      await addFoodLog({
        food: selectedFood,
        grams: portionGrams,
        mealType,
        source: 'photo',
      });

      Alert.alert(
        'Photo Estimate Logged',
        `Saved ${portionGrams}g of ${selectedFood.name} (${estimatedNutrition.calories} kcal) to ${mealType.toUpperCase()}.`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not save food entry.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.title}>Photo Food Estimation</Text>
          <Text style={styles.subtitle}>Free on-device assistance with verified reference lookups</Text>
        </View>
        <Badge label={mealType.toUpperCase()} variant="primary" />
      </View>

      {/* Photo Picker Options */}
      {!selectedImage ? (
        <Card variant="standard" padding="lg" style={styles.pickerCard}>
          <Ionicons name="camera-outline" size={54} color={colors.primaryLight} style={{ alignSelf: 'center', marginBottom: 12 }} />
          <Text style={styles.pickerTitle}>Select or Snap a Food Photo</Text>
          <Text style={styles.pickerSubtitle}>
            Take a clear photo of your plate to detect likely food matches from our verified database.
          </Text>

          <View style={styles.pickerButtonsRow}>
            <Button
              title="Take Photo"
              onPress={handleTakePhoto}
              variant="primary"
              size="md"
              icon={<Ionicons name="camera" size={18} color={colors.textInverted} />}
              style={styles.pickerBtn}
            />
            <Button
              title="From Gallery"
              onPress={handlePickFromGallery}
              variant="outline"
              size="md"
              icon={<Ionicons name="images-outline" size={18} color={colors.textPrimary} />}
              style={styles.pickerBtn}
            />
          </View>

          <Pressable
            onPress={() => {
              router.back();
              router.push('/food-log-modal');
            }}
            style={styles.manualFallbackBtn}
          >
            <Text style={styles.manualFallbackText}>Prefer manual search? Click here</Text>
          </Pressable>
        </Card>
      ) : (
        <View>
          {/* Image Preview & Change Button */}
          <View style={styles.previewContainer}>
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
            <Pressable onPress={() => setSelectedImage(null)} style={styles.retakeBadge}>
              <Ionicons name="refresh" size={14} color={colors.textPrimary} />
              <Text style={styles.retakeText}>Retake / Replace</Text>
            </Pressable>
          </View>

          {isAnalyzing && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 }}>
              <ActivityIndicator color={colors.primaryLight} size="small" />
              <Text style={{ color: colors.primaryLight, fontSize: 13 }}>Analyzing visual characteristics...</Text>
            </View>
          )}

          {/* Identification & User Correction Section */}
          <Text style={styles.sectionHeaderTitle}>Step 1: Confirm or Correct Identified Food</Text>
          <Card variant="standard" padding="md" style={styles.cardSection}>
            <Text style={styles.subtextInstruction}>
              Select the best match below or tap any item to correct:
            </Text>

            <View style={styles.candidatesList}>
              {candidates.map((c) => {
                const isSelected = selectedFood?.id === c.food.id;
                return (
                  <Pressable
                    key={c.food.id}
                    onPress={() => setSelectedFood(c.food)}
                    style={[styles.candidateChip, isSelected && styles.candidateChipActive]}
                  >
                    <View style={styles.candidateHeader}>
                      <Text style={[styles.candidateName, isSelected && styles.candidateNameActive]}>
                        {c.food.name}
                      </Text>
                      <Badge label={c.confidence} variant={isSelected ? 'primary' : 'muted'} size="sm" />
                    </View>
                    <Text style={styles.candidateMeta}>
                      Ref: {c.food.servingUnit} ({c.food.caloriesPer100g} kcal/100g)
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {/* Portion Estimation Guide */}
          <Text style={styles.sectionHeaderTitle}>Step 2: Estimate Portion Size</Text>
          <Card variant="standard" padding="md" style={styles.cardSection}>
            <Text style={styles.subtextInstruction}>Visual size comparison cues:</Text>
            <View style={styles.presetsList}>
              {PHOTO_PORTION_PRESETS.map((preset) => {
                const isSelected = portionGrams === preset.grams;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => handleSelectPortionPreset(preset)}
                    style={[styles.presetCard, isSelected && styles.presetCardActive]}
                  >
                    <Text style={[styles.presetTitle, isSelected && styles.presetTitleActive]}>
                      {preset.label}
                    </Text>
                    <Text style={styles.presetCue}>{preset.visualCue}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.exactGramRow}>
              <Text style={styles.inputLabel}>Or enter custom grams:</Text>
              <TextInput
                style={styles.gramInput}
                value={customGrams}
                onChangeText={handleCustomGramsChange}
                keyboardType="numeric"
                placeholder="180"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </Card>

          {/* Calculated Nutrition & Critical Culinary Disclaimer */}
          <Text style={styles.sectionHeaderTitle}>Step 3: Review Calculated Estimate</Text>
          <Card variant="elevated" padding="md" style={styles.cardSection}>
            {estimatedNutrition && (
              <View style={styles.statTilesRow}>
                <StatTile
                  label="Estimated Energy"
                  value={estimatedNutrition.calories}
                  unit="kcal"
                  accentColor={colors.secondaryLight}
                />
                <View style={{ width: spacing.sm }} />
                <StatTile
                  label="Estimated Protein"
                  value={estimatedNutrition.proteinGrams}
                  unit="g"
                  accentColor={colors.primaryLight}
                />
              </View>
            )}

            {/* Essential Culinary Disclaimer */}
            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle" size={18} color={colors.warning} style={{ marginTop: 2 }} />
              <Text style={styles.disclaimerText}>{PHOTO_ESTIMATION_DISCLAIMER}</Text>
            </View>

            <Button
              title={isSaving ? 'Logging...' : 'Confirm & Save to Diary'}
              onPress={handleConfirmAndSave}
              variant="primary"
              size="lg"
              disabled={isSaving}
              icon={<Ionicons name="checkmark-done" size={20} color={colors.textInverted} />}
              style={{ marginTop: spacing.md }}
            />
          </Card>
        </View>
      )}

      {/* Bottom Dismiss */}
      <Button
        title="Cancel"
        onPress={() => router.back()}
        variant="ghost"
        size="md"
        style={{ marginTop: spacing.md }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  pickerCard: {
    backgroundColor: colors.card,
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  pickerTitle: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  pickerSubtitle: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: spacing.lg,
    maxWidth: 290,
  },
  pickerButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  pickerBtn: {
    flex: 1,
  },
  manualFallbackBtn: {
    marginTop: spacing.lg,
    paddingVertical: spacing.xs,
  },
  manualFallbackText: {
    fontSize: typography.sizes.caption,
    color: colors.primaryLight,
    textDecorationLine: 'underline',
  },
  previewContainer: {
    position: 'relative',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    height: 180,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  retakeBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(11, 15, 25, 0.85)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  retakeText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
  },
  sectionHeaderTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  cardSection: {
    marginBottom: spacing.md,
  },
  subtextInstruction: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  candidatesList: {
    gap: spacing.xs,
  },
  candidateChip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  candidateChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  candidateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  candidateName: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  candidateNameActive: {
    color: colors.primaryDark,
  },
  candidateMeta: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
  },
  presetsList: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  presetCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  presetCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  presetTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  presetTitleActive: {
    color: colors.primaryDark,
  },
  presetCue: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    marginTop: 2,
  },
  exactGramRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  inputLabel: {
    fontSize: typography.sizes.bodySm,
    color: colors.textSecondary,
  },
  gramInput: {
    width: 90,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.sm,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    fontWeight: typography.weights.bold,
  },
  statTilesRow: {
    flexDirection: 'row',
  },
  disclaimerBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  disclaimerText: {
    flex: 1,
    fontSize: typography.sizes.caption - 1,
    color: '#B45309',
    lineHeight: 16,
  },
});
