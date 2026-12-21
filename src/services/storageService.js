/**
 * Fityra Offline Storage Service
 * Reliable, local-first persistence using AsyncStorage with graceful in-memory fallback.
 * Strictly adheres to zero-cloud/zero-leak privacy principles.
 */

let AsyncStorage;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch {
  AsyncStorage = null;
}

// In-memory fallback cache (used in Node test runner or if native storage fails)
const memoryCache = new Map();

export const STORAGE_KEYS = {
  PROFILE: '@fityra_profile',
  ONBOARDING: '@fityra_onboarding',
  LOGGED_MEALS: '@fityra_logged_meals',
  MEAL_TIMETABLE: '@fityra_meal_timetable',
  WORKOUT_HISTORY: '@fityra_workout_history',
  WEIGH_INS: '@fityra_weigh_ins',
  STREAKS: '@fityra_streaks',
};

/**
 * Persist an item to storage
 */
export async function saveItem(key, value) {
  try {
    const jsonValue = JSON.stringify(value);
    memoryCache.set(key, jsonValue);
    if (AsyncStorage) {
      await AsyncStorage.setItem(key, jsonValue);
    }
    return true;
  } catch (error) {
    console.warn(`[StorageService] Failed to save ${key}:`, error);
    return false;
  }
}

/**
 * Retrieve an item from storage
 */
export async function getItem(key, defaultValue = null) {
  try {
    let rawValue = null;
    if (AsyncStorage) {
      rawValue = await AsyncStorage.getItem(key);
    }
    if (!rawValue && memoryCache.has(key)) {
      rawValue = memoryCache.get(key);
    }
    if (!rawValue) {
      return defaultValue;
    }
    return JSON.parse(rawValue);
  } catch (error) {
    console.warn(`[StorageService] Failed to get ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Remove an item from storage
 */
export async function removeItem(key) {
  try {
    memoryCache.delete(key);
    if (AsyncStorage) {
      await AsyncStorage.removeItem(key);
    }
    return true;
  } catch (error) {
    console.warn(`[StorageService] Failed to remove ${key}:`, error);
    return false;
  }
}

/**
 * Clear all Fityra application data
 */
export async function clearAllFityraData() {
  try {
    memoryCache.clear();
    if (AsyncStorage) {
      const keys = Object.values(STORAGE_KEYS);
      await AsyncStorage.multiRemove(keys);
    }
    return true;
  } catch (error) {
    console.warn('[StorageService] Failed to clear all data:', error);
    return false;
  }
}
