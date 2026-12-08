import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ErrorState';
import { SeoHead } from '@/src/components/SeoHead';
import { listFaqs } from '@/src/api/cms';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function FaqsScreen() {
  const { t, i18n } = useTranslation();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const isAr = locale === 'ar' || i18n.language === 'ar';
  const query = useQuery({ queryKey: ['faqs'], queryFn: listFaqs });

  return (
    <Screen>
      <SeoHead
        title={t('cms.faqs')}
        description={t('supportLine')}
        path={`/${locale}/faqs`}
        locale={locale}
      />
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
          {query.data!.map((faq) => {
            const question = isAr
              ? faq.question_ar || faq.question || faq.question_en || ''
              : faq.question || faq.question_en || '';
            const answer = isAr
              ? faq.answer_ar || faq.answer || faq.answer_en || ''
              : faq.answer || faq.answer_en || '';
            return (
              <Surface key={faq.id} elevated>
                <AppText variant="label">{question}</AppText>
                <AppText muted style={{ lineHeight: 22 }}>
                  {answer}
                </AppText>
              </Surface>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
