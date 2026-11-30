import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SiteHeader } from '@/src/components/SiteHeader';
import { AppText } from '@/src/components/ui/AppText';
import { colors, spacing } from '@/src/theme/tokens';

/** Web-first admin stub — full dashboard polish is out of scope for this PR. */
export default function AdminHome() {
  return (
    <View style={styles.screen}>
      <SiteHeader />
      <View style={styles.content}>
        <AppText variant="title">Admin</AppText>
        <AppText muted>
          Admin dashboard scaffolding. Wire `/admin/*` APIs in a follow-up PR.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, gap: spacing.md },
});
