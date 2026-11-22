import { View } from 'react-native';

import { useTheme, type ColorTokens } from '@/theme';

import { Text } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'info';

type Props = { label: string; tone?: BadgeTone };

/**
 * Small status label. Text is always textPrimary on a tinted, bordered surface so every tone
 * keeps ≥ 4.5:1 regardless of the status colour (see check:contrast documented pairs).
 */
export function Badge({ label, tone = 'neutral' }: Props) {
  const { colors, theme } = useTheme();
  const dot: Record<BadgeTone, keyof ColorTokens> = {
    neutral: 'textSecondary',
    primary: 'primary',
    accent: 'accent',
    success: 'success',
    warning: 'warning',
    info: 'info',
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        paddingHorizontal: theme.spacing.sm + 2,
        paddingVertical: 3,
        borderRadius: theme.radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors[dot[tone]] }} />
      <Text variant="overline" color="textPrimary">
        {label}
      </Text>
    </View>
  );
}
