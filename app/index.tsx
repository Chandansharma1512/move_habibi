import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import * as Localization from 'expo-localization';
import { ActivityIndicator, View } from 'react-native';
import { getStoredLocale } from '@/src/utils/localeStorage';
import type { Locale } from '@/src/types/api';
import { colors } from '@/src/theme/tokens';

export default function Index() {
  const [locale, setLocale] = useState<Locale | null>(null);

  useEffect(() => {
    void (async () => {
      const stored = await getStoredLocale();
      if (stored) {
        setLocale(stored);
        return;
      }
      const device = Localization.getLocales()[0]?.languageCode;
      setLocale(device === 'ar' ? 'ar' : 'en');
    })();
  }, []);

  if (!locale) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist }}>
        <ActivityIndicator color={colors.tealInk} />
      </View>
    );
  }

  return <Redirect href={`/${locale}` as `/`} />;
}
