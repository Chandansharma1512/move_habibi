import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Expo Router zeros safe-area insets on web. Use this for native-only
 * clearance (status bar, home indicator, Android nav/gesture bar) so web
 * layout does not shift.
 */
export function nativeInset(value: number): number {
  return Platform.OS === 'web' ? 0 : value;
}

/** Bottom system inset on native; 0 on web. */
export function useNativeBottomInset(): number {
  const insets = useSafeAreaInsets();
  return nativeInset(insets.bottom);
}
