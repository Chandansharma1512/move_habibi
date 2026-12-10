import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { listMakes, listModelsForMake } from '@/src/api/catalog';
import { TextField } from '@/src/components/ui/TextField';
import { SelectField } from '@/src/components/ui/SelectField';
import { Button } from '@/src/components/ui/Button';
import { AppText } from '@/src/components/ui/AppText';
import { colors, emirateOptions, radii, spacing } from '@/src/theme/tokens';
import {
  BODY_OPTIONS,
  FUEL_OPTIONS,
  TRANSMISSION_OPTIONS,
  type BrowseFilterState,
} from '@/src/utils/vehicleFilters';

type Props = {
  value: BrowseFilterState;
  onChange: (next: BrowseFilterState) => void;
  onApply: () => void;
  onReset: () => void;
  /** Compact hero-style subset (make / model / emirate / price) */
  compact?: boolean;
  /** Emphasize Apply as primary marketplace CTA */
  stickyActions?: boolean;
  title?: string;
};

export function VehicleFiltersForm({
  value,
  onChange,
  onApply,
  onReset,
  compact,
  stickyActions,
  title,
}: Props) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const makes = useQuery({
    queryKey: ['catalog', 'makes'],
    queryFn: listMakes,
    staleTime: 60_000 * 30,
    retry: 1,
  });

  const models = useQuery({
    queryKey: ['catalog', 'models', value.make_id],
    queryFn: () => listModelsForMake(value.make_id),
    enabled: !!value.make_id,
    staleTime: 60_000 * 30,
    retry: 1,
  });

  const set = <K extends keyof BrowseFilterState>(key: K, v: BrowseFilterState[K]) => {
    const next = { ...value, [key]: v };
    if (key === 'make_id') next.model_id = '';
    onChange(next);
  };

  const makeOptions =
    makes.data?.map((m) => ({
      value: m.id,
      label: isAr && m.name_ar ? m.name_ar : m.name,
    })) ?? [];

  const modelOptions =
    models.data?.map((m) => ({
      value: m.id,
      label: isAr && m.name_ar ? m.name_ar : m.name,
    })) ?? [];

  const emirateSelect = emirateOptions.map((e) => ({ value: e, label: e }));

  return (
    <View style={styles.wrap}>
      {title ? (
        <View style={styles.titleBlock}>
          <View style={styles.titleRule} />
          <AppText variant="title" style={styles.title}>
            {title}
          </AppText>
        </View>
      ) : null}

      <TextField
        label={t('browse.keyword')}
        value={value.q}
        onChangeText={(q) => set('q', q)}
        placeholder={t('home.searchCars')}
      />

      {makes.isError ? (
        <AppText variant="caption" style={{ color: colors.sandDeep, marginBottom: spacing.sm }}>
          {t('filters.catalogUnavailable')}
        </AppText>
      ) : (
        <>
          <SelectField
            label={t('home.make')}
            placeholder={t('home.make')}
            value={value.make_id}
            options={makeOptions}
            onChange={(make_id) => set('make_id', make_id)}
            clearable
            clearLabel={t('filters.any')}
            disabled={makes.isLoading}
          />
          <SelectField
            label={t('home.model')}
            placeholder={t('home.model')}
            value={value.model_id}
            options={modelOptions}
            onChange={(model_id) => set('model_id', model_id)}
            clearable
            clearLabel={t('filters.any')}
            disabled={!value.make_id || models.isLoading}
          />
        </>
      )}

      <SelectField
        label={t('home.emirate')}
        placeholder={t('home.emirate')}
        value={value.emirate}
        options={emirateSelect}
        onChange={(emirate) => set('emirate', emirate)}
        clearable
        clearLabel={t('filters.any')}
      />

      <TextField
        label={t('home.priceUpTo')}
        value={value.price_max}
        onChangeText={(price_max) => set('price_max', price_max)}
        keyboardType="numeric"
      />

      {!compact ? (
        <>
          <TextField
            label={t('filters.priceMin')}
            value={value.price_min}
            onChangeText={(price_min) => set('price_min', price_min)}
            keyboardType="numeric"
          />
          <TextField
            label={t('filters.city')}
            value={value.city}
            onChangeText={(city) => set('city', city)}
          />
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label={t('filters.yearMin')}
                value={value.year_min}
                onChangeText={(year_min) => set('year_min', year_min)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label={t('filters.yearMax')}
                value={value.year_max}
                onChangeText={(year_max) => set('year_max', year_max)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label={t('filters.mileageMin')}
                value={value.mileage_min}
                onChangeText={(mileage_min) => set('mileage_min', mileage_min)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label={t('filters.mileageMax')}
                value={value.mileage_max}
                onChangeText={(mileage_max) => set('mileage_max', mileage_max)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <SelectField
            label={t('sell.transmission')}
            value={value.transmission}
            options={TRANSMISSION_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(transmission) => set('transmission', transmission)}
            clearable
            clearLabel={t('filters.any')}
          />
          <SelectField
            label={t('sell.fuel')}
            value={value.fuel_type}
            options={FUEL_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(fuel_type) => set('fuel_type', fuel_type)}
            clearable
            clearLabel={t('filters.any')}
          />
          <SelectField
            label={t('sell.body')}
            value={value.body_type}
            options={BODY_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(body_type) => set('body_type', body_type)}
            clearable
            clearLabel={t('filters.any')}
          />
          <TextField
            label={t('sell.colour')}
            value={value.colour}
            onChangeText={(colour) => set('colour', colour)}
          />
        </>
      ) : null}

      <View style={[styles.actions, stickyActions && styles.actionsSticky]}>
        <Button label={t('browse.apply')} onPress={onApply} style={styles.applyBtn} />
        <Button label={t('browse.reset')} variant="secondary" onPress={onReset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  titleBlock: { gap: 10, marginBottom: spacing.sm },
  titleRule: {
    width: 32,
    height: 3,
    backgroundColor: colors.sand,
    borderRadius: 2,
  },
  title: { fontSize: 22, lineHeight: 28 },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  actionsSticky: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  applyBtn: {
    minHeight: 54,
    borderRadius: radii.sm,
  },
});
