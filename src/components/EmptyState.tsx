import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { colors, radii, spacing } from '@/src/theme/tokens';

export function EmptyState({
  message,
  title,
  actionLabel,
  onAction,
}: {
  message: string;
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.mark} />
      {title ? <AppText variant="title">{title}</AppText> : null}
      <AppText muted style={{ textAlign: 'center', maxWidth: 360 }}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.paper,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  mark: {
    width: 36,
    height: 3,
    backgroundColor: colors.sand,
    borderRadius: 2,
  },
});
