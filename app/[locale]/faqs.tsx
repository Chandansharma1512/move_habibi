import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { listFaqs } from '@/src/api/cms';
import { colors, spacing } from '@/src/theme/tokens';

export default function FaqsScreen() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const query = useQuery({ queryKey: ['faqs'], queryFn: listFaqs });

  return (
    <Screen>
      <PageHeader title={t('cms.faqs')} eyebrow={t('brand')} />
      {query.isLoading ? (
        <ActivityIndicator color={colors.tealInk} />
      ) : query.isError ? (
        <Surface>
          <AppText muted>{t('cms.stub')}</AppText>
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        </Surface>
      ) : (query.data?.length ?? 0) === 0 ? (
        <Surface>
          <AppText muted>{t('cms.stub')}</AppText>
        </Surface>
      ) : (
        <View style={{ gap: spacing.md }}>
          {query.data!.map((faq) => (
            <Surface key={faq.id} elevated>
              <AppText variant="label">
                {isAr ? faq.question_ar || faq.question : faq.question}
              </AppText>
              <AppText muted style={{ lineHeight: 22 }}>
                {isAr ? faq.answer_ar || faq.answer : faq.answer}
              </AppText>
            </Surface>
          ))}
        </View>
      )}
    </Screen>
  );
}
