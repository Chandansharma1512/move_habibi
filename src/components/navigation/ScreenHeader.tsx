import React from 'react';
import {
  I18nManager,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/src/components/ui/AppText';
import { colors, fonts, layout, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

function useLocaleFromPath(): Locale {
  const pathname = usePathname();
  return pathname?.includes('/ar') ? 'ar' : 'en';
}

/** Tab roots stay without a back control — stack/detail routes get one. */
export function isTabRootPath(pathname: string | null | undefined): boolean {
  if (!pathname) return true;
  const stripped = pathname.replace(/^\/(en|ar)/, '') || '/';
  return (
    stripped === '/' ||
    stripped === '/browse' ||
    stripped === '/messages' ||
    stripped === '/account' ||
    stripped === '/sell'
  );
}

export function goBackOrFallback(
  router: { canGoBack: () => boolean; back: () => void; replace: (href: `/`) => void },
  locale: Locale,
  fallbackHref?: string,
) {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  const href = (fallbackHref ?? `/${locale}/browse`) as `/`;
  router.replace(href);
}

type Props = {
  title?: string;
  /** Used when history is empty (deep link). Defaults to browse. */
  fallbackHref?: string;
  /** Force show/hide; default auto = narrow/native + not a tab root. */
  showBack?: boolean;
};

/**
 * Compact stack chrome with back for phone layouts.
 * Wide web returns null — SiteHeader owns desktop chrome.
 */
export function ScreenHeader({ title, fallbackHref, showBack }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocaleFromPath();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  if (isWide) return null;

  const visible = showBack ?? !isTabRootPath(pathname);
  if (!visible) return null;

  const topInset = Platform.OS === 'web' ? 0 : insets.top;
  const chevron = I18nManager.isRTL ? '›' : '‹';

  return (
    <View style={[styles.bar, { paddingTop: topInset, height: layout.navHeight + topInset }]}>
      <View style={styles.inner}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          hitSlop={12}
          onPress={() => goBackOrFallback(router, locale, fallbackHref)}
          style={styles.backBtn}
        >
          <AppText style={styles.chevron}>{chevron}</AppText>
          <AppText variant="label" style={styles.backLabel}>
            {t('common.back')}
          </AppText>
        </Pressable>
        {title ? (
          <AppText variant="label" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
        ) : (
          <View style={{ flex: 1 }} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.paper,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
    zIndex: 20,
  },
  inner: {
    flex: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minWidth: 72,
    paddingVertical: spacing.sm,
  },
  chevron: {
    fontFamily: fonts.bodySemi,
    fontSize: 28,
    lineHeight: 30,
    color: colors.tealInk,
    marginTop: -2,
  },
  backLabel: {
    color: colors.tealInk,
  },
  title: {
    flex: 1,
    color: colors.ink,
    textAlign: 'center',
    marginEnd: 72,
  },
});
