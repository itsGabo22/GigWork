import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/lib/motion';
import { touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

/**
 * primary = purple: identity/navigation actions.
 * action  = orange: actions that need attention (publish a request, offer a service).
 *           Use at most one per screen area — never on every button (AGENTS.md rule 8).
 * ghost   = outlined/transparent secondary action.
 */
export type ButtonVariant = 'primary' | 'action' | 'ghost';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
  fullWidth?: boolean;
  size?: 'md' | 'sm';
  accessibilityHint?: string;
  style?: ViewStyle;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
  size = 'md',
  accessibilityHint,
  style,
}: Props) {
  const { colors, theme } = useTheme();
  const press = usePressScale();
  const inactive = disabled || loading;

  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    action: { bg: colors.accentFill, fg: colors.onAccent, border: colors.accentFill },
    ghost: { bg: 'transparent', fg: colors.primary, border: colors.borderStrong },
  }[variant];

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      android_ripple={{ color: colors.scrim, borderless: false, foreground: true }}
      style={[
        styles.base,
        {
          minHeight: size === 'md' ? touchTarget + 4 : touchTarget,
          paddingHorizontal: size === 'md' ? theme.spacing.xl : theme.spacing.lg,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderRadius: theme.radius.pill,
          opacity: disabled ? 0.45 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        press.style,
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={palette.fg} />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={20} color={palette.fg} /> : null}
            <Text variant="label" style={{ color: palette.fg }} numberOfLines={1}>
              {label}
            </Text>
          </>
        )}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
