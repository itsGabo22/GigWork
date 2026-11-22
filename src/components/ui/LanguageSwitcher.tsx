import { useTranslation } from 'react-i18next';

import { setLanguage, useLanguage, type Language } from '@/i18n';

import { SegmentedControl } from './SegmentedControl';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const lang = useLanguage();
  const segments = [
    { value: 'es', label: t('settings.language.es') },
    { value: 'en', label: t('settings.language.en') },
  ] as const satisfies readonly { value: Language; label: string }[];
  return (
    <SegmentedControl<Language>
      segments={segments}
      value={lang}
      onChange={(l) => void setLanguage(l)}
      accessibilityLabel={t('a11y.languageSwitch', {
        language: segments.find((s) => s.value === lang)?.label ?? '',
      })}
    />
  );
}
