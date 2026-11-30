import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, spacing } from '@/src/theme/tokens';
import type { Locale } from '@/src/types/api';

export default function AccountScreen() {
  const { t } = useTranslation();
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const { locale: localeParam } = useLocalSearchParams<{ locale: string }>();
  const locale = (localeParam === 'ar' ? 'ar' : 'en') as Locale;

  const links: { label: string; href: string }[] = [
    { label: t('account.listings'), href: `/${locale}/account/listings` },
    { label: t('account.favorites'), href: `/${locale}/account/favorites` },
    { label: t('account.messages'), href: `/${locale}/account/messages` },
    { label: t('account.wanted'), href: `/${locale}/account/wanted` },
    { label: t('account.payments'), href: `/${locale}/account/payments` },
    { label: t('account.settings'), href: `/${locale}/account/settings` },
    { label: t('nav.dealers'), href: `/${locale}/dealers` },
    { label: t('nav.wanted'), href: `/${locale}/wanted` },
    { label: t('nav.about'), href: `/${locale}/about` },
    { label: t('nav.contact'), href: `/${locale}/contact` },
    { label: t('nav.faqs'), href: `/${locale}/faqs` },
  ];

  if (user?.role === 'dealer') {
    links.unshift(
      { label: t('account.dealerProfile'), href: `/${locale}/dealer/profile` },
      { label: t('account.packages'), href: `/${locale}/dealer/packages` },
      {
        label: t('dealers.subscriptionTitle'),
        href: `/${locale}/dealer/subscription`,
      },
    );
  }

  return (
    <View style={styles.screen}>
      <SiteHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title">{t('account.title')}</AppText>
        {loading ? null : !user ? (
          <View style={{ gap: spacing.md }}>
            <AppText muted>{t('account.guest')}</AppText>
            <Button
              label={t('nav.login')}
              onPress={() => router.push(`/${locale}/auth/login` as `/`)}
            />
            <Button
              label={t('nav.register')}
              variant="secondary"
              onPress={() => router.push(`/${locale}/auth/register` as `/`)}
            />
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <AppText variant="label">
              {user.first_name} {user.last_name}
            </AppText>
            <AppText variant="caption">{user.email}</AppText>
            <AppText variant="caption">{user.role}</AppText>
          </View>
        )}

        <View style={styles.list}>
          {links.map((item) => (
            <Pressable
              key={item.href}
              style={styles.row}
              onPress={() => router.push(item.href as `/`)}
            >
              <AppText>{item.label}</AppText>
              <AppText muted>→</AppText>
            </Pressable>
          ))}
        </View>

        {user ? (
          <Button
            label={t('nav.logout')}
            variant="secondary"
            onPress={() => void logout()}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.md, gap: spacing.lg },
  list: { gap: 0 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
