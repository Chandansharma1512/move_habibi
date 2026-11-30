import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { spacing } from '@/src/theme/tokens';

export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.wrap}>
      <AppText muted style={{ textAlign: 'center' }}>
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
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
});
