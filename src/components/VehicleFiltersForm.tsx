import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { listMakes, listModelsForMake } from '@/src/api/catalog';
import { TextField } from '@/src/components/ui/TextField';
import { SelectField } from '@/src/components/ui/SelectField';
import { Button } from '@/src/components/ui/Button';
import { AppText } from '@/src/components/ui/AppText';
import { colors, emirateOptions, fonts, radii, spacing } from '@/src/theme/tokens';
import { digitsOnly } from '@/src/utils/digits';
import {
  BODY_OPTIONS,
  COLOUR_OPTIONS,
  FUEL_OPTIONS,
  SPECS_OPTIONS,
  STEERING_OPTIONS,
  TRANSMISSION_OPTIONS,
  VEHICLE_TYPE_OPTIONS,
  YEAR_OPTIONS,
  type BrowseFilterState,
} from '@/src/utils/vehicleFilters';

type Props = {
  value: BrowseFilterState;
  onChange: (next: BrowseFilterState) => void;
  onApply: () => void;
  onReset: () => void;
  /** Homepage / compact subset matching the reference search card */
  compact?: boolean;
  stickyActions?: boolean;
  title?: string;
  applyLabel?: string;
};

export function VehicleFiltersForm({
  value,
  onChange,
  onApply,
  onReset,
  compact,
  stickyActions,
  title,
  applyLabel,
}: Props) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const { width } = useWindowDimensions();
  const grid = width >= 760;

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
  const colourOptions = COLOUR_OPTIONS.map((c) => ({ value: c, label: c }));

  const typeField = (
    <SelectField
      dense
      label={t('filters.type')}
      placeholder={t('filters.allTypes')}
      value={value.vehicle_type}
      options={VEHICLE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
      onChange={(vehicle_type) =>
        set('vehicle_type', vehicle_type as BrowseFilterState['vehicle_type'])
      }
      clearable
      clearLabel={t('filters.allTypes')}
    />
  );

  return (
    <View style={styles.wrap}>
      {title ? (
        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title}>
            {title}
          </AppText>
        </View>
      ) : null}

      <View style={compact && grid ? styles.grid : undefined}>
        <View style={compact && grid ? styles.gridItem : undefined}>{typeField}</View>

        {makes.isError ? (
          <AppText variant="caption" style={{ color: colors.sandDeep, marginBottom: spacing.sm }}>
            {t('filters.catalogUnavailable')}
          </AppText>
        ) : (
          <>
            <View style={compact && grid ? styles.gridItem : undefined}>
              <SelectField
                dense
                label={t('home.make')}
                placeholder={t('filters.anyMake')}
                value={value.make_id}
                options={makeOptions}
                onChange={(make_id) => set('make_id', make_id)}
                clearable
                clearLabel={t('filters.anyMake')}
                disabled={makes.isLoading}
              />
            </View>
            <View style={compact && grid ? styles.gridItem : undefined}>
              <SelectField
                dense
                label={t('home.model')}
                placeholder={value.make_id ? t('filters.anyModel') : t('filters.selectMakeFirst')}
                value={value.model_id}
                options={modelOptions}
                onChange={(model_id) => set('model_id', model_id)}
                clearable
                clearLabel={t('filters.anyModel')}
                disabled={!value.make_id || models.isLoading}
              />
            </View>
          </>
        )}

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.bodyType')}
            placeholder={t('filters.anyType')}
            value={value.body_type}
            options={BODY_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(body_type) => set('body_type', body_type)}
            clearable
            clearLabel={t('filters.anyType')}
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <TextField
            dense
            label={t('home.priceUpTo')}
            value={value.price_max}
            onChangeText={(price_max) => set('price_max', digitsOnly(price_max))}
            keyboardType="number-pad"
            inputMode="numeric"
            placeholder="150000"
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.location')}
            placeholder={t('filters.anyEmirate')}
            value={value.emirate}
            options={emirateSelect}
            onChange={(emirate) => set('emirate', emirate)}
            clearable
            clearLabel={t('filters.anyEmirate')}
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.exteriorColour')}
            placeholder={t('filters.anyColour')}
            value={value.colour}
            options={colourOptions}
            onChange={(colour) => set('colour', colour)}
            clearable
            clearLabel={t('filters.anyColour')}
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.fuelType')}
            placeholder={t('filters.anyFuel')}
            value={value.fuel_type}
            options={FUEL_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(fuel_type) => set('fuel_type', fuel_type)}
            clearable
            clearLabel={t('filters.anyFuel')}
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.steering')}
            placeholder={t('filters.anySteering')}
            value={value.steering}
            options={STEERING_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(steering) => set('steering', steering)}
            clearable
            clearLabel={t('filters.anySteering')}
          />
        </View>

        <View style={compact && grid ? styles.gridItem : undefined}>
          <SelectField
            dense
            label={t('filters.minYear')}
            placeholder={t('filters.anyYear')}
            value={value.year_min}
            options={YEAR_OPTIONS}
            onChange={(year_min) => set('year_min', year_min)}
            clearable
            clearLabel={t('filters.anyYear')}
          />
        </View>
      </View>

      {!compact ? (
        <>
          <TextField
            dense
            label={t('browse.keyword')}
            value={value.q}
            onChangeText={(q) => set('q', q)}
            placeholder={t('home.searchCars')}
          />
          <TextField
            dense
            label={t('filters.priceMin')}
            value={value.price_min}
            onChangeText={(price_min) => set('price_min', digitsOnly(price_min))}
            keyboardType="number-pad"
            inputMode="numeric"
          />
          <SelectField
            dense
            label={t('filters.yearMax')}
            placeholder={t('filters.anyYear')}
            value={value.year_max}
            options={YEAR_OPTIONS}
            onChange={(year_max) => set('year_max', year_max)}
            clearable
            clearLabel={t('filters.anyYear')}
          />
          <SelectField
            dense
            label={t('filters.regionalSpecs')}
            placeholder={t('filters.anySpecs')}
            value={value.regional_specs}
            options={SPECS_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={(regional_specs) => set('regional_specs', regional_specs)}
            clearable
            clearLabel={t('filters.anySpecs')}
          />
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                dense
                label={t('filters.mileageMin')}
                value={value.mileage_min}
                onChangeText={(mileage_min) => set('mileage_min', digitsOnly(mileage_min))}
                keyboardType="number-pad"
                inputMode="numeric"
              />
            </View>
            <View style={styles.half}>
              <TextField
                dense
                label={t('filters.mileageMax')}
                value={value.mileage_max}
                onChangeText={(mileage_max) => set('mileage_max', digitsOnly(mileage_max))}
                keyboardType="number-pad"
                inputMode="numeric"
              />
            </View>
          </View>
          <SelectField
            dense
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
        </>
      ) : null}

      <View style={[styles.actions, stickyActions && styles.actionsSticky, compact && grid && styles.actionsRow]}>
        <Button
          label={applyLabel ?? t('browse.apply')}
          onPress={onApply}
          style={styles.applyBtn}
        />
        <Button label={t('browse.reset')} variant="secondary" onPress={onReset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 2 },
  titleBlock: { marginBottom: spacing.sm },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontFamily: fonts.display,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: '18%',
    minWidth: 120,
    flexGrow: 1,
    flexBasis: '15%',
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  actionsRow: { flexDirection: 'row', alignItems: 'center' },
  actionsSticky: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  applyBtn: {
    minHeight: 40,
    borderRadius: radii.sm,
  },
});
