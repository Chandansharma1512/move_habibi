import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, layout, radii, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

const NAV_KEYS = [
  { key: 'dashboard', path: '' },
  { key: 'users', path: '/users' },
  { key: 'listings', path: '/listings' },
  { key: 'dealers', path: '/dealers' },
  { key: 'payments', path: '/payments' },
  { key: 'reports', path: '/reports' },
  { key: 'contact', path: '/contact' },
] as const;

export function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const wide = width >= 960;
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;
  const base = `/${locale}/admin`;

  if (loading) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.center}>
          <ActivityIndicator color={colors.tealInk} />
        </View>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.center}>
          <AppText variant="title">{t('admin.title')}</AppText>
          <AppText muted>{t('admin.loginRequired')}</AppText>
          <Button
            label={t('nav.login')}
            onPress={() => router.push(`/${locale}/auth/login` as `/`)}
          />
        </View>
      </View>
    );
  }

  if (user.role !== 'admin') {
    return (
      <View style={styles.screen}>
        <SiteHeader />
        <View style={styles.center}>
          <AppText variant="title">{t('admin.forbiddenTitle')}</AppText>
          <AppText muted>{t('admin.forbidden')}</AppText>
          <Button
            label={t('account.title')}
            variant="secondary"
            onPress={() => router.push(`/${locale}/account` as `/`)}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={[styles.body, wide && styles.bodyWide]}>
        <View style={[styles.nav, !wide && styles.navCompact]}>
          <AppText variant="label" style={styles.navTitle}>
            {t('admin.title')}
          </AppText>
          <ScrollView
            horizontal={!wide}
            contentContainerStyle={!wide ? styles.navRow : undefined}
            showsHorizontalScrollIndicator={false}
          >
            {NAV_KEYS.map((item) => {
              const href = `${base}${item.path}`;
              const active =
                item.path === ''
                  ? pathname === base || pathname?.endsWith('/admin')
                  : pathname?.includes(`/admin${item.path}`);
              return (
                <Pressable
                  key={item.key}
                  onPress={() => router.push(href as `/`)}
                  style={[styles.navItem, active && styles.navItemActive]}
                >
                  <AppText
                    variant="caption"
                    style={{ color: active ? colors.tealInk : colors.muted }}
                  >
                    {t(`admin.nav.${item.key}`)}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <ScrollView
          style={styles.main}
          contentContainerStyle={styles.mainContent}
        >
          <AppText variant="title">{title}</AppText>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  center: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
    justifyContent: 'center',
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  body: {
    flex: 1,
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
  },
  bodyWide: {
    flexDirection: 'row',
  },
  nav: {
    backgroundColor: colors.paper,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
    width: 220,
    borderEndWidth: StyleSheet.hairlineWidth,
    borderEndColor: colors.line,
  },
  navCompact: {
    width: '100%',
    borderEndWidth: 0,
    paddingBottom: spacing.sm,
  },
  navTitle: {
    color: colors.tealInk,
    marginBottom: spacing.xs,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingEnd: spacing.md,
  },
  navItem: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    marginBottom: spacing.xs,
  },
  navItemActive: {
    backgroundColor: colors.mist,
  },
  main: { flex: 1 },
  mainContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
});
