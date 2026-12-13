import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/src/components/SiteHeader';
import { colors, layout, spacing } from '@/src/theme/tokens';
import { nativeInset } from '@/src/utils/safeArea';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  narrow?: boolean;
  headerOverHero?: boolean;
};

export function Screen({
  children,
  scroll = true,
  contentStyle,
  narrow,
  headerOverHero = false,
}: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bottomInset = nativeInset(insets.bottom);
  const isWide = width >= 900;
  const body = (
    <View
      style={[
        styles.body,
        isWide && styles.bodyWide,
        narrow && styles.narrow,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View style={styles.screen}>
      {!headerOverHero ? <SiteHeader /> : null}
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: spacing.xxl + bottomInset }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {body}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{body}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  bodyWide: {
    maxWidth: layout.max,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  narrow: {
    maxWidth: 520,
  },
});
