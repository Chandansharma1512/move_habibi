import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '@/src/types/api';

const LOCALE_KEY = 'mh_locale';

export async function getStoredLocale(): Promise<Locale | null> {
  try {
    const value = await AsyncStorage.getItem(LOCALE_KEY);
    if (value === 'en' || value === 'ar') return value;
  } catch {
    /* ignore */
  }
  return null;
}

export async function setStoredLocale(locale: Locale): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* ignore */
  }
}
