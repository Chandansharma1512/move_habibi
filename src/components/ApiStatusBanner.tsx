import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getHealth } from '@/src/api/health';
import { colors, spacing } from '@/src/theme/tokens';
import { AppText } from './ui/AppText';

export function ApiStatusBanner() {
  const { t } = useTranslation();
  const { data, refetch, isFetching } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    refetchInterval: 60_000,
  });

  const dbDown = data?.database?.connected === false;
  if (!dbDown) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <AppText variant="caption" style={styles.text}>
        {t('common.apiUnavailable')}
      </AppText>
      <Pressable onPress={() => void refetch()} disabled={isFetching}>
        <AppText variant="caption" style={styles.retry}>
          {t('common.retry')}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.inkSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  text: {
    color: colors.sand,
    flex: 1,
  },
  retry: {
    color: colors.paper,
    textDecorationLine: 'underline',
  },
});
