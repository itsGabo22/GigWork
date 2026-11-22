import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/lib/motion';
import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const HEIGHT = 40;
/** Extends the 40dp visual height to a 48dp touch target. */
const HIT = { top: 4, bottom: 4, left: 0, right: 0 };

export function Chip({ label, selected = false, onPress }: Props) {
  const { colors, theme } = useTheme();
  const press = usePressScale(0.95);
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      hitSlop={HIT}
      style={[
        {
          minHeight: HEIGHT,
          minWidth: 48,
          paddingHorizontal: theme.spacing.lg,
          borderRadius: theme.radius.pill,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: selected ? colors.primary : colors.surfaceSecondary,
          borderWidth: 1,
          borderColor: selected ? colors.primary : colors.border,
        },
        press.style,
      ]}
    >
      <Text variant="label" style={{ color: selected ? colors.onPrimary : colors.textPrimary }}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}
