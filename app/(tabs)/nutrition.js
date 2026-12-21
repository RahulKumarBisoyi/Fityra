/**
 * Fityra Nutrition Screen
 *
 * Connected nutrition hub:
 * - Live daily calorie & protein progress from actual Food Diary entries
 * - Meal slots (Breakfast, Lunch, Snacks, Dinner) with real logged foods, macros, and entry deletion
 * - Weekly Monday-to-Sunday Personalized Meal Timetable with one-tap logging
 * - Under-18 growth protection and safety floor notices
 * - Direct shortcuts to Manual Search and Photo-Assisted estimation
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { SectionHeader } from '../../src/components/ui/SectionHeader';
import { useAppState } from '../../src/context/AppStateContext';
import { MEAL_TYPES } from '../../src/modules/nutrition/sampleMeals.js';
import { DAYS_OF_WEEK } from '../../src/modules/nutrition/mealTimetableEngine.js';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import spacing from '../../src/theme/spacing';
import borderRadius from '../../src/theme/borderRadius';
import shadows from '../../src/theme/shadows';

export default function NutritionScreen() {
  const router = useRouter();
  const {
    energyTargets,
    todayDiary,
    mealTimetable,
    deleteFoodLog,
    addFoodLog,
    refreshMealTimetable,
    onboardingData,
  } = useAppState();

  const [activeDay, setActiveDay] = useState('Monday');
  const [activeTab, setActiveTab] = useState('diary'); // 'diary' | 'timetable'
  const [isRefreshing, setIsRefreshing] = useState(false);

  const consumedCalories = todayDiary.totalCalories || 0;
  const targetCalories = energyTargets.targetCalories || 2000;
  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const calorieRatio = targetCalories > 0 ? Math.min(1, consumedCalories / targetCalories) : 0;

  const consumedProtein = todayDiary.totalProteinGrams || todayDiary.totalProtein || 0;
  const targetProtein = energyTargets.targetProteinGrams || 120;
  const proteinRatio = targetProtein > 0 ? Math.min(1, consumedProtein / targetProtein) : 0;

  const mealsMeta = [
    { id: MEAL_TYPES.BREAKFAST, name: 'Breakfast', icon: 'sunny-outline' },
    { id: MEAL_TYPES.LUNCH, name: 'Lunch', icon: 'restaurant-outline' },
    { id: MEAL_TYPES.SNACKS, name: 'Snacks', icon: 'cafe-outline' },
    { id: MEAL_TYPES.DINNER, name: 'Dinner', icon: 'moon-outline' },
  ];

  const handleDeleteEntry = (entryId, foodName) => {
    Alert.alert('Remove Food Entry', `Delete ${foodName} from today's food diary?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteFoodLog(entryId),
      },
    ]);
  };

  const handleLogPlannedItem = async (plannedItem, mealType) => {
    try {
      await addFoodLog({
        food: plannedItem.food,
        grams: plannedItem.grams,
        mealType,
        source: 'manual',
      });
      Alert.alert(
        'Logged to Diary',
        `Added ${plannedItem.grams}g of ${plannedItem.food.name} to today's ${mealType.toUpperCase()}.`
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not log item.');
    }
  };

  const handleRefreshTimetable = async () => {
    setIsRefreshing(true);
    try {
      await refreshMealTimetable();
      Alert.alert('Timetable Refreshed', 'Generated a new weekly meal timetable matching your profile.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const selectedDayPlan = mealTimetable ? mealTimetable[activeDay] : null;

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      {/* Screen Title & Action Row */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Nutrition</Text>
          <Text style={styles.subtitle}>Daily food diary & meal planning</Text>
        </View>
        <View style={styles.headerActionRow}>
          <Button
            title="📷 Photo"
            onPress={() => router.push('/photo-log-modal')}
            variant="ghost"
            size="sm"
          />
          <Button
            title="+ Log Food"
            onPress={() => router.push('/food-log-modal')}
            variant="primary"
            size="sm"
            icon={<Ionicons name="add" size={16} color="#FFFFFF" />}
          />
        </View>
      </View>

      {/* Daily Progress Card */}
      <Card variant="elevated" padding="lg" style={styles.summaryCard}>
        <View style={styles.summaryTitleRow}>
          <Text style={styles.cardHeaderTitle}>{"Today's Targets"}</Text>
          <Badge
            label={onboardingData.foodPreference ? onboardingData.foodPreference.replace('_', ' ') : 'Balanced'}
            variant="primary"
            size="sm"
          />
        </View>

        {/* Calories Progress Bar */}
        <View style={styles.metricRow}>
          <View style={styles.metricLabelRow}>
            <Text style={styles.metricName}>Calories</Text>
            <Text style={styles.metricValueText}>
              <Text style={styles.currentVal}>{consumedCalories}</Text>
              <Text style={styles.targetVal}> / {targetCalories} kcal</Text>
            </Text>
          </View>
          <ProgressBar progress={calorieRatio} color={colors.primary} height={8} />
          <View style={styles.metricSubRow}>
            <Text style={styles.subLeft}>{remainingCalories} kcal left</Text>
            <Text style={styles.subRight}>{Math.round(calorieRatio * 100)}%</Text>
          </View>
        </View>

        {/* Protein Progress Bar */}
        <View style={[styles.metricRow, { marginTop: spacing.md }]}>
          <View style={styles.metricLabelRow}>
            <Text style={styles.metricName}>Protein</Text>
            <Text style={styles.metricValueText}>
              <Text style={styles.currentVal}>{consumedProtein}g</Text>
              <Text style={styles.targetVal}> / {targetProtein}g</Text>
            </Text>
          </View>
          <ProgressBar progress={proteinRatio} color={colors.secondary} height={8} />
          <View style={styles.metricSubRow}>
            <Text style={styles.subLeft}>
              {Math.max(0, Math.round(targetProtein - consumedProtein))}g remaining
            </Text>
            <Text style={styles.subRight}>{Math.round(proteinRatio * 100)}%</Text>
          </View>
        </View>

        {/* Clinical / Under-18 Notices */}
        {energyTargets.safetyNotice ? (
          <View style={styles.noticeBox}>
            <Ionicons name="shield-checkmark" size={16} color={colors.warning} style={{ marginTop: 2 }} />
            <Text style={styles.noticeText}>{energyTargets.safetyNotice}</Text>
          </View>
        ) : null}
      </Card>

      {/* View Switcher: Diary vs Weekly Timetable */}
      <View style={styles.tabToggleRow}>
        <Pressable
          onPress={() => setActiveTab('diary')}
          style={[styles.tabToggleBtn, activeTab === 'diary' && styles.tabToggleBtnActive]}
        >
          <Ionicons
            name="calendar"
            size={16}
            color={activeTab === 'diary' ? colors.primaryDark : colors.textMuted}
          />
          <Text style={[styles.tabToggleText, activeTab === 'diary' && styles.tabToggleTextActive]}>
            {"Today's Food Diary"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('timetable')}
          style={[styles.tabToggleBtn, activeTab === 'timetable' && styles.tabToggleBtnActive]}
        >
          <Ionicons
            name="book-outline"
            size={16}
            color={activeTab === 'timetable' ? colors.primaryDark : colors.textMuted}
          />
          <Text style={[styles.tabToggleText, activeTab === 'timetable' && styles.tabToggleTextActive]}>
            Weekly Plan
          </Text>
        </Pressable>
      </View>

      {/* TAB 1: FOOD DIARY */}
      {activeTab === 'diary' && (
        <View style={styles.mealsContainer}>
          <SectionHeader
            title="Today's Meals"
            subtitle="Recorded entries for today"
            actionLabel="+ Add Food"
            onAction={() => router.push('/food-log-modal')}
          />

          {mealsMeta.map((mealMeta) => {
            const mealData = todayDiary.byMeal[mealMeta.id] || { items: [], calories: 0, proteinGrams: 0 };
            return (
              <Card key={mealMeta.id} variant="standard" padding="md" style={styles.mealCard}>
                <View style={styles.mealHeader}>
                  <View style={styles.mealTitleRow}>
                    <View style={styles.mealIconWrapper}>
                      <Ionicons name={mealMeta.icon} size={18} color={colors.primaryDark} />
                    </View>
                    <View>
                      <Text style={styles.mealName}>{mealMeta.name}</Text>
                      <Text style={styles.mealSubtotal}>
                        {mealData.calories} kcal • {mealData.proteinGrams}g protein
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => router.push({ pathname: '/food-log-modal', params: { mealType: mealMeta.id } })}
                    style={styles.addBtn}
                  >
                    <Ionicons name="add" size={14} color={colors.primaryDark} />
                    <Text style={styles.addBtnText}>Log</Text>
                  </Pressable>
                </View>

                {/* Logged Items List */}
                {mealData.items.length === 0 ? (
                  <View style={styles.emptyMealBox}>
                    <Text style={styles.emptyMealText}>No foods logged for {mealMeta.name} yet.</Text>
                  </View>
                ) : (
                  <View style={styles.loggedItemsList}>
                    {mealData.items.map((entry) => (
                      <View key={entry.id} style={styles.loggedItemRow}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.entryFoodName}>{entry.foodName}</Text>
                            {entry.source === 'photo' && (
                              <Badge label="Photo" variant="secondary" size="sm" />
                            )}
                          </View>
                          <Text style={styles.entryDetails}>
                            {entry.grams}g • {entry.calories} kcal • {entry.proteinGrams}g protein
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => handleDeleteEntry(entry.id, entry.foodName)}
                          hitSlop={8}
                          style={styles.deleteBtn}
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.error} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      )}

      {/* TAB 2: WEEKLY PERSONALIZED MEAL TIMETABLE */}
      {activeTab === 'timetable' && (
        <View style={styles.timetableContainer}>
          <SectionHeader
            title="Weekly Meal Plan"
            subtitle="Personalized structure based on your goals"
            actionLabel={isRefreshing ? 'Refreshing...' : 'Refresh Plan'}
            onAction={handleRefreshTimetable}
          />

          {/* Days selector pill row */}
          <View style={styles.daysPillRow}>
            {DAYS_OF_WEEK.map((day) => {
              const isSelected = activeDay === day;
              return (
                <Pressable
                  key={day}
                  onPress={() => setActiveDay(day)}
                  style={[styles.dayPill, isSelected && styles.dayPillActive]}
                >
                  <Text style={[styles.dayPillText, isSelected && styles.dayPillTextActive]}>
                    {day.substring(0, 3)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedDayPlan && (
            <Card variant="standard" padding="md" style={styles.dayPlanCard}>
              <View style={styles.dayPlanHeader}>
                <Text style={styles.dayPlanTitle}>{`${activeDay}'s Nutrition`}</Text>
                <Badge
                  label={`${selectedDayPlan.plannedTotals.calories} kcal • ${selectedDayPlan.plannedTotals.proteinGrams}g pro`}
                  variant="primary"
                  size="sm"
                />
              </View>

              {/* Meals for this Day */}
              {Object.values(selectedDayPlan.meals).map((meal) => (
                <View key={meal.type} style={styles.timetableMealSection}>
                  <View style={styles.timetableMealHeader}>
                    <Text style={styles.timetableMealTitle}>{meal.title}</Text>
                    <Text style={styles.timetableMealMeta}>
                      ~{meal.totals.calories} kcal • {meal.totals.proteinGrams}g pro
                    </Text>
                  </View>

                  <View style={styles.timetableItemsList}>
                    {meal.items.map((item, idx) => (
                      <View key={idx} style={styles.timetableItemRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.timetableFoodName}>{item.food?.name}</Text>
                          <Text style={styles.timetableFoodGrams}>
                            {item.grams}g ({item.nutrition?.calories} kcal, {item.nutrition?.proteinGrams}g pro)
                          </Text>
                        </View>

                        {/* Quick 1-tap Log to diary button */}
                        <Pressable
                          onPress={() => handleLogPlannedItem(item, meal.type)}
                          style={styles.logToDiaryBtn}
                        >
                          <Ionicons name="checkmark-circle-outline" size={16} color={colors.primaryDark} />
                          <Text style={styles.logToDiaryText}>Ate This</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </Card>
          )}
        </View>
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
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  summaryTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardHeaderTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  metricRow: {
    marginBottom: spacing.xs,
  },
  metricLabelRow: {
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
  metricValueText: {
    fontSize: typography.sizes.caption,
  },
  currentVal: {
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  targetVal: {
    color: colors.textMuted,
  },
  metricSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  subLeft: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textSecondary,
  },
  subRight: {
    fontSize: typography.sizes.caption - 1,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  noticeBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  noticeText: {
    flex: 1,
    fontSize: typography.sizes.caption - 1,
    color: '#92400E',
    lineHeight: 16,
  },
  tabToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: borderRadius.md,
    padding: 3,
    marginBottom: spacing.md,
  },
  tabToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  tabToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    ...shadows.sm,
  },
  tabToggleText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  tabToggleTextActive: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  mealsContainer: {
    gap: spacing.md,
  },
  mealCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  mealTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mealIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  mealName: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  mealSubtotal: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    backgroundColor: '#F0FDF4',
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  addBtnText: {
    fontSize: typography.sizes.caption,
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
  },
  emptyMealBox: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    backgroundColor: '#F8FAF8',
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptyMealText: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
  },
  loggedItemsList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  loggedItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAF8',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  entryFoodName: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  entryDetails: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
  },
  timetableContainer: {
    gap: spacing.md,
  },
  daysPillRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dayPillActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0FDF4',
  },
  dayPillText: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  dayPillTextActive: {
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  dayPlanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dayPlanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dayPlanTitle: {
    fontSize: typography.sizes.bodyLg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  timetableMealSection: {
    marginBottom: spacing.md,
  },
  timetableMealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timetableMealTitle: {
    fontSize: typography.sizes.bodySm,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  timetableMealMeta: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
  },
  timetableItemsList: {
    gap: 4,
  },
  timetableItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAF8',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  timetableFoodName: {
    fontSize: typography.sizes.bodySm,
    color: colors.textPrimary,
    fontWeight: typography.weights.medium,
  },
  timetableFoodGrams: {
    fontSize: typography.sizes.caption - 1,
    color: colors.textMuted,
    marginTop: 2,
  },
  logToDiaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  logToDiaryText: {
    fontSize: typography.sizes.caption - 1,
    color: colors.primaryDark,
    fontWeight: typography.weights.semibold,
  },
});
