import { Redirect, useLocalSearchParams } from 'expo-router';
import type { Locale } from '@/src/types/api';

/** Sell tab jumps into the listing wizard. */
export default function SellTab() {
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  return <Redirect href={`/${locale}/sell/details` as `/`} />;
}
