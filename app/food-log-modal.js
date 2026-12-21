/**
 * Fityra Food Log Modal Screen
 *
 * Full-featured food diary logging:
 * - Searchable 40+ whole foods verified catalog
 * - Serving size & portion presets (0.5x, 1x, 1.5x, 2x, custom grams)
 * - Deterministic live macronutrient preview
 * - Double-tap duplicate prevention
 * - Direct persistence into AppStateContext and local storage
 * - One-tap shortcut to Photo-Assisted Estimation
 */

import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Badge } from '../src/components/ui/Badge';
import { StatTile } from '../src/components/ui/StatTile';
import { useAppState } from '../src/context/AppStateContext';
import {
  MEAL_TYPES,
  SAMPLE_FOOD_DATABASE,
  searchFoods,
} from '../src/modules/nutrition/sampleMeals.js';
import { calculatePortionNutrition } from '../src/modules/nutrition/nutritionEngine.js';
import colors from '../src/theme/colors';
import typography from '../src/theme/typography';
import spacing from '../src/theme/spacing';
import borderRadius from '../src/theme/borderRadius';

export default function FoodLogModalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addFoodLog, onboardingData } = useAppState();

  const initialMeal =
    params.mealType && Object.values(MEAL_TYPES).includes(params.mealType)
      ? params.mealType
      : MEAL_TYPES.BREAKFAST;

  const [selectedMeal, setSelectedMeal] = useState(initialMeal);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState(onboardingData.foodPreference || null);
  const [selectedFood, setSelectedFood] = useState(SAMPLE_FOOD_DATABASE[0]);
  const [gramsInput, setGramsInput] = useState(String(SAMPLE_FOOD_DATABASE[0].defaultGrams));
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter foods via verified search engine
  const filteredFoods = useMemo(() => {
    return searchFoods(searchQuery, dietFilter);
  }, [searchQuery, dietFilter]);

  const grams = Math.max(1, Number(gramsInput) || 0);
  const computedNutrition = useMemo(() => {
    return calculatePortionNutrition(selectedFood, grams);
  }, [selectedFood, grams]);

  const handleSelectFood = (food) => {
    setSelectedFood(food);
    setGramsInput(String(food.defaultGrams));
  };

  const handlePortionMultiplier = (multiplier) => {
    const baseGrams = selectedFood.defaultGrams || 100;
    const newGrams = Math.round(baseGrams * multiplier);
    setGramsInput(String(newGrams));
  };

  const handleSave = async () => {
    if (isSubmitting) return; // Prevent double-tap submission
    if (!selectedFood || grams <= 0) {
      Alert.alert('Invalid Entry', 'Please select a food item and specify a valid portion.');
      return;
    }

    try {
      setIsSubmitting(true);
      await addFoodLog({
        food: selectedFood,
        grams,
        mealType: selectedMeal,
        source: 'manual',
      });

      Alert.alert(
        'Entry Logged',
        `Logged ${grams}g of ${selectedFood.name} (${computedNutrition.calories} kcal) to ${selectedMeal.toUpperCase()}.`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Logging Error', err.message || 'Could not save food entry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.title}>Log Food Item</Text>
          <Text style={styles.subtitle}>Verified clinical nutrient database</Text>
        </View>
        <Button
          title="📷 Photo Log"
          onPress={() => router.push({ pathname: '/photo-log-modal', params: { mealType: selectedMeal } })}
          variant="outline"
          size="sm"
        />
      </View>

      {/* Meal Category Selector */}
      <Text style={styles.sectionTitle}>Select Meal</Text>
      <View style={styles.mealTypeRow}>
        {Object.values(MEAL_TYPES).map((mealType) => {
          const isSelected = selectedMeal === mealType;
          return (
            <Pressable
              key={mealType}
              onPress={() => setSelectedMeal(mealType)}
              style={[styles.mealTypeChip, isSelected && styles.mealTypeChipActive]}
            >
              <Text style={[styles.mealTypeText, isSelected && styles.mealTypeTextActive]}>
                {mealType}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Search Bar */}
      <Text style={styles.sectionTitle}>Search Verified Foods</Text>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search dal, oats, eggs, roti, chicken..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 ? (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Diet filter chips */}
      <View style={styles.filterChipsRow}>
        <Pressable
          onPress={() => setDietFilter(null)}
          style={[styles.filterChip, dietFilter === null && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, dietFilter === null && styles.filterChipTextActive]}>
            All
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setDietFilter('vegetarian')}
          style={[styles.filterChip, dietFilter === 'vegetarian' && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, dietFilter === 'vegetarian' && styles.filterChipTextActive]}>
            Vegetarian
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setDietFilter('eggetarian')}
          style={[styles.filterChip, dietFilter === 'eggetarian' && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, dietFilter === 'eggetarian' && styles.filterChipTextActive]}>
            Eggetarian
          </Text>
        </Pressable>
      </View>

      {/* Food List Selection */}
      <View style={styles.foodList}>
        {filteredFoods.length === 0 ? (
          <View style={styles.emptySearchBox}>
            <Text style={styles.emptySearchText}>No matching whole foods found.</Text>
            <Text style={styles.emptySearchSubtext}>{'Try searching for "roti", "rice", "dal", or "paneer".'}</Text>
          </View>
        ) : (
          filteredFoods.slice(0, 8).map((item) => {
            const isSelected = selectedFood.id === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => handleSelectFood(item)}
                style={[styles.foodCard, isSelected && styles.foodCardActive]}
              >
                <View style={styles.foodCardHeader}>
                  <Text style={[styles.foodName, isSelected && styles.foodNameActive]}>
                    {item.name}
                  </Text>
                  <Badge
                    label={item.dietPreference.replace('_', ' ')}
                    variant={isSelected ? 'primary' : 'muted'}
                    size="sm"
                  />
                </View>
                <Text style={styles.foodSubtext}>
                  Serving: {item.servingUnit} • {item.caloriesPer100g} kcal/100g ({item.proteinPer100g}g protein)
                </Text>
              </Pressable>
            );
          })
        )}
      </View>

      {/* Portion Controls & Real-Time Macro Breakdown */}
      <Text style={styles.sectionTitle}>Portion Size ({selectedFood.name})</Text>
      <Card variant="standard" padding="md" style={styles.portionCard}>
        {/* Serving Multiplier Presets */}
        <View style={styles.multiplierRow}>
          {[
            { label: '0.5x Serving', mult: 0.5 },
            { label: '1x (Standard)', mult: 1.0 },
            { label: '1.5x Serving', mult: 1.5 },
            { label: '2x Serving', mult: 2.0 },
          ].map((preset) => (
            <Pressable
              key={preset.label}
              onPress={() => handlePortionMultiplier(preset.mult)}
              style={styles.multiplierChip}
            >
              <Text style={styles.multiplierText}>{preset.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.portionInputRow}>
          <Text style={styles.inputLabel}>Exact Weight (grams):</Text>
          <TextInput
            style={styles.gramInput}
            value={gramsInput}
            onChangeText={setGramsInput}
            keyboardType="numeric"
            placeholder="100"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Live Nutrients */}
        <View style={styles.statTilesRow}>
          <StatTile
            label="Calories"
            value={computedNutrition.calories}
            unit="kcal"
            accentColor={colors.secondaryLight}
          />
          <View style={{ width: spacing.sm }} />
          <StatTile
            label="Protein"
            value={computedNutrition.proteinGrams}
            unit="g"
            accentColor={colors.primaryLight}
          />
        </View>

        <View style={styles.macroDetailsRow}>
          <Text style={styles.macroDetailText}>Carbs: {computedNutrition.carbsGrams}g</Text>
          <Text style={styles.macroDetailText}>•</Text>
          <Text style={styles.macroDetailText}>Fat: {computedNutrition.fatGrams}g</Text>
        </View>
      </Card>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <Button
          title={isSubmitting ? 'Saving...' : `Log to ${selectedMeal.toUpperCase()}`}
          onPress={handleSave}
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          icon={<Ionicons name="checkmark" size={20} color={colors.textInverted} />}
        />
        <Button
          title="Cancel"
          onPress={() => router.back()}
          variant="ghost"
          size="md"
        />
      </View>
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
    marginBottom: spacing.xs,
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
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  mealTypeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  mealTypeChip: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTypeChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  mealTypeText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    textTransform: 'capitalize',
    fontWeight: typography.weights.medium,
  },
  mealTypeTextActive: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.bodySm,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginVertical: spacing.xs,
  },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  filterChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  filterChipText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
  },
  foodList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  emptySearchBox: {
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  emptySearchText: {
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    fontSize: typography.sizes.bodySm,
  },
  emptySearchSubtext: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 4,
  },
  foodCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  foodCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  foodCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  foodName: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  foodNameActive: {
    color: colors.primaryDark,
  },
  foodSubtext: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
  },
  portionCard: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  multiplierRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  multiplierChip: {
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  multiplierText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
  },
  portionInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: typography.sizes.bodySm,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
  },
  gramInput: {
    width: 100,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
    fontSize: typography.sizes.bodyLg,
    textAlign: 'center',
    fontWeight: typography.weights.bold,
  },
  statTilesRow: {
    flexDirection: 'row',
  },
  macroDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  macroDetailText: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
  },
  footer: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
