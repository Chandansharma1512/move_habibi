import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { SelectField } from '@/src/components/ui/SelectField';
import { CheckboxField } from '@/src/components/ui/CheckboxField';
import { SellProgress } from '@/src/features/sell/SellProgress';
import { FormSection } from '@/src/features/sell/FormSection';
import {
  getSellDraftId,
  hydrateSellDraftId,
  setSellDraftId,
} from '@/src/features/sell/draftStore';
import { listMakes, listModelsForMake } from '@/src/api/catalog';
import { createDraft, getVehicleById, updateDraft } from '@/src/api/vehicles';
import { getMySubscription } from '@/src/api/dealers';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, emirateOptions, spacing } from '@/src/theme/tokens';
import { digitsOnly } from '@/src/utils/digits';
import {
  COLOUR_OPTIONS,
  SPECS_OPTIONS,
  STEERING_OPTIONS,
  VEHICLE_TYPE_OPTIONS,
} from '@/src/utils/vehicleFilters';
import { useNativeBottomInset } from '@/src/utils/safeArea';
import {
  ApiClientError,
  type FuelType,
  type ListingType,
  type Locale,
  type Transmission,
  type Vehicle,
  type VehicleDraft,
} from '@/src/types/api';

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: currentYear - 1989 }, (_, i) => {
  const y = String(currentYear + 1 - i);
  return { value: y, label: y };
});

function fieldError(
  errors: { field?: string; message: string }[] | null | undefined,
  field: string,
) {
  return errors?.find((e) => e.field === field)?.message;
}

function applyVehicleToForm(
  v: Vehicle,
  setters: {
    setMakeId: (v: string) => void;
    setModelId: (v: string) => void;
    setYear: (v: string) => void;
    setPrice: (v: string) => void;
    setMileage: (v: string) => void;
    setEmirate: (v: string) => void;
    setCity: (v: string) => void;
    setTrim: (v: string) => void;
    setColour: (v: string) => void;
    setColourAr: (v: string) => void;
    setVehicleType: (v: string) => void;
    setRegionalSpecs: (v: string) => void;
    setSteering: (v: string) => void;
    setTransmission: (v: string) => void;
    setFuel: (v: string) => void;
    setBody: (v: string) => void;
    setDoors: (v: string) => void;
    setSeats: (v: string) => void;
    setEngine: (v: string) => void;
    setHp: (v: string) => void;
    setVin: (v: string) => void;
    setTitle: (v: string) => void;
    setTitleAr: (v: string) => void;
    setDescription: (v: string) => void;
    setDescriptionAr: (v: string) => void;
    setAccident: (v: boolean) => void;
    setAccidentDetails: (v: string) => void;
    setService: (v: boolean) => void;
    setServiceDetails: (v: string) => void;
    setWarranty: (v: boolean) => void;
    setWarrantyDetails: (v: string) => void;
    setFinance: (v: boolean) => void;
    setFinanceDetails: (v: string) => void;
    setListingType: (v: ListingType) => void;
  },
) {
  setters.setMakeId(v.make_id || '');
  setters.setModelId(v.model_id || '');
  setters.setYear(String(v.year || currentYear));
  setters.setPrice(v.price_aed != null ? String(v.price_aed) : '');
  setters.setMileage(v.mileage_km != null ? String(v.mileage_km) : '');
  setters.setEmirate(v.emirate || 'Dubai');
  setters.setCity(v.city || '');
  setters.setTrim(v.trim || '');
  setters.setColour(v.colour || '');
  setters.setColourAr(v.colour_ar || '');
  setters.setVehicleType(v.vehicle_type || 'cars');
  setters.setRegionalSpecs(v.regional_specs || '');
  setters.setSteering(v.steering || '');
  setters.setTransmission(v.transmission || 'automatic');
  setters.setFuel(v.fuel_type || 'petrol');
  setters.setBody(v.body_type || '');
  setters.setDoors(v.doors != null ? String(v.doors) : '');
  setters.setSeats(v.seats != null ? String(v.seats) : '');
  setters.setEngine(v.engine_size || '');
  setters.setHp(v.horsepower != null ? String(v.horsepower) : '');
  setters.setVin(v.vin || '');
  setters.setTitle(v.title || '');
  setters.setTitleAr(v.title_ar || '');
  setters.setDescription(v.description || '');
  setters.setDescriptionAr(v.description_ar || '');
  setters.setAccident(!!v.accident_history);
  setters.setAccidentDetails(v.accident_details || '');
  setters.setService(!!v.service_history);
  setters.setServiceDetails(v.service_history_details || '');
  setters.setWarranty(!!v.warranty);
  setters.setWarrantyDetails(v.warranty_details || '');
  setters.setFinance(!!v.outstanding_finance);
  setters.setFinanceDetails(v.finance_details || '');
  setters.setListingType(v.listing_type === 'dealer' ? 'dealer' : 'private');
}

export default function SellDetailsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const { user, loading: authLoading } = useAuth();
  const { locale: localeParam, id: idParam } = useLocalSearchParams<{
    locale: string;
    id?: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const bottomInset = useNativeBottomInset();
  const isAr = i18n.language === 'ar';

  const [ready, setReady] = useState(false);
  const [vehicleId, setVehicleId] = useState<string | null>(null);

  const [makeId, setMakeId] = useState('');
  const [modelId, setModelId] = useState('');
  const [year, setYear] = useState(String(currentYear - 3));
  const [price, setPrice] = useState('');
  const [mileage, setMileage] = useState('');
  const [emirate, setEmirate] = useState('Dubai');
  const [city, setCity] = useState('');
  const [trim, setTrim] = useState('');
  const [colour, setColour] = useState('');
  const [colourAr, setColourAr] = useState('');
  const [vehicleType, setVehicleType] = useState('cars');
  const [regionalSpecs, setRegionalSpecs] = useState('');
  const [steering, setSteering] = useState('');
  const [transmission, setTransmission] = useState('automatic');
  const [fuel, setFuel] = useState('petrol');
  const [body, setBody] = useState('');
  const [doors, setDoors] = useState('');
  const [seats, setSeats] = useState('');
  const [engine, setEngine] = useState('');
  const [hp, setHp] = useState('');
  const [vin, setVin] = useState('');
  const [title, setTitle] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [accident, setAccident] = useState(false);
  const [accidentDetails, setAccidentDetails] = useState('');
  const [service, setService] = useState(false);
  const [serviceDetails, setServiceDetails] = useState('');
  const [warranty, setWarranty] = useState(false);
  const [warrantyDetails, setWarrantyDetails] = useState('');
  const [finance, setFinance] = useState(false);
  const [financeDetails, setFinanceDetails] = useState('');
  const [listingType, setListingType] = useState<ListingType>('private');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    { field?: string; message: string }[] | null
  >(null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    void (async () => {
      if (idParam) {
        await setSellDraftId(idParam);
        setVehicleId(idParam);
      } else {
        const existing = await hydrateSellDraftId();
        setVehicleId(existing);
      }
      setReady(true);
    })();
  }, [idParam]);

  const existing = useQuery({
    queryKey: ['vehicle-edit', vehicleId],
    queryFn: () => getVehicleById(vehicleId!),
    enabled: ready && !!vehicleId && !!user,
    retry: 1,
  });

  useEffect(() => {
    if (!existing.data) return;
    applyVehicleToForm(existing.data, {
      setMakeId,
      setModelId,
      setYear,
      setPrice,
      setMileage,
      setEmirate,
      setCity,
      setTrim,
      setColour,
      setColourAr,
      setVehicleType,
      setRegionalSpecs,
      setSteering,
      setTransmission,
      setFuel,
      setBody,
      setDoors,
      setSeats,
      setEngine,
      setHp,
      setVin,
      setTitle,
      setTitleAr,
      setDescription,
      setDescriptionAr,
      setAccident,
      setAccidentDetails,
      setService,
      setServiceDetails,
      setWarranty,
      setWarrantyDetails,
      setFinance,
      setFinanceDetails,
      setListingType,
    });
  }, [existing.data]);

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

  const subscription = useQuery({
    queryKey: ['dealer-subscription'],
    queryFn: getMySubscription,
    enabled: !!user && (user.role === 'dealer' || listingType === 'dealer'),
    retry: 1,
  });

  const makeOptions = useMemo(
    () =>
      (makes.data ?? []).map((m) => ({
        value: m.id,
        label: isAr && m.name_ar ? m.name_ar : m.name,
      })),
    [makes.data, isAr],
  );
  const modelOptions = useMemo(
    () =>
      (models.data ?? []).map((m) => ({
        value: m.id,
        label: isAr && m.name_ar ? m.name_ar : m.name,
      })),
    [models.data, isAr],
  );

  const validateClient = () => {
    const next: Record<string, string> = {};
    if (!makeId) next.make_id = t('sell.required');
    if (!modelId) next.model_id = t('sell.required');
    const y = Number(year);
    if (!y || y < 1990 || y > currentYear + 1) next.year = t('sell.invalidYear');
    const p = Number(price);
    if (!p || p <= 0) next.price_aed = t('sell.invalidPrice');
    const m = Number(mileage);
    if (Number.isNaN(m) || m < 0) next.mileage_km = t('sell.invalidMileage');
    if (!emirate) next.emirate = t('sell.required');
    setClientErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload: VehicleDraft = {
        make_id: makeId,
        model_id: modelId,
        year: Number(year),
        price_aed: Number(price),
        mileage_km: Number(mileage),
        emirate,
        city: city || undefined,
        trim: trim || undefined,
        colour: colour || undefined,
        colour_ar: colourAr || undefined,
        transmission: (transmission || undefined) as Transmission | undefined,
        fuel_type: (fuel || undefined) as FuelType | undefined,
        body_type: body || undefined,
        specifications: {
          vehicle_type: vehicleType || undefined,
          regional_specs: regionalSpecs || undefined,
          steering: steering || undefined,
        },
        doors: doors ? Number(doors) : undefined,
        seats: seats ? Number(seats) : undefined,
        engine_size: engine || undefined,
        horsepower: hp ? Number(hp) : undefined,
        vin: vin || undefined,
        title: title || undefined,
        title_ar: titleAr || undefined,
        description: description || undefined,
        description_ar: descriptionAr || undefined,
        accident_history: accident,
        accident_details: accident ? accidentDetails || undefined : undefined,
        service_history: service,
        service_history_details: service ? serviceDetails || undefined : undefined,
        warranty,
        warranty_details: warranty ? warrantyDetails || undefined : undefined,
        outstanding_finance: finance,
        finance_details: finance ? financeDetails || undefined : undefined,
        listing_type: listingType,
      };
      const existingId = getSellDraftId() || vehicleId;
      if (existingId) return updateDraft(existingId, payload);
      return createDraft(payload);
    },
    onSuccess: async (vehicle) => {
      await setSellDraftId(vehicle.id);
      setVehicleId(vehicle.id);
      router.push(`/${locale}/sell/photos` as `/`);
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        setError(err.message);
        setFieldErrors(err.errors ?? null);
      } else {
        setError(t('common.error'));
      }
    },
  });

  if (authLoading || !ready) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.tealInk} />
      </View>
    );
  }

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

  const dealerBlocked =
    listingType === 'dealer' &&
    !subscription.isLoading &&
    (subscription.isError || !subscription.data);

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottomInset }]} keyboardShouldPersistTaps="handled">
        <SellProgress active="details" />

        {existing.isLoading && vehicleId ? (
          <ActivityIndicator color={colors.tealInk} />
        ) : null}

        {user.role === 'dealer' || listingType === 'dealer' ? (
          <FormSection title={t('sell.listingType')} defaultOpen>
            <SelectField
              label={t('sell.listingType')}
              value={listingType}
              options={[
                { value: 'private', label: t('browse.private') },
                { value: 'dealer', label: t('browse.dealer') },
              ]}
              onChange={(v) => setListingType(v as ListingType)}
            />
            {listingType === 'dealer' ? (
              <AppText variant="caption" muted>
                {t('sell.dealerEntitlementNote')}
              </AppText>
            ) : null}
            {dealerBlocked ? (
              <View style={styles.gate}>
                <AppText muted>{t('sell.dealerNeedsSubscription')}</AppText>
                <Button
                  label={t('account.packages')}
                  variant="secondary"
                  onPress={() => router.push(`/${locale}/dealer/packages` as `/`)}
                />
              </View>
            ) : null}
          </FormSection>
        ) : null}

        <FormSection title={t('sell.sectionVehicle')} defaultOpen>
          <SelectField
            label={t('sell.vehicleType')}
            value={vehicleType}
            options={VEHICLE_TYPE_OPTIONS.map((o) => ({
              value: o.value,
              label: t(o.labelKey),
            }))}
            onChange={setVehicleType}
          />
          {makes.isError ? (
            <AppText variant="caption" muted>
              {t('filters.catalogUnavailable')}
            </AppText>
          ) : null}
          <SelectField
            label={t('home.make')}
            value={makeId}
            options={makeOptions}
            onChange={(v) => {
              setMakeId(v);
              setModelId('');
            }}
            placeholder={t('sell.selectMake')}
            disabled={makes.isError || makes.isLoading}
          />
          {(clientErrors.make_id || fieldError(fieldErrors, 'make_id')) && (
            <AppText variant="caption" style={styles.err}>
              {clientErrors.make_id || fieldError(fieldErrors, 'make_id')}
            </AppText>
          )}
          <SelectField
            label={t('home.model')}
            value={modelId}
            options={modelOptions}
            onChange={setModelId}
            placeholder={t('sell.selectModel')}
            disabled={!makeId || models.isLoading}
          />
          {(clientErrors.model_id || fieldError(fieldErrors, 'model_id')) && (
            <AppText variant="caption" style={styles.err}>
              {clientErrors.model_id || fieldError(fieldErrors, 'model_id')}
            </AppText>
          )}
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <SelectField
                label={t('sell.year')}
                value={year}
                options={YEAR_OPTIONS}
                onChange={setYear}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.trim')}
                value={trim}
                onChangeText={setTrim}
              />
            </View>
          </View>
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.price')}
                value={price}
                onChangeText={(v) => setPrice(digitsOnly(v))}
                keyboardType="number-pad"
                inputMode="numeric"
                error={clientErrors.price_aed || fieldError(fieldErrors, 'price_aed')}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.mileage')}
                value={mileage}
                onChangeText={(v) => setMileage(digitsOnly(v))}
                keyboardType="number-pad"
                inputMode="numeric"
                error={clientErrors.mileage_km || fieldError(fieldErrors, 'mileage_km')}
              />
            </View>
          </View>
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <SelectField
                label={t('home.emirate')}
                value={emirate}
                options={emirateOptions.map((e) => ({ value: e, label: e }))}
                onChange={setEmirate}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField label={t('sell.city')} value={city} onChangeText={setCity} />
            </View>
          </View>
          <TextField label={t('sell.titleEn')} value={title} onChangeText={setTitle} />
          <TextField label={t('sell.titleAr')} value={titleAr} onChangeText={setTitleAr} />
        </FormSection>

        <FormSection title={t('sell.sectionSpecs')} defaultOpen={isWide}>
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <SelectField
                label={t('filters.exteriorColour')}
                value={colour}
                options={COLOUR_OPTIONS.map((c) => ({ value: c, label: c }))}
                onChange={setColour}
                placeholder={t('filters.anyColour')}
                clearable
                clearLabel={t('filters.anyColour')}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.colourAr')}
                value={colourAr}
                onChangeText={setColourAr}
              />
            </View>
          </View>
          <SelectField
            label={t('sell.regionalSpecs')}
            value={regionalSpecs}
            options={SPECS_OPTIONS.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
            onChange={setRegionalSpecs}
            clearable
            clearLabel={t('filters.anySpecs')}
          />
          <SelectField
            label={t('sell.steering')}
            value={steering}
            options={STEERING_OPTIONS.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
            onChange={setSteering}
            clearable
            clearLabel={t('filters.anySteering')}
          />
          <SelectField
            label={t('sell.transmission')}
            value={transmission}
            options={[
              { value: 'automatic', label: t('filters.automatic') },
              { value: 'manual', label: t('filters.manual') },
              { value: 'cvt', label: t('filters.cvt') },
              { value: 'other', label: t('filters.other') },
            ]}
            onChange={setTransmission}
          />
          <SelectField
            label={t('sell.fuel')}
            value={fuel}
            options={[
              { value: 'petrol', label: t('filters.petrol') },
              { value: 'diesel', label: t('filters.diesel') },
              { value: 'hybrid', label: t('filters.hybrid') },
              { value: 'electric', label: t('filters.electric') },
              { value: 'plugin_hybrid', label: t('filters.pluginHybrid') },
              { value: 'other', label: t('filters.other') },
            ]}
            onChange={setFuel}
          />
          <SelectField
            label={t('sell.body')}
            value={body}
            options={[
              { value: 'sedan', label: t('filters.sedan') },
              { value: 'suv', label: t('filters.suv') },
              { value: 'coupe', label: t('filters.coupe') },
              { value: 'hatchback', label: t('filters.hatchback') },
              { value: 'pickup', label: t('filters.pickup') },
              { value: 'van', label: t('filters.van') },
            ]}
            onChange={setBody}
            clearable
            clearLabel={t('filters.any')}
          />
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('detail.doors')}
                value={doors}
                onChangeText={setDoors}
                keyboardType="numeric"
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('detail.seats')}
                value={seats}
                onChangeText={setSeats}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('detail.engine')}
                value={engine}
                onChangeText={setEngine}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('detail.horsepower')}
                value={hp}
                onChangeText={setHp}
                keyboardType="numeric"
              />
            </View>
          </View>
          <TextField label={t('sell.vin')} value={vin} onChangeText={setVin} autoCapitalize="characters" />
        </FormSection>

        <FormSection title={t('sell.sectionCondition')} defaultOpen={isWide}>
          <CheckboxField
            label={t('detail.accidentHistory')}
            checked={accident}
            onChange={setAccident}
          />
          {accident ? (
            <TextField
              label={t('sell.detailsOptional')}
              value={accidentDetails}
              onChangeText={setAccidentDetails}
              multiline
              style={styles.multiline}
            />
          ) : null}
          <CheckboxField
            label={t('detail.serviceHistory')}
            checked={service}
            onChange={setService}
          />
          {service ? (
            <TextField
              label={t('sell.detailsOptional')}
              value={serviceDetails}
              onChangeText={setServiceDetails}
              multiline
              style={styles.multiline}
            />
          ) : null}
          <CheckboxField
            label={t('detail.warranty')}
            checked={warranty}
            onChange={setWarranty}
          />
          {warranty ? (
            <TextField
              label={t('sell.detailsOptional')}
              value={warrantyDetails}
              onChangeText={setWarrantyDetails}
              multiline
              style={styles.multiline}
            />
          ) : null}
          <CheckboxField
            label={t('detail.outstandingFinance')}
            checked={finance}
            onChange={setFinance}
          />
          {finance ? (
            <TextField
              label={t('sell.detailsOptional')}
              value={financeDetails}
              onChangeText={setFinanceDetails}
              multiline
              style={styles.multiline}
            />
          ) : null}
        </FormSection>

        <FormSection title={t('sell.sectionDescription')} defaultOpen={isWide}>
          <View style={isWide ? styles.row2 : undefined}>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.descriptionEn')}
                value={description}
                onChangeText={setDescription}
                multiline
                style={styles.multiline}
              />
            </View>
            <View style={isWide ? styles.col : undefined}>
              <TextField
                label={t('sell.descriptionAr')}
                value={descriptionAr}
                onChangeText={setDescriptionAr}
                multiline
                style={styles.multiline}
              />
            </View>
          </View>
        </FormSection>

        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}

        <Button
          label={t('sell.saveContinue')}
          loading={save.isPending}
          disabled={dealerBlocked}
          onPress={() => {
            setError(null);
            setFieldErrors(null);
            if (!validateClient()) return;
            void save.mutateAsync();
          }}
        />
        <Button
          label={t('account.listings')}
          variant="ghost"
          onPress={() => router.push(`/${locale}/account/listings` as `/`)}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.xs },
  row2: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1 },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  err: { color: colors.danger, marginTop: -spacing.sm, marginBottom: spacing.sm },
  gate: { gap: spacing.sm, marginBottom: spacing.md },
});
