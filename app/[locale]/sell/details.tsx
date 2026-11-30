import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { getSellDraftId, setSellDraftId } from '@/src/features/sell/draftStore';
import { listMakes, listModelsForMake } from '@/src/api/catalog';
import { createDraft, updateDraft } from '@/src/api/vehicles';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, emirateOptions, spacing } from '@/src/theme/tokens';
import { ApiClientError, type Locale } from '@/src/types/api';

export default function SellDetailsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const [makeId, setMakeId] = useState('');
  const [modelId, setModelId] = useState('');
  const [year, setYear] = useState('2020');
  const [price, setPrice] = useState('');
  const [mileage, setMileage] = useState('');
  const [emirate, setEmirate] = useState('Dubai');
  const [city, setCity] = useState('');
  const [trim, setTrim] = useState('');
  const [colour, setColour] = useState('');
  const [transmission, setTransmission] = useState('automatic');
  const [fuel, setFuel] = useState('petrol');
  const [description, setDescription] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [error, setError] = useState<string | null>(null);

  const makes = useQuery({ queryKey: ['makes'], queryFn: listMakes });
  const models = useQuery({
    queryKey: ['models', makeId],
    queryFn: () => listModelsForMake(makeId),
    enabled: !!makeId,
  });

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        make_id: makeId,
        model_id: modelId,
        year: Number(year),
        price_aed: Number(price),
        mileage_km: Number(mileage),
        emirate,
        city: city || undefined,
        trim: trim || undefined,
        colour: colour || undefined,
        transmission: transmission as 'automatic',
        fuel_type: fuel as 'petrol',
        description: description || undefined,
        description_ar: descriptionAr || undefined,
        listing_type: 'private' as const,
      };
      const existing = getSellDraftId();
      if (existing) return updateDraft(existing, body);
      return createDraft(body);
    },
    onSuccess: (vehicle) => {
      setSellDraftId(vehicle.id);
      router.push(`/${locale}/sell/photos` as `/`);
    },
    onError: (err) => {
      setError(err instanceof ApiClientError ? err.message : t('common.error'));
    },
  });

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.content}>
          <SellProgress active="details" />
          <AppText muted>{t('sell.authRequired')}</AppText>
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
      <ScrollView contentContainerStyle={styles.content}>
        <SellProgress active="details" />

        <AppText variant="caption" muted>
          Makes: {(makes.data ?? []).map((m) => m.name).slice(0, 8).join(', ') || '—'}
          {makes.isError ? ` (${t('common.apiUnavailable')})` : ''}
        </AppText>
        <TextField
          label={`${t('home.make')} (UUID)`}
          value={makeId}
          onChangeText={(v) => {
            setMakeId(v);
            setModelId('');
          }}
          placeholder={(makes.data ?? [])[0]?.id ?? 'make_id'}
        />
        <TextField
          label={`${t('home.model')} (UUID)`}
          value={modelId}
          onChangeText={setModelId}
          placeholder={(models.data ?? [])[0]?.id ?? 'model_id'}
        />
        <TextField label={t('sell.year')} value={year} onChangeText={setYear} keyboardType="numeric" />
        <TextField label={t('sell.price')} value={price} onChangeText={setPrice} keyboardType="numeric" />
        <TextField label={t('sell.mileage')} value={mileage} onChangeText={setMileage} keyboardType="numeric" />
        <TextField
          label={t('home.emirate')}
          value={emirate}
          onChangeText={setEmirate}
          placeholder={emirateOptions.join(' / ')}
        />
        <TextField label={t('sell.city')} value={city} onChangeText={setCity} />
        <TextField label={t('sell.trim')} value={trim} onChangeText={setTrim} />
        <TextField label={t('sell.colour')} value={colour} onChangeText={setColour} />
        <TextField label={t('sell.transmission')} value={transmission} onChangeText={setTransmission} />
        <TextField label={t('sell.fuel')} value={fuel} onChangeText={setFuel} />
        <TextField
          label={t('sell.descriptionEn')}
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />
        <TextField
          label={t('sell.descriptionAr')}
          value={descriptionAr}
          onChangeText={setDescriptionAr}
          multiline
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}

        <Button
          label={t('sell.saveContinue')}
          loading={save.isPending}
          onPress={() => {
            setError(null);
            void save.mutateAsync();
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
});
