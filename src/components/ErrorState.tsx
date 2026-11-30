import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ApiClientError } from '@/src/types/api';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { spacing } from '@/src/theme/tokens';

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  const message =
    error instanceof ApiClientError
      ? error.message
      : error instanceof Error
        ? error.message
        : t('common.error');

  return (
    <View style={styles.wrap}>
      <AppText muted style={{ textAlign: 'center' }}>
        {message}
      </AppText>
      {onRetry ? <Button label={t('common.retry')} onPress={onRetry} variant="secondary" /> : null}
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
