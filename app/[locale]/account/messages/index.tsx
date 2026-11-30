import { Redirect, useLocalSearchParams } from 'expo-router';
import type { Locale } from '@/src/types/api';

export default function AccountMessagesRedirect() {
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  return <Redirect href={`/${locale}/messages` as `/`} />;
}
