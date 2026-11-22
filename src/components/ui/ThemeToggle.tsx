import { useTranslation } from 'react-i18next';

import { useTheme, type ThemeMode } from '@/theme';

import { SegmentedControl } from './SegmentedControl';

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();
  const segments = [
    { value: 'system', label: t('settings.theme.system') },
    { value: 'light', label: t('settings.theme.light') },
    { value: 'dark', label: t('settings.theme.dark') },
  ] as const satisfies readonly { value: ThemeMode; label: string }[];
  const current = segments.find((s) => s.value === mode)?.label ?? '';
  return (
    <SegmentedControl<ThemeMode>
      segments={segments}
      value={mode}
      onChange={setMode}
      accessibilityLabel={t('a11y.themeToggle', { mode: current })}
    />
  );
}
