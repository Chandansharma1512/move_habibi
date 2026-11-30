import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { getSellDraftId } from '@/src/features/sell/draftStore';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

/**
 * Photo step scaffold — native image picker / multipart upload wired in a follow-up.
 * Continue is allowed for draft preview when a draft id exists (API enforces 4–15 on submit).
 */
export default function SellPhotosScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const draftId = getSellDraftId();
  const [note] = useState('0/15');

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <SellProgress active="photos" />
        <AppText variant="title">
          {t('sell.photoCount')} · {note}
        </AppText>
        <AppText muted>{t('sell.photoHint')}</AppText>
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.slot}>
              <AppText variant="caption" style={{ color: colors.paper }}>
                +
              </AppText>
            </View>
          ))}
        </View>
        <AppText variant="caption">
          Draft: {draftId ?? 'none'} — use device picker in next iteration; API field `photos`.
        </AppText>
        <View style={styles.actions}>
          <Button
            label={t('sell.back')}
            variant="secondary"
            onPress={() => router.push(`/${locale}/sell/details` as `/`)}
          />
          <Button
            label={t('sell.continuePreview')}
            disabled={!draftId}
            onPress={() => router.push(`/${locale}/sell/preview` as `/`)}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: {
    width: 96,
    height: 96,
    backgroundColor: colors.inkSoft,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
