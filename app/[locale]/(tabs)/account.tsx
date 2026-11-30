import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { ListRow } from '@/src/components/layout/ListRow';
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

  const garage: { label: string; href: string }[] = [
    { label: t('account.listings'), href: `/${locale}/account/listings` },
    { label: t('account.favorites'), href: `/${locale}/account/favorites` },
    { label: t('account.messages'), href: `/${locale}/account/messages` },
    { label: t('account.wanted'), href: `/${locale}/account/wanted` },
    { label: t('account.payments'), href: `/${locale}/account/payments` },
    { label: t('account.settings'), href: `/${locale}/account/settings` },
  ];

  const explore = [
    { label: t('nav.dealers'), href: `/${locale}/dealers` },
    { label: t('nav.wanted'), href: `/${locale}/wanted` },
    { label: t('nav.about'), href: `/${locale}/about` },
    { label: t('nav.contact'), href: `/${locale}/contact` },
    { label: t('nav.faqs'), href: `/${locale}/faqs` },
  ];

  if (user?.role === 'dealer') {
    garage.unshift(
      { label: t('account.dealerProfile'), href: `/${locale}/dealer/profile` },
      { label: t('account.packages'), href: `/${locale}/dealer/packages` },
      {
        label: t('dealers.subscriptionTitle'),
        href: `/${locale}/dealer/subscription`,
      },
    );
  }

  if (user?.role === 'admin') {
    garage.unshift({ label: t('admin.title'), href: `/${locale}/admin` });
  }

  return (
    <Screen>
      <PageHeader title={t('account.title')} eyebrow={t('brand')} />

      {loading ? null : !user ? (
        <Surface elevated>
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
        </Surface>
      ) : (
        <View style={styles.profileCard}>
          <LinearGradient
            colors={[colors.inkSoft, colors.tealInk]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.avatar}>
            <AppText variant="title" style={{ color: colors.sand }}>
              {(user.first_name || '?').slice(0, 1).toUpperCase()}
            </AppText>
          </View>
          <AppText variant="title" style={{ color: colors.paper }}>
            {user.first_name} {user.last_name}
          </AppText>
          <AppText variant="caption" style={{ color: 'rgba(247,250,251,0.75)' }}>
            {user.email}
          </AppText>
          <View style={styles.rolePill}>
            <AppText variant="overline" style={{ color: colors.ink }}>
              {user.role}
            </AppText>
          </View>
          <Button
            label={t('account.editProfile')}
            variant="sand"
            style={styles.compactBtn}
            onPress={() => router.push(`/${locale}/account/settings` as `/`)}
          />
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="overline" style={{ color: colors.sandDeep }}>
          Garage
        </AppText>
        <Surface padded={false}>
          {garage.map((item, i) => (
            <ListRow
              key={item.href}
              title={item.label}
              onPress={() => router.push(item.href as `/`)}
              last={i === garage.length - 1}
            />
          ))}
        </Surface>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" style={{ color: colors.sandDeep }}>
          Explore
        </AppText>
        <Surface padded={false}>
          {explore.map((item, i) => (
            <ListRow
              key={item.href}
              title={item.label}
              onPress={() => router.push(item.href as `/`)}
              last={i === explore.length - 1}
            />
          ))}
        </Surface>
      </View>

      {user ? (
        <Button
          label={t('nav.logout')}
          variant="secondary"
          onPress={() => void logout()}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    borderRadius: 8,
    overflow: 'hidden',
    padding: spacing.xl,
    gap: spacing.sm,
    minHeight: 160,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(247,250,251,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  rolePill: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    backgroundColor: colors.sand,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  compactBtn: {
    alignSelf: 'flex-start',
    minHeight: 40,
    paddingVertical: 8,
    marginTop: spacing.sm,
  },
  section: { gap: spacing.sm },
});
