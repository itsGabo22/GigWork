import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  Card,
  Header,
  LanguageSwitcher,
  ScreenContainer,
  Text,
  ThemeToggle,
} from '@/components/ui';
import { useTheme } from '@/theme';

export default function Settings() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <ScreenContainer
      header={<Header title={t('settings.title')} back />}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <View style={{ gap: theme.spacing.md }}>
        <Text variant="overline" color="textSecondary" accessibilityRole="header">
          {t('settings.appearance').toUpperCase()}
        </Text>
        <Card style={{ gap: theme.spacing.lg }}>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="bodyStrong">{t('settings.theme.label')}</Text>
            <ThemeToggle />
          </View>
          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="bodyStrong">{t('settings.language.label')}</Text>
            <LanguageSwitcher />
          </View>
        </Card>
      </View>
      <View style={{ gap: theme.spacing.md }}>
        <Text variant="overline" color="textSecondary" accessibilityRole="header">
          {t('settings.about').toUpperCase()}
        </Text>
        <Card style={{ gap: theme.spacing.sm }}>
          <Text>{t('settings.aboutBody')}</Text>
          <Text variant="caption" color="textSecondary">
            {t('settings.version', { version: Constants.expoConfig?.version ?? '0.0.0' })}
          </Text>
        </Card>
      </View>
    </ScreenContainer>
  );
}
