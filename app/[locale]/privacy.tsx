import { useTranslation } from 'react-i18next';
import { CmsPageScreen } from '@/src/components/CmsPageScreen';

export default function PrivacyScreen() {
  const { t } = useTranslation();
  return (
    <CmsPageScreen slug="privacy" fallbackTitle={t('cms.privacy')} pathSegment="privacy" />
  );
}