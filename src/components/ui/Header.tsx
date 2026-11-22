import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

type Props = { title: string; back?: boolean; right?: ReactNode };

export function Header({ title, back = false, right }: Props) {
  const { colors, theme } = useTheme();
  const { t } = useTranslation();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 56,
        paddingHorizontal: back ? theme.spacing.xs : theme.spacing.lg,
        gap: theme.spacing.xs,
      }}
    >
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          android_ripple={{ color: colors.scrim, borderless: true, radius: 24 }}
          style={{
            width: touchTarget,
            height: touchTarget,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </Pressable>
      ) : null}
      <Text variant="h2" accessibilityRole="header" style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}
