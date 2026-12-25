import { useEffect } from 'react';
import { I18nManager, Platform, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ApiStatusBanner } from '@/src/components/ApiStatusBanner';
import { colors } from '@/src/theme/tokens';
import { setStoredLocale } from '@/src/utils/localeStorage';
import type { Locale } from '@/src/types/api';

export default function LocaleLayout() {
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale: Locale = localeParam === 'ar' ? 'ar' : 'en';
  const { i18n } = useTranslation();

  useEffect(() => {
    void (async () => {
      if (i18n.language !== locale) {
        await i18n.changeLanguage(locale);
      }
      await setStoredLocale(locale);
      const shouldRtl = locale === 'ar';
      if (I18nManager.isRTL !== shouldRtl) {
        I18nManager.allowRTL(shouldRtl);
        I18nManager.forceRTL(shouldRtl);
      }
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        document.documentElement.lang = locale;
        document.documentElement.dir = shouldRtl ? 'rtl' : 'ltr';
      }
    })();
  }, [locale, i18n]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.mist, direction: locale === 'ar' ? 'rtl' : 'ltr' } as object}>
      <ApiStatusBanner />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.mist },
          // Stack pushes for detail/sell/account; returning to tabs should not slide.
          animation: Platform.OS === 'web' ? 'none' : 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            animation: 'none',
            headerShown: false,
          }}
        />
      </Stack>
    </View>
  );
}
