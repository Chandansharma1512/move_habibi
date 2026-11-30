import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { PageHeader } from '@/src/components/layout/PageHeader';
import { Surface } from '@/src/components/layout/Surface';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { TextField } from '@/src/components/ui/TextField';
import { submitContact } from '@/src/api/cms';
import { ApiClientError } from '@/src/types/api';
import { colors } from '@/src/theme/tokens';

export default function ContactScreen() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <Screen narrow>
      <PageHeader
        title={t('cms.contact')}
        subtitle="We’ll get back to you shortly."
        eyebrow={t('brand')}
      />
      <Surface elevated>
        <TextField label={t('cms.name')} value={name} onChangeText={setName} />
        <TextField
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField label={t('cms.subject')} value={subject} onChangeText={setSubject} />
        <TextField
          label={t('cms.message')}
          value={message}
          onChangeText={setMessage}
          multiline
          style={{ minHeight: 120, textAlignVertical: 'top' }}
        />
        {status ? <AppText style={{ color: colors.success }}>{status}</AppText> : null}
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button
          label={t('cms.send')}
          loading={loading}
          onPress={() => {
            void (async () => {
              setLoading(true);
              setError(null);
              setStatus(null);
              try {
                await submitContact({ name, email, subject, message });
                setStatus('Sent');
                setMessage('');
              } catch (err) {
                setError(
                  err instanceof ApiClientError ? err.message : t('common.error'),
                );
              } finally {
                setLoading(false);
              }
            })();
          }}
        />
      </Surface>
    </Screen>
  );
}
