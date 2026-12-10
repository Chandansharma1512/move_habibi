import React from 'react';
import { Platform } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { BrowseCarsScreen } from '@/src/features/browse/BrowseCarsScreen';
import { browseQueryString, filtersFromParams } from '@/src/utils/vehicleFilters';
import type { Locale } from '@/src/types/api';

/**
 * Legacy / SEO `/cars` list route.
 * On native, bounce into the Browse tab so the tab bar stays and switches feel native.
 * Web keeps `/cars` for existing links and SeoHead canonical paths.
 */
export default function CarsIndexScreen() {
  const params = useLocalSearchParams();
  const locale = (params.locale === 'ar' ? 'ar' : 'en') as Locale;

  if (Platform.OS !== 'web') {
    const state = filtersFromParams(
      params as Record<string, string | string[] | undefined>,
    );
    return <Redirect href={`/${locale}/browse${browseQueryString(state)}` as `/`} />;
  }

  return <BrowseCarsScreen pathSegment="cars" />;
}
