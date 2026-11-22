import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Non-sensitive local preferences only (theme, language, onboarding flag).
 * Tokens and secrets go in expo-secure-store (AGENTS.md rule 5) — never here.
 */
export const storageKeys = {
  themeMode: 'gigwork.pref.themeMode',
  language: 'gigwork.pref.language',
  onboardingDone: 'gigwork.pref.onboardingDone',
} as const;
type StorageKey = (typeof storageKeys)[keyof typeof storageKeys];

export async function readPref(key: StorageKey): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function writePref(key: StorageKey, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Preferences are best-effort; the app keeps working with defaults.
  }
}
