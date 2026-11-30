import { useTranslation } from 'react-i18next';
import { CmsPageScreen } from '@/src/components/CmsPageScreen';

export default function TermsScreen() {
  const { t } = useTranslation();
  return (
    <CmsPageScreen slug="terms" fallbackTitle={t('cms.terms')} pathSegment="terms" />
  );
}
