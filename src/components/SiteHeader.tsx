import React from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { colors, spacing } from '@/src/theme/tokens';
import { setStoredLocale } from '@/src/utils/localeStorage';
import type { Locale } from '@/src/types/api';
import { I18nManager } from 'react-native';

function useLocaleFromPath(): Locale {
  const pathname = usePathname();
  return pathname?.includes('/ar') ? 'ar' : 'en';
}

export function SiteHeader({ overHero = false }: { overHero?: boolean }) {
  const { t, i18n } = useTranslation();
  const locale = useLocaleFromPath();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const ink = overHero ? colors.paper : colors.ink;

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
    <View style={[styles.bar, overHero && styles.barOver]}>
      <Link href={`/${locale}` as `/`} asChild>
        <Pressable>
          <AppText
            variant="title"
            style={{
              color: ink,
              fontSize: 18,
              letterSpacing: 0.4,
            }}
          >
            {t('brand').toUpperCase()}
          </AppText>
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
        <Pressable onPress={() => void switchLocale('en')} accessibilityRole="button">
          <AppText
            variant="label"
            style={{
              color: ink,
              textDecorationLine: locale === 'en' ? 'underline' : 'none',
              textDecorationColor: colors.sand,
            }}
          >
            EN
          </AppText>
        </Pressable>
        <AppText variant="label" style={{ color: ink }}>
          |
        </AppText>
        <Pressable onPress={() => void switchLocale('ar')} accessibilityRole="button">
          <AppText
            variant="label"
            style={{
              color: ink,
              textDecorationLine: locale === 'ar' ? 'underline' : 'none',
              textDecorationColor: colors.sand,
            }}
          >
            عربي
          </AppText>
        </Pressable>
        <Button
          label={t('nav.sell')}
          onPress={() => router.push(`/${locale}/sell/details` as `/`)}
          style={{ paddingVertical: 8, paddingHorizontal: 16, minHeight: 40 }}
        />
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
  return (
    <Link href={href as `/`} asChild>
      <Pressable>
        <AppText variant="label" style={{ color }}>
          {label}
        </AppText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 64,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.mist,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  barOver: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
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
    gap: spacing.sm,
  },
});
