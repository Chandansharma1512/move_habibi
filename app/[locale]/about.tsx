import { useTranslation } from 'react-i18next';
import { CmsPageScreen } from '@/src/components/CmsPageScreen';

export default function AboutScreen() {
  const { t } = useTranslation();
  return (
    <CmsPageScreen slug="about-us" fallbackTitle={t('cms.about')} pathSegment="about" />
  );
}
