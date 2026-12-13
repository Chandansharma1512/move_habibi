import React from 'react';
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { I18nManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import {
  goBackOrFallback,
  isTabRootPath,
} from '@/src/components/navigation/ScreenHeader';
import { colors, fonts, layout, shadows, spacing } from '@/src/theme/tokens';
import { setStoredLocale } from '@/src/utils/localeStorage';
import { nativeInset } from '@/src/utils/safeArea';
import type { Locale } from '@/src/types/api';

function useLocaleFromPath(): Locale {
  const pathname = usePathname();
  return pathname?.includes('/ar') ? 'ar' : 'en';
}

export function SiteHeader({
  overHero = false,
  fallbackHref,
}: {
  overHero?: boolean;
  /** Deep-link fallback when history is empty. */
  fallbackHref?: string;
}) {
  const { t, i18n } = useTranslation();
  const locale = useLocaleFromPath();
  const pathname = usePathname();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const ink = overHero ? colors.paper : colors.ink;
  // Expo Router zeros insets on web — native-only top clearance without web layout shift.
  const topInset = nativeInset(insets.top);
  // Native always; narrow web (phone layout) also gets back — wide desktop unchanged.
  const showBack = !isWide && !isTabRootPath(pathname);
  const chevron = I18nManager.isRTL ? '›' : '‹';

  const switchLocale = async (next: Locale) => {
    if (next === locale) return;
    await setStoredLocale(next);
    await i18n.changeLanguage(next);
    const shouldRtl = next === 'ar';
    if (I18nManager.isRTL !== shouldRtl) {
      I18nManager.allowRTL(shouldRtl);
      I18nManager.forceRTL(shouldRtl);
    }
    const path =
      typeof window !== 'undefined' ? window.location.pathname : `/${locale}`;
    const nextPath = path.replace(/^\/(en|ar)/, `/${next}`) || `/${next}`;
    router.replace(nextPath as `/`);
  };

  return (
    <View
      style={[
        styles.bar,
        { paddingTop: topInset, height: layout.navHeight + topInset },
        overHero ? styles.barOver : [styles.barSolid, shadows.nav],
        Platform.OS === 'web' && overHero
          ? ({ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' } as object)
          : null,
      ]}
    >
      <View style={[styles.inner, isWide && styles.innerWide]}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={10}
            onPress={() => goBackOrFallback(router, locale, fallbackHref)}
            style={styles.backBtn}
          >
            <AppText style={[styles.chevron, { color: ink }]}>{chevron}</AppText>
          </Pressable>
        ) : null}

        <Link href={`/${locale}` as `/`} asChild>
          <Pressable accessibilityRole="link">
            <View style={styles.brandBlock}>
              <AppText
                variant="title"
                style={{
                  color: ink,
                  fontSize: 19,
                  letterSpacing: 1.1,
                  fontFamily: fonts.display,
                }}
              >
                {t('brand').toUpperCase()}
              </AppText>
              {isWide && !overHero ? (
                <View style={styles.brandRule} />
              ) : null}
            </View>
          </Pressable>
        </Link>

        {isWide ? (
          <View style={styles.links}>
            <HeaderLink href={`/${locale}/cars`} label={t('nav.browse')} color={ink} />
            <HeaderLink href={`/${locale}/dealers`} label={t('nav.dealers')} color={ink} />
            <HeaderLink href={`/${locale}/wanted`} label={t('nav.wanted')} color={ink} />
          </View>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        <View style={styles.end}>
          <View style={styles.lang}>
            <Pressable onPress={() => void switchLocale('en')} accessibilityRole="button">
              <AppText
                variant="label"
                style={{
                  color: ink,
                  opacity: locale === 'en' ? 1 : 0.6,
                  borderBottomWidth: locale === 'en' ? 2 : 0,
                  borderBottomColor: colors.sand,
                  paddingBottom: 2,
                }}
              >
                EN
              </AppText>
            </Pressable>
            <AppText variant="label" style={{ color: ink, opacity: 0.35 }}>
              |
            </AppText>
            <Pressable onPress={() => void switchLocale('ar')} accessibilityRole="button">
              <AppText
                variant="label"
                style={{
                  color: ink,
                  opacity: locale === 'ar' ? 1 : 0.6,
                  borderBottomWidth: locale === 'ar' ? 2 : 0,
                  borderBottomColor: colors.sand,
                  paddingBottom: 2,
                }}
              >
                عربي
              </AppText>
            </Pressable>
          </View>
          {isWide || !showBack ? (
            <Button
              label={t('nav.sell')}
              onPress={() => router.push(`/${locale}/sell/details` as `/`)}
              style={styles.sellBtn}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

function HeaderLink({
  href,
  label,
  color,
}: {
  href: string;
  label: string;
  color: string;
}) {
  const pathname = usePathname();
  const active = pathname?.includes(href.replace(/^\/(en|ar)/, '')) || pathname === href;

  return (
    <Link href={href as `/`} asChild>
      <Pressable>
        <AppText
          variant="label"
          style={{
            color,
            opacity: active ? 1 : 0.72,
            borderBottomWidth: active ? 2 : 0,
            borderBottomColor: colors.sand,
            paddingBottom: 3,
            letterSpacing: 0.15,
          }}
        >
          {label}
        </AppText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  bar: {
    zIndex: 20,
  },
  barSolid: {
    backgroundColor: colors.paper,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  barOver: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10,16,20,0.32)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(248,251,252,0.14)',
  },
  inner: {
    flex: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  innerWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  brandBlock: {
    gap: 4,
  },
  brandRule: {
    width: 28,
    height: 2,
    backgroundColor: colors.sand,
    borderRadius: 1,
  },
  links: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.lg,
    marginStart: spacing.lg,
  },
  end: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    paddingVertical: spacing.sm,
    paddingEnd: spacing.xs,
    marginStart: -spacing.xs,
  },
  chevron: {
    fontFamily: fonts.bodySemi,
    fontSize: 30,
    lineHeight: 30,
    marginTop: -2,
  },
  sellBtn: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    minHeight: 42,
  },
});
