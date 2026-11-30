import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { getMySubscription } from '@/src/api/dealers';
import { colors, spacing } from '@/src/theme/tokens';

export default function DealerSubscriptionScreen() {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ['dealer-subscription'],
    queryFn: getMySubscription,
  });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">Subscription</AppText>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <AppText muted>
            {query.data
              ? JSON.stringify(query.data, null, 2)
              : t('dealers.packagesPlaceholder')}
          </AppText>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
});
