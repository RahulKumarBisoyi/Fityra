/**
 * Fityra Unified App State & Persistence Context
 *
 * Single source of truth for:
 * - User Profile & Calculated BMI
 * - Energy & Protein Targets (Mifflin-St Jeor + under-18 safety)
 * - Food Diary & Logged Meals (with AsyncStorage persistence)
 * - Weekly Monday-to-Sunday Meal Timetable
 * - Workout History & Active Streaks
 * - Weigh-In Records
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { INITIAL_ONBOARDING_DATA } from '../modules/onboarding/onboardingSchema.js';
import { DEFAULT_ANONYMOUS_PROFILE } from '../modules/auth/authContracts.js';
import {
  calculateBMI,
  calculateEnergyAndProteinTargets,
} from '../modules/nutrition/nutritionEngine.js';
import {
  generateWeeklyMealTimetable,
  replaceTimetableItem,
} from '../modules/nutrition/mealTimetableEngine.js';
import {
  getTodayDateString,
  createDiaryEntry,
  addDiaryEntry,
  updateDiaryEntry,
  deleteDiaryEntry,
  getDailyDiarySummary,
} from '../modules/nutrition/foodDiaryEngine.js';
import {
  STORAGE_KEYS,
  getItem,
  saveItem,
  clearAllFityraData,
} from '../services/storageService.js';

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [onboardingData, setOnboardingData] = useState(INITIAL_ONBOARDING_DATA);
  const [userProfile, setUserProfile] = useState(DEFAULT_ANONYMOUS_PROFILE);
  const [loggedMeals, setLoggedMeals] = useState([]);
  const [mealTimetable, setMealTimetable] = useState(null);
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [weighIns, setWeighIns] = useState([]);
  const [streaks, setStreaks] = useState({
    currentStreak: 0,
    longestStreak: 0,
    lastWorkoutDate: null,
    totalWorkoutsCompleted: 0,
    totalWorkoutMinutes: 0,
  });

  // Calculate current BMI
  const currentBMI = useMemo(() => {
    const weight = Number(onboardingData.currentWeightKg) || 70;
    const height = Number(onboardingData.heightCm) || 170;
    return calculateBMI(weight, height);
  }, [onboardingData.currentWeightKg, onboardingData.heightCm]);

  // Calculate energy & protein targets dynamically
  const energyTargets = useMemo(() => {
    return calculateEnergyAndProteinTargets({
      weightKg: Number(onboardingData.currentWeightKg) || 70,
      heightCm: Number(onboardingData.heightCm) || 170,
      age: Number(onboardingData.age) || 28,
      goal: onboardingData.goal || 'weight_loss',
      activityLevel: onboardingData.activityLevel || 'lightly_active',
    });
  }, [
    onboardingData.currentWeightKg,
    onboardingData.heightCm,
    onboardingData.age,
    onboardingData.goal,
    onboardingData.activityLevel,
  ]);

  // Hydrate all state from local storage on launch
  useEffect(() => {
    async function hydrateApp() {
      try {
        const [
          savedProfile,
          savedOnboarding,
          savedMeals,
          savedTimetable,
          savedWorkouts,
          savedWeighIns,
          savedStreaks,
        ] = await Promise.all([
          getItem(STORAGE_KEYS.PROFILE),
          getItem(STORAGE_KEYS.ONBOARDING),
          getItem(STORAGE_KEYS.LOGGED_MEALS, []),
          getItem(STORAGE_KEYS.MEAL_TIMETABLE),
          getItem(STORAGE_KEYS.WORKOUT_HISTORY, []),
          getItem(STORAGE_KEYS.WEIGH_INS, []),
          getItem(STORAGE_KEYS.STREAKS, {
            currentStreak: 0,
            longestStreak: 0,
            lastWorkoutDate: null,
            totalWorkoutsCompleted: 0,
            totalWorkoutMinutes: 0,
          }),
        ]);

        if (savedProfile) setUserProfile(savedProfile);
        if (savedOnboarding) {
          setOnboardingData(savedOnboarding);
          setHasCompletedOnboarding(true);
        }
        if (Array.isArray(savedMeals)) setLoggedMeals(savedMeals);
        if (Array.isArray(savedWorkouts)) setWorkoutHistory(savedWorkouts);
        if (Array.isArray(savedWeighIns)) setWeighIns(savedWeighIns);
        if (savedStreaks) setStreaks(savedStreaks);

        if (savedTimetable) {
          setMealTimetable(savedTimetable);
        } else if (savedOnboarding) {
          const calcTargets = calculateEnergyAndProteinTargets({
            weightKg: Number(savedOnboarding.currentWeightKg) || 70,
            heightCm: Number(savedOnboarding.heightCm) || 170,
            age: Number(savedOnboarding.age) || 28,
            goal: savedOnboarding.goal || 'weight_loss',
            activityLevel: savedOnboarding.activityLevel || 'lightly_active',
          });
          const initialTable = generateWeeklyMealTimetable(
            calcTargets.targetCalories,
            calcTargets.targetProteinGrams,
            savedOnboarding.foodPreference
          );
          setMealTimetable(initialTable);
          await saveItem(STORAGE_KEYS.MEAL_TIMETABLE, initialTable);
        }
      } catch (err) {
        console.warn('[AppStateContext] Hydration warning:', err);
      } finally {
        setIsHydrated(true);
      }
    }

    hydrateApp();
  }, []);

  // Complete onboarding action
  const completeOnboarding = useCallback(
    async (data) => {
      setOnboardingData(data);
      setHasCompletedOnboarding(true);

      const updatedProfile = {
        ...userProfile,
        displayName: 'Fityra Explorer',
        goal: data.goal,
        currentWeightKg: data.currentWeightKg,
        targetWeightKg: data.targetWeightKg,
        foodPreference: data.foodPreference,
      };
      setUserProfile(updatedProfile);

      // Generate initial weekly meal timetable matching calculated targets
      const initialTable = generateWeeklyMealTimetable(
        energyTargets.targetCalories,
        energyTargets.targetProteinGrams,
        data.foodPreference
      );
      setMealTimetable(initialTable);

      // Initial weigh-in record
      const initialWeighIn = {
        id: `weigh_${Date.now()}`,
        date: getTodayDateString(),
        weightKg: Number(data.currentWeightKg) || 70,
        bmi: calculateBMI(Number(data.currentWeightKg) || 70, Number(data.heightCm) || 170).bmi,
      };
      setWeighIns([initialWeighIn]);

      await Promise.all([
        saveItem(STORAGE_KEYS.ONBOARDING, data),
        saveItem(STORAGE_KEYS.PROFILE, updatedProfile),
        saveItem(STORAGE_KEYS.MEAL_TIMETABLE, initialTable),
        saveItem(STORAGE_KEYS.WEIGH_INS, [initialWeighIn]),
      ]);
    },
    [userProfile, energyTargets]
  );

  // Update profile / measurements dynamically
  const updateProfile = useCallback(
    async (newFields) => {
      const updatedOnboarding = { ...onboardingData, ...newFields };
      setOnboardingData(updatedOnboarding);

      const updatedProfile = { ...userProfile, ...newFields };
      setUserProfile(updatedProfile);

      await Promise.all([
        saveItem(STORAGE_KEYS.ONBOARDING, updatedOnboarding),
        saveItem(STORAGE_KEYS.PROFILE, updatedProfile),
      ]);
    },
    [onboardingData, userProfile]
  );

  // Food Diary: Add new food log entry with duplicate debounce
  const addFoodLog = useCallback(
    async ({ food, grams, mealType, date = getTodayDateString(), source = 'manual' }) => {
      const entry = createDiaryEntry({ food, grams, mealType, date, source });
      setLoggedMeals((prev) => {
        const updated = addDiaryEntry(prev, entry);
        saveItem(STORAGE_KEYS.LOGGED_MEALS, updated);
        return updated;
      });
      return entry;
    },
    []
  );

  // Food Diary: Update an existing entry
  const updateFoodLog = useCallback(async (entryId, updates) => {
    setLoggedMeals((prev) => {
      const updated = updateDiaryEntry(prev, entryId, updates);
      saveItem(STORAGE_KEYS.LOGGED_MEALS, updated);
      return updated;
    });
  }, []);

  // Food Diary: Delete an entry
  const deleteFoodLog = useCallback(async (entryId) => {
    setLoggedMeals((prev) => {
      const updated = deleteDiaryEntry(prev, entryId);
      saveItem(STORAGE_KEYS.LOGGED_MEALS, updated);
      return updated;
    });
  }, []);

  // Timetable: Refresh weekly timetable
  const refreshMealTimetable = useCallback(
    async (customPref = null) => {
      const pref = customPref || onboardingData.foodPreference;
      const newTable = generateWeeklyMealTimetable(
        energyTargets.targetCalories,
        energyTargets.targetProteinGrams,
        pref
      );
      setMealTimetable(newTable);
      await saveItem(STORAGE_KEYS.MEAL_TIMETABLE, newTable);
      return newTable;
    },
    [onboardingData.foodPreference, energyTargets]
  );

  // Timetable: Replace item in timetable
  const replaceMealInTimetable = useCallback(
    async (day, mealType, oldFoodId, newFoodId, newGrams) => {
      if (!mealTimetable) return;
      const updated = replaceTimetableItem(
        mealTimetable,
        day,
        mealType,
        oldFoodId,
        newFoodId,
        newGrams
      );
      setMealTimetable(updated);
      await saveItem(STORAGE_KEYS.MEAL_TIMETABLE, updated);
    },
    [mealTimetable]
  );

  // Log completed workout session & update streak
  const logCompletedWorkout = useCallback(
    async (workoutData) => {
      const now = Date.now();
      const today = getTodayDateString();
      const newRecord = {
        id: `workout_${now}`,
        date: today,
        timestampMs: now,
        routineTitle: workoutData.routineTitle || 'Guided Workout',
        durationSeconds: workoutData.durationSeconds || 0,
        durationMinutes: Math.round((workoutData.durationSeconds || 0) / 60),
        exercisesCompleted: workoutData.exercisesCompleted || [],
        totalExercises: workoutData.totalExercises || 4,
        caloriesBurned: workoutData.caloriesBurned || 0,
        status: workoutData.status || 'completed',
        completedAt: new Date(now).toISOString(),
      };

      setWorkoutHistory((prev) => {
        const updated = [newRecord, ...prev];
        saveItem(STORAGE_KEYS.WORKOUT_HISTORY, updated);
        return updated;
      });

      // Update streaks
      setStreaks((prev) => {
        let newStreak = prev.currentStreak;
        if (prev.lastWorkoutDate !== today) {
          newStreak = prev.currentStreak + 1;
        }
        const updatedStreaks = {
          currentStreak: newStreak,
          longestStreak: Math.max(prev.longestStreak, newStreak),
          lastWorkoutDate: today,
          totalWorkoutsCompleted: prev.totalWorkoutsCompleted + 1,
          totalWorkoutMinutes: prev.totalWorkoutMinutes + Math.round((workoutData.durationSeconds || 0) / 60),
        };
        saveItem(STORAGE_KEYS.STREAKS, updatedStreaks);
        return updatedStreaks;
      });

      return newRecord;
    },
    []
  );

  // Log weigh-in record
  const logWeighIn = useCallback(
    async (weightKg, date = getTodayDateString()) => {
      const numericWeight = Math.round(Number(weightKg) * 10) / 10;
      const height = Number(onboardingData.heightCm) || 170;
      const bmiCalc = calculateBMI(numericWeight, height);

      const record = {
        id: `weigh_${Date.now()}`,
        date,
        weightKg: numericWeight,
        bmi: bmiCalc.bmi,
      };

      setWeighIns((prev) => {
        const updated = [record, ...prev];
        saveItem(STORAGE_KEYS.WEIGH_INS, updated);
        return updated;
      });

      // Also update current weight in profile
      updateProfile({ currentWeightKg: String(numericWeight) });
      return record;
    },
    [onboardingData.heightCm, updateProfile]
  );

  // Reset all application data
  const resetAllData = useCallback(async () => {
    await clearAllFityraData();
    setOnboardingData(INITIAL_ONBOARDING_DATA);
    setUserProfile(DEFAULT_ANONYMOUS_PROFILE);
    setHasCompletedOnboarding(false);
    setLoggedMeals([]);
    setMealTimetable(null);
    setWorkoutHistory([]);
    setWeighIns([]);
    setStreaks({
      currentStreak: 0,
      longestStreak: 0,
      lastWorkoutDate: null,
      totalWorkoutsCompleted: 0,
      totalWorkoutMinutes: 0,
    });
  }, []);

  // Today's unified diary summary
  const todayDiary = useMemo(() => {
    return getDailyDiarySummary(loggedMeals, getTodayDateString());
  }, [loggedMeals]);

  return (
    <AppStateContext.Provider
      value={{
        isHydrated,
        hasCompletedOnboarding,
        onboardingData,
        userProfile,
        currentBMI,
        energyTargets,
        loggedMeals,
        todayDiary,
        mealTimetable,
        workoutHistory,
        weighIns,
        streaks,
        completeOnboarding,
        updateProfile,
        addFoodLog,
        updateFoodLog,
        deleteFoodLog,
        refreshMealTimetable,
        replaceMealInTimetable,
        logCompletedWorkout,
        logWeighIn,
        resetAllData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

export default AppStateContext;
