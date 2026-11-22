import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/lib/motion';
import { useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  tone?: 'surface' | 'secondary';
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({ children, onPress, accessibilityLabel, style, tone = 'surface' }: Props) {
  const { colors, theme } = useTheme();
  const press = usePressScale(0.98);
  const base: ViewStyle = {
    backgroundColor: tone === 'surface' ? colors.surface : colors.surfaceSecondary,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    ...theme.elevation.low,
    shadowColor: '#100D18',
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[base, press.style, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
