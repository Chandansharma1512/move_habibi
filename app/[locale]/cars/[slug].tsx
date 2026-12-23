import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/src/components/SiteHeader';
import { SeoHead } from '@/src/components/SeoHead';
import { ApiMediaImage } from '@/src/components/ApiMediaImage';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { ErrorState } from '@/src/components/ErrorState';
import { getVehicleBySlug } from '@/src/api/vehicles';
import { addFavorite, removeFavorite, listFavorites } from '@/src/api/favorites';
import { startConversation } from '@/src/api/chat';
import { createReport, type ReportReason } from '@/src/api/reports';
import { useAuth } from '@/src/providers/AuthProvider';
import { formatAed, formatKm, vehiclePhoto, vehicleTitle } from '@/src/utils/format';
import { colors, radii, shadows, spacing } from '@/src/theme/tokens';
import { ApiClientError, type Locale } from '@/src/types/api';
import { nativeInset } from '@/src/utils/safeArea';

const REPORT_REASONS: { value: ReportReason; labelKey: string }[] = [
  { value: 'spam', labelKey: 'detail.reasonSpam' },
  { value: 'fraud', labelKey: 'detail.reasonFraud' },
  { value: 'incorrect_info', labelKey: 'detail.reasonIncorrect' },
  { value: 'sold', labelKey: 'detail.reasonSold' },
  { value: 'offensive', labelKey: 'detail.reasonOffensive' },
  { value: 'other', labelKey: 'detail.reasonOther' },
];

export default function VehicleDetailScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const topInset = nativeInset(insets.top);
  const bottomInset = nativeInset(insets.bottom);
  const { locale: localeParam, slug } = useLocalSearchParams<{
    locale: string;
    slug: string;
  }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const { user } = useAuth();
  const qc = useQueryClient();
  const [photoState, setPhotoState] = useState({ slug: String(slug ?? ''), index: 0 });
  const photoIndex = photoState.slug === String(slug ?? '') ? photoState.index : 0;
  const setPhotoIndex = (index: number | ((current: number) => number)) => {
    setPhotoState((state) => {
      const currentSlug = String(slug ?? '');
      const current = state.slug === currentSlug ? state.index : 0;
      const next = typeof index === 'function' ? index(current) : index;
      return { slug: currentSlug, index: next };
    });
  };
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('incorrect_info');
  const [reportDetails, setReportDetails] = useState('');
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState<string | null>(null);
  const [favMessage, setFavMessage] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['vehicle', slug],
    queryFn: () => getVehicleBySlug(String(slug)),
    enabled: !!slug,
  });

  const favorites = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });

  const vehicle = query.data;
  const isSaved = !!vehicle && (favorites.data ?? []).some((v) => v.id === vehicle.id);
  const sellerId = vehicle?.seller_id ?? vehicle?.seller?.id ?? null;
  const isOwnListing = !!user?.id && !!sellerId && user.id === sellerId;

  const favMutation = useMutation({
    mutationFn: async () => {
      if (!vehicle || isOwnListing) return;
      if (isSaved) await removeFavorite(vehicle.id);
      else await addFavorite(vehicle.id);
    },
    onMutate: async () => {
      if (!vehicle || isOwnListing) return;
      setFavMessage(null);
      await qc.cancelQueries({ queryKey: ['favorites'] });
      const previous = qc.getQueryData<typeof favorites.data>(['favorites']);
      const current = previous ?? [];
      if (isSaved) {
        qc.setQueryData(
          ['favorites'],
          current.filter((v) => v.id !== vehicle.id),
        );
      } else {
        qc.setQueryData(['favorites'], [...current, vehicle]);
      }
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(['favorites'], ctx.previous);
      setFavMessage(
        err instanceof ApiClientError ? err.message : t('common.error'),
      );
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const toggleFavorite = () => {
    if (isOwnListing) {
      setFavMessage(t('detail.ownListing'));
      return;
    }
    setFavMessage(null);
    favMutation.mutate();
  };

  const chatMutation = useMutation({
    mutationFn: async () => {
      if (!vehicle) return null;
      if (isOwnListing) {
        throw new ApiClientError(t('detail.ownListing'), 400);
      }
      return startConversation({ vehicle_id: vehicle.id });
    },
    onSuccess: (conv) => {
      setChatMessage(null);
      if (conv?.id) router.push(`/${locale}/account/messages/${conv.id}` as `/`);
    },
    onError: (err) => {
      setChatMessage(
        err instanceof ApiClientError ? err.message : t('detail.chatFailed'),
      );
    },
  });

  const startChat = () => {
    if (isOwnListing) {
      setChatMessage(t('detail.ownListing'));
      return;
    }
    setChatMessage(null);
    chatMutation.mutate();
  };

  const reportMutation = useMutation({
    mutationFn: async () => {
      if (!vehicle || isOwnListing) {
        throw new ApiClientError(t('detail.ownListing'), 400);
      }
      return createReport({
        vehicle_id: vehicle.id,
        reason: reportReason,
        details: reportDetails.trim() || undefined,
      });
    },
    onSuccess: () => {
      setReportMessage(t('detail.reportSuccess'));
      setReportDetails('');
    },
    onError: (err) => {
      setReportMessage(
        err instanceof ApiClientError ? err.message : t('detail.reportFailed'),
      );
    },
  });

  const openReport = () => {
    if (isOwnListing) {
      setChatMessage(t('detail.ownListing'));
      return;
    }
    setReportMessage(null);
    setReportOpen(true);
  };

  const submitReport = () => {
    if (isOwnListing) {
      setReportMessage(t('detail.ownListing'));
      setReportOpen(false);
      return;
    }
    setReportMessage(null);
    reportMutation.mutate();
  };

  const photos = !vehicle
    ? []
    : vehicle.photos?.length
      ? [...vehicle.photos].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      : vehiclePhoto(vehicle)
        ? [{ id: 'primary', url: vehiclePhoto(vehicle)! }]
        : [];

  const requireAuth = (action: () => void) => {
    if (!user) {
      router.push(`/${locale}/auth/login` as `/`);
      return;
    }
    action();
  };

  const yesNo = (v: boolean | null | undefined) => {
    if (v == null) return null;
    return v ? t('common.yes') : t('common.no');
  };

  const detailTitle = vehicle
    ? vehicleTitle(vehicle, i18n.language === 'ar' ? 'ar' : 'en')
    : t('browse.title');
  const detailDescription = vehicle
    ? [
        formatAed(vehicle.price_aed, locale),
        vehicle.emirate,
        formatKm(vehicle.mileage_km),
        locale === 'ar'
          ? vehicle.description_ar || vehicle.description
          : vehicle.description,
      ]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 160)
    : t('supportLine');

  return (
    <View style={styles.screen}>
      <SeoHead
        title={detailTitle}
        description={detailDescription || t('supportLine')}
        path={`/${locale}/cars/${String(slug ?? '')}`}
        locale={locale}
        image={photos[0]?.url ?? (vehicle ? vehiclePhoto(vehicle) : null)}
      />
      <SiteHeader fallbackHref={`/${locale}/browse`} />
      {query.isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.tealInk} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !vehicle ? (
        <AppText style={{ padding: spacing.lg }}>{t('detail.unavailable')}</AppText>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{
              paddingBottom: isWide ? spacing.xxl : 120 + bottomInset,
            }}
          >
            {vehicle.status === 'expired' ? (
              <View style={styles.banner}>
                <AppText style={{ color: colors.paper }}>{t('detail.ended')}</AppText>
              </View>
            ) : null}

            <View style={[styles.main, isWide && styles.mainWide]}>
              <View style={[styles.gallery, isWide && { flex: 1.2 }]}>
                <View style={styles.stage}>
                  {photos[photoIndex]?.url ? (
                    <ApiMediaImage
                      uri={photos[photoIndex].url}
                      style={styles.mainPhoto}
                      contentFit="cover"
                      recyclingKey={`detail-main-${vehicle.id}-${photoIndex}`}
                      onError={() => {
                        setPhotoIndex((index) =>
                          index + 1 < photos.length ? index + 1 : index,
                        );
                      }}
                    />
                  ) : (
                    <View style={[styles.mainPhoto, { backgroundColor: colors.inkSoft }]} />
                  )}
                  {photos.length > 1 ? (
                    <View style={styles.dots}>
                      {photos.map((p, i) => (
                        <Pressable
                          key={p.id}
                          onPress={() => setPhotoIndex(i)}
                          style={[styles.dot, i === photoIndex && styles.dotActive]}
                        />
                      ))}
                    </View>
                  ) : null}
                </View>
                {photos.length > 1 ? (
                  <AppText variant="caption" style={{ marginTop: spacing.xs }}>
                    {t('detail.photoOf', {
                      current: photoIndex + 1,
                      total: photos.length,
                    })}
                  </AppText>
                ) : null}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.thumbs}
                >
                  {photos.map((p, i) => (
                    <Pressable key={p.id} onPress={() => setPhotoIndex(i)}>
                      <ApiMediaImage
                        uri={p.url}
                        style={[styles.thumb, i === photoIndex && styles.thumbActive]}
                        contentFit="cover"
                        recyclingKey={`detail-thumb-${vehicle.id}-${p.id}`}
                      />
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={[styles.side, isWide && { flex: 1 }]}>
                <View style={styles.listingChip}>
                  <AppText variant="overline" style={styles.listingChipText}>
                    {vehicle.listing_type === 'dealer'
                      ? t('browse.dealer')
                      : t('detail.privateSeller')}
                  </AppText>
                </View>
                <AppText variant="price" style={styles.detailPrice}>
                  {formatAed(vehicle.price_aed, locale)}
                </AppText>
                <AppText variant="title" style={styles.detailTitle}>
                  {vehicleTitle(vehicle, i18n.language === 'ar' ? 'ar' : 'en')}
                </AppText>
                <View style={styles.metaChips}>
                  {[
                    vehicle.year ? String(vehicle.year) : null,
                    formatKm(vehicle.mileage_km),
                    vehicle.emirate,
                    vehicle.transmission,
                  ]
                    .filter(Boolean)
                    .map((part) => (
                      <View key={String(part)} style={styles.metaChip}>
                        <AppText variant="caption" style={styles.metaChipText}>
                          {part}
                        </AppText>
                      </View>
                    ))}
                </View>

                <View style={styles.actions}>
                  <Button
                    label={
                      isOwnListing ? t('detail.ownListing') : t('detail.messageSeller')
                    }
                    loading={!isOwnListing && chatMutation.isPending}
                    disabled={isOwnListing}
                    onPress={() => requireAuth(startChat)}
                    style={styles.messageBtn}
                  />
                  {!isOwnListing ? (
                    <Button
                      label={isSaved ? t('detail.saved') : t('detail.save')}
                      variant="secondary"
                      loading={favMutation.isPending}
                      onPress={() => requireAuth(toggleFavorite)}
                    />
                  ) : null}
                </View>
                {chatMessage ? (
                  <AppText variant="caption" style={{ color: colors.danger }}>
                    {chatMessage}
                  </AppText>
                ) : null}
                {favMessage ? (
                  <AppText variant="caption" style={{ color: colors.danger }}>
                    {favMessage}
                  </AppText>
                ) : null}
                {!isOwnListing ? (
                  <Pressable onPress={() => requireAuth(openReport)}>
                    <AppText variant="caption" style={{ color: colors.sandDeep }}>
                      {t('detail.report')}
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View style={styles.block}>
              <AppText variant="title">{t('detail.overview')}</AppText>
              <View style={[styles.specGrid, isWide && styles.specGridWide]}>
                <Spec label={t('sell.year')} value={String(vehicle.year)} />
                <Spec label={t('sell.trim')} value={vehicle.trim} />
                <Spec
                  label={t('sell.colour')}
                  value={locale === 'ar' ? vehicle.colour_ar || vehicle.colour : vehicle.colour}
                />
                <Spec label={t('sell.fuel')} value={vehicle.fuel_type} />
                <Spec label={t('sell.body')} value={vehicle.body_type} />
                <Spec
                  label={t('detail.doors')}
                  value={vehicle.doors != null ? String(vehicle.doors) : null}
                />
                <Spec
                  label={t('detail.seats')}
                  value={vehicle.seats != null ? String(vehicle.seats) : null}
                />
                <Spec label={t('detail.engine')} value={vehicle.engine_size} />
                <Spec
                  label={t('detail.horsepower')}
                  value={vehicle.horsepower != null ? String(vehicle.horsepower) : null}
                />
                <Spec label={t('sell.transmission')} value={vehicle.transmission} />
                <Spec label={t('sell.mileage')} value={formatKm(vehicle.mileage_km)} />
              </View>
            </View>

            <View style={styles.block}>
              <AppText variant="title">{t('detail.condition')}</AppText>
              <Spec label={t('detail.accidentHistory')} value={yesNo(vehicle.accident_history)} />
              {vehicle.accident_details ? (
                <AppText variant="caption">{vehicle.accident_details}</AppText>
              ) : null}
              <Spec label={t('detail.serviceHistory')} value={yesNo(vehicle.service_history)} />
              {vehicle.service_history_details ? (
                <AppText variant="caption">{vehicle.service_history_details}</AppText>
              ) : null}
              <Spec label={t('detail.warranty')} value={yesNo(vehicle.warranty)} />
              {vehicle.warranty_details ? (
                <AppText variant="caption">{vehicle.warranty_details}</AppText>
              ) : null}
              <Spec
                label={t('detail.outstandingFinance')}
                value={yesNo(vehicle.outstanding_finance)}
              />
              {vehicle.finance_details ? (
                <AppText variant="caption">{vehicle.finance_details}</AppText>
              ) : null}
            </View>

            <View style={styles.block}>
              <AppText variant="title">{t('detail.description')}</AppText>
              <AppText>
                {locale === 'ar'
                  ? vehicle.description_ar || vehicle.description || '—'
                  : vehicle.description || '—'}
              </AppText>
            </View>

            {vehicle.dealer || vehicle.listing_type === 'dealer' ? (
              <View style={styles.block}>
                <AppText variant="title">{t('nav.dealers')}</AppText>
                <AppText>
                  {vehicle.dealer?.business_name || t('browse.dealer')}
                  {vehicle.dealer?.verified ? ` · ${t('detail.verified')}` : ''}
                </AppText>
                {vehicle.dealer?.slug ? (
                  <Button
                    label={t('detail.viewDealer')}
                    variant="secondary"
                    onPress={() =>
                      router.push(`/${locale}/dealers/${vehicle.dealer!.slug}` as `/`)
                    }
                  />
                ) : null}
              </View>
            ) : null}
          </ScrollView>

          {!isWide ? (
            <View style={[styles.stickyWrap, { paddingBottom: bottomInset }]}>
              {chatMessage ? (
                <AppText variant="caption" style={styles.stickyChatError}>
                  {chatMessage}
                </AppText>
              ) : null}
              <View style={styles.stickyBar}>
                <AppText variant="price">{formatAed(vehicle.price_aed, locale)}</AppText>
                <Button
                  label={
                    isOwnListing ? t('detail.ownListing') : t('detail.messageSeller')
                  }
                  loading={!isOwnListing && chatMutation.isPending}
                  disabled={isOwnListing}
                  onPress={() => requireAuth(startChat)}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : null}
        </>
      )}

      <Modal visible={reportOpen} animationType="slide" onRequestClose={() => setReportOpen(false)}>
        <View
          style={[
            styles.reportSheet,
            {
              paddingTop: topInset + spacing.xxl,
              paddingBottom: bottomInset + spacing.lg,
            },
          ]}
        >
          <AppText variant="title">{t('detail.reportTitle')}</AppText>
          <AppText variant="caption">{t('detail.reportHint')}</AppText>
          <View style={styles.reasonList}>
            {REPORT_REASONS.map((r) => (
              <Pressable
                key={r.value}
                onPress={() => setReportReason(r.value)}
                style={[
                  styles.reasonChip,
                  reportReason === r.value && styles.reasonChipActive,
                ]}
              >
                <AppText
                  variant="label"
                  style={{
                    color: reportReason === r.value ? colors.paper : colors.ink,
                  }}
                >
                  {t(r.labelKey)}
                </AppText>
              </Pressable>
            ))}
          </View>
          <TextField
            label={t('detail.reportDetails')}
            value={reportDetails}
            onChangeText={setReportDetails}
            multiline
          />
          {reportMessage ? (
            <AppText
              style={{
                color: reportMutation.isSuccess ? colors.success : colors.danger,
              }}
            >
              {reportMessage}
            </AppText>
          ) : null}
          <Button
            label={t('detail.reportSubmit')}
            loading={reportMutation.isPending}
            onPress={submitReport}
          />
          <Button
            label={t('detail.reportCancel')}
            variant="secondary"
            onPress={() => setReportOpen(false)}
          />
        </View>
      </Modal>
    </View>
  );
}

function Spec({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.specRow}>
      <AppText variant="caption" style={{ width: 140 }}>
        {label}
      </AppText>
      <AppText variant="label" style={{ flex: 1 }}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  banner: {
    backgroundColor: colors.inkSoft,
    padding: spacing.md,
  },
  main: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  mainWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  gallery: { gap: spacing.sm },
  stage: {
    backgroundColor: colors.inkSoft,
    borderRadius: radii.lg,
    overflow: 'hidden',
    position: 'relative',
    ...shadows.lift,
  },
  mainPhoto: { width: '100%', aspectRatio: 16 / 10 },
  dots: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(248,251,252,0.42)',
  },
  dotActive: {
    backgroundColor: colors.sand,
    width: 18,
    borderRadius: 4,
  },
  thumbs: { flexGrow: 0 },
  thumb: {
    width: 78,
    height: 58,
    marginEnd: spacing.sm,
    borderRadius: radii.sm,
    opacity: 0.68,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  thumbActive: {
    opacity: 1,
    borderWidth: 2,
    borderColor: colors.sand,
  },
  side: {
    gap: spacing.sm,
    backgroundColor: colors.paper,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.xl,
    ...shadows.card,
  },
  listingChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.inkSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(208,176,126,0.35)',
  },
  listingChipText: {
    color: colors.sand,
    letterSpacing: 0.9,
  },
  detailPrice: {
    fontSize: 36,
    lineHeight: 42,
    color: colors.price,
    marginTop: 6,
    letterSpacing: 0.2,
  },
  detailTitle: {
    fontSize: 22,
    lineHeight: 28,
  },
  metaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    marginBottom: 6,
  },
  metaChip: {
    backgroundColor: colors.chipBg,
    borderRadius: radii.sm,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.line,
  },
  metaChipText: {
    color: colors.ink,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  messageBtn: {
    flexGrow: 1,
    minWidth: 160,
    minHeight: 54,
  },
  block: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.card,
  },
  specGrid: { gap: 0 },
  specGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  specRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: 10,
    minWidth: '45%',
    flexGrow: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  stickyWrap: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: 'rgba(248,251,252,0.97)',
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
    ...Platform.select({
      web: {
        boxShadow: '0 -8px 24px rgba(10,16,20,0.12)',
        backdropFilter: 'blur(12px)',
      } as object,
      default: {},
    }),
  },
  stickyChatError: {
    color: colors.danger,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  stickyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  reportSheet: {
    flex: 1,
    backgroundColor: colors.mist,
    padding: spacing.lg,
    gap: spacing.md,
  },
  reasonList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  reasonChip: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.sm,
    backgroundColor: colors.paper,
  },
  reasonChipActive: {
    backgroundColor: colors.tealInk,
    borderColor: colors.tealInk,
  },
});
