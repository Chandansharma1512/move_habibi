import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { SelectField } from '@/src/components/ui/SelectField';
import { createWanted } from '@/src/api/wanted';
import { listMakes, listModelsForMake } from '@/src/api/catalog';
import { useAuth } from '@/src/providers/AuthProvider';
import { ApiClientError, type Locale } from '@/src/types/api';
import { colors, emirateOptions, spacing } from '@/src/theme/tokens';
import { digitsOnly } from '@/src/utils/digits';
import { YEAR_OPTIONS } from '@/src/utils/vehicleFilters';
import { useNativeBottomInset } from '@/src/utils/safeArea';

export default function NewWantedScreen() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();
  const isAr = i18n.language === 'ar';

  const [title, setTitle] = useState('');
  const [makeId, setMakeId] = useState('');
  const [modelId, setModelId] = useState('');
  const [emirate, setEmirate] = useState('');
  const [yearMin, setYearMin] = useState('');
  const [yearMax, setYearMax] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const makes = useQuery({
    queryKey: ['catalog', 'makes'],
    queryFn: listMakes,
    staleTime: 60_000 * 30,
    retry: 1,
  });

  const models = useQuery({
    queryKey: ['catalog', 'models', makeId],
    queryFn: () => listModelsForMake(makeId),
    enabled: !!makeId,
    staleTime: 60_000 * 30,
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: () =>
      createWanted({
        title,
        make_id: makeId || undefined,
        model_id: modelId || undefined,
        emirate: emirate || undefined,
        year_min: yearMin ? Number(yearMin) : undefined,
        year_max: yearMax ? Number(yearMax) : undefined,
        price_max: priceMax ? Number(priceMax) : undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => router.replace(`/${locale}/wanted` as `/`),
    onError: (err) =>
      setError(err instanceof ApiClientError ? err.message : t('common.error')),
  });

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.content}>
          <AppText muted>{t('wanted.authRequired')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]}>
        <AppText variant="title">{t('wanted.new')}</AppText>
        <AppText variant="caption">{t('wanted.rulesNote')}</AppText>
        <TextField
          label={t('wanted.titleLabel')}
          value={title}
          onChangeText={setTitle}
        />
        {!makes.isError ? (
          <>
            <SelectField
              label={t('home.make')}
              value={makeId}
              options={
                makes.data?.map((m) => ({
                  value: m.id,
                  label: isAr && m.name_ar ? m.name_ar : m.name,
                })) ?? []
              }
              onChange={(id) => {
                setMakeId(id);
                setModelId('');
              }}
              clearable
              clearLabel={t('filters.any')}
            />
            <SelectField
              label={t('home.model')}
              value={modelId}
              options={
                models.data?.map((m) => ({
                  value: m.id,
                  label: isAr && m.name_ar ? m.name_ar : m.name,
                })) ?? []
              }
              onChange={setModelId}
              clearable
              clearLabel={t('filters.any')}
              disabled={!makeId}
            />
          </>
        ) : (
          <AppText variant="caption" style={{ color: colors.sandDeep }}>
            {t('filters.catalogUnavailable')}
          </AppText>
        )}
        <SelectField
          label={t('home.emirate')}
          value={emirate}
          options={emirateOptions.map((e) => ({ value: e, label: e }))}
          onChange={setEmirate}
          clearable
          clearLabel={t('filters.any')}
        />
        <View style={styles.row}>
          <View style={styles.half}>
            <SelectField
              label={t('wanted.yearFrom')}
              value={yearMin}
              options={YEAR_OPTIONS}
              onChange={setYearMin}
              clearable
              clearLabel={t('filters.anyYear')}
            />
          </View>
          <View style={styles.half}>
            <SelectField
              label={t('wanted.yearTo')}
              value={yearMax}
              options={YEAR_OPTIONS}
              onChange={setYearMax}
              clearable
              clearLabel={t('filters.anyYear')}
            />
          </View>
        </View>
        <TextField
          label={t('home.priceUpTo')}
          value={priceMax}
          onChangeText={(v) => setPriceMax(digitsOnly(v))}
          keyboardType="number-pad"
          inputMode="numeric"
        />
        <TextField
          label={t('wanted.notes')}
          value={notes}
          onChangeText={setNotes}
          multiline
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('wanted.submit')}
          loading={mutation.isPending}
          disabled={!title.trim()}
          onPress={() => {
            setError(null);
            void mutation.mutateAsync();
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
});
