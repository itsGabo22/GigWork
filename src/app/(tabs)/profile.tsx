import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Avatar, Card, Header, ScreenContainer, Text } from '@/components/ui';
import { touchTarget, useTheme } from '@/theme';

export default function Profile() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const guest = t('profile.guest');
  return (
    <ScreenContainer header={<Header title={t('profile.title')} />}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
          <Avatar name={guest} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="h2">{guest}</Text>
            <Text color="textSecondary">{t('profile.guestBody')}</Text>
          </View>
        </View>
      </Card>
      <Card style={{ paddingVertical: theme.spacing.xs, paddingHorizontal: 0 }}>
        <Row icon="settings-outline" label={t('profile.settings')} href="/settings" />
        {__DEV__ ? (
          <Row
            icon="color-palette-outline"
            label={t('profile.designSystem')}
            href="/dev/design-system"
          />
        ) : null}
      </Card>
    </ScreenContainer>
  );
}

function Row({
  icon,
  label,
  href,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  href: Href;
}) {
  const { colors, theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.push(href)}
      android_ripple={{ color: colors.scrim }}
      style={{
        minHeight: touchTarget + 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}
