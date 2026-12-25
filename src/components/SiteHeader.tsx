import React, { useState } from 'react';
import {
  I18nManager,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { BrandLogo } from '@/src/components/BrandLogo';
import {
  goBackOrFallback,
  isTabRootPath,
} from '@/src/components/navigation/ScreenHeader';
import { colors, fonts, layout, shadows, spacing } from '@/src/theme/tokens';
import { setStoredLocale } from '@/src/utils/localeStorage';
import { swapLocaleInPath } from '@/src/utils/localePath';
import { nativeInset } from '@/src/utils/safeArea';
import { listFavorites } from '@/src/api/favorites';
import { useAuth } from '@/src/providers/AuthProvider';
import type { Locale } from '@/src/types/api';

function useLocaleFromPath(): Locale {
  const pathname = usePathname();
  return pathname?.split('/').includes('ar') ? 'ar' : 'en';
}

export function SiteHeader({
  overHero: _overHero = false,
  fallbackHref,
}: {
  overHero?: boolean;
  fallbackHref?: string;
}) {
  const { t, i18n } = useTranslation();
  const locale = useLocaleFromPath();
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 900;
  const ink = colors.ink;
  const topInset = nativeInset(insets.top);
  const showBack = !isWide && !isTabRootPath(pathname);
  const chevron = I18nManager.isRTL ? '›' : '‹';
  const [menuOpen, setMenuOpen] = useState(false);

  const favorites = useQuery({
    queryKey: ['favorites'],
    queryFn: listFavorites,
    enabled: !!user,
  });
  const savedCount = favorites.data?.length ?? 0;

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
      typeof window !== 'undefined' ? window.location.pathname : pathname || `/${locale}`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const swapped = swapLocaleInPath(path, next);
    const routerPath = swapLocaleInPath(pathname || `/${locale}`, next);
    router.replace(`${routerPath}${search}` as `/`);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const base = window.location.pathname.startsWith('/move_habibi') ? '/move_habibi' : '';
      const target = swapped.startsWith('/move_habibi') ? swapped : `${base}${swapped}`;
      if (`${window.location.pathname}${window.location.search}` !== `${target}${search}`) {
        window.history.replaceState(null, '', `${target}${search}`);
      }
    }
  };

  const navItems = [
    { href: `/${locale}`, label: t('nav.home'), match: `/${locale}` },
    { href: `/${locale}/browse`, label: t('nav.browse'), match: '/browse' },
    { href: `/${locale}/dealers`, label: t('nav.dealers'), match: '/dealers' },
    {
      href: `/${locale}/account/favorites`,
      label: `${t('nav.savedRides')}${savedCount ? `  ${savedCount}` : '  0'}`,
      match: '/account/favorites',
    },
    { href: `/${locale}/wanted`, label: t('nav.wanted'), match: '/wanted' },
    { href: `/${locale}/account`, label: t('nav.account'), match: '/account' },
  ];

  return (
    <View>
      <View
        style={[
          styles.bar,
          { paddingTop: topInset, minHeight: layout.navHeight + topInset },
          styles.barSolid,
          shadows.nav,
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
            <Pressable accessibilityRole="link" accessibilityLabel={t('brand')}>
              <View style={styles.brandBlock}>
                <BrandLogo size={isWide ? 44 : 40} />
              </View>
            </Pressable>
          </Link>

          {isWide ? (
            <View style={styles.links}>
              {navItems.map((item) => (
                <HeaderLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  color={ink}
                  home={item.match === `/${locale}`}
                />
              ))}
            </View>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <View style={styles.end}>
            <View style={styles.lang}>
              <Pressable
                onPress={() => void switchLocale('en')}
                accessibilityRole="button"
                accessibilityLabel="English"
              >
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
              <Pressable
                onPress={() => void switchLocale('ar')}
                accessibilityRole="link"
                accessibilityLabel="العربية"
              >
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
            {!isWide ? (
              <Pressable
                onPress={() => setMenuOpen((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel={t('nav.menu')}
                style={styles.menuBtn}
              >
                <AppText variant="label">☰</AppText>
              </Pressable>
            ) : null}
            {isWide || !showBack ? (
              <Button
                label={t('nav.sell')}
                onPress={() => router.push(`/${locale}/sell/details` as `/`)}
                style={styles.sellBtn}
              />
            ) : null}
          </View>
        </View>
        {!isWide && menuOpen ? (
          <View style={styles.mobileMenu}>
            {navItems.map((item) => (
              <Pressable
                key={item.href}
                onPress={() => {
                  setMenuOpen(false);
                  router.push(item.href as `/`);
                }}
                style={styles.mobileItem}
              >
                <AppText variant="label">{item.label}</AppText>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      <View style={styles.banner}>
        <AppText style={styles.bannerText}>
          <AppText style={styles.bannerLead}>{t('home.bannerLead')} </AppText>
          {t('home.bannerBody')}
        </AppText>
      </View>
    </View>
  );
}

function HeaderLink({
  href,
  label,
  color,
  home,
}: {
  href: string;
  label: string;
  color: string;
  home?: boolean;
}) {
  const pathname = usePathname();
  const rest = href.replace(/^\/(en|ar)/, '');
  const active = home
    ? pathname === href || pathname === `${href}/`
    : rest === '/account'
      ? Boolean(pathname?.includes('/account') && !pathname?.includes('/account/favorites'))
      : Boolean(pathname?.includes(rest));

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
    backgroundColor: colors.header,
  },
  barSolid: {
    backgroundColor: colors.header,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  inner: {
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: layout.navHeight,
  },
  innerWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  brandBlock: {
    justifyContent: 'center',
  },
  links: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginStart: spacing.md,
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
  menuBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  mobileMenu: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  mobileItem: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  banner: {
    backgroundColor: colors.banner,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
  },
  bannerText: {
    color: colors.bannerText,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
  },
  bannerLead: {
    color: colors.bannerAccent,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.bodySemi,
  },
});
