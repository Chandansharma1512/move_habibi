import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { listFaqs } from '@/src/api/cms';
import { colors, spacing } from '@/src/theme/tokens';

export default function FaqsScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const query = useQuery({ queryKey: ['faqs'], queryFn: listFaqs });

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('cms.faqs')}</AppText>
        {query.isLoading ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : query.isError ? (
          <>
            <AppText muted>{t('cms.stub')}</AppText>
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          </>
        ) : (query.data?.length ?? 0) === 0 ? (
          <AppText muted>{t('cms.stub')}</AppText>
        ) : (
          query.data!.map((faq) => (
            <View key={faq.id} style={styles.item}>
              <AppText variant="label">
                {isAr ? faq.question_ar || faq.question : faq.question}
              </AppText>
              <AppText muted>
                {isAr ? faq.answer_ar || faq.answer : faq.answer}
              </AppText>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md },
  item: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
