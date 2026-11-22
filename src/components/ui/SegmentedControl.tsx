import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

export type Segment<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  segments: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/** Radio-group style switch with a sliding indicator (instant with reduced motion). */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  accessibilityLabel,
}: Props<T>) {
  const { colors, theme } = useTheme();
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    segments.findIndex((s) => s.value === value),
  );
  const segW = segments.length ? (width - 8) / segments.length : 0;
  const x = useSharedValue(0);
  useEffect(() => {
    const target = index * segW;
    x.set(reduce ? target : withSpring(target, theme.motion.spring.snappy));
  }, [index, segW, reduce, x, theme.motion.spring.snappy]);
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        padding: 4,
        borderRadius: theme.radius.pill,
        backgroundColor: colors.surfaceSecondary,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: 4,
              left: 4,
              bottom: 4,
              width: segW,
              borderRadius: theme.radius.pill,
              backgroundColor: colors.primary,
            },
            indicator,
          ]}
        />
      ) : null}
      {segments.map((s) => {
        const selected = s.value === value;
        return (
          <Pressable
            key={s.value}
            accessibilityRole="radio"
            accessibilityLabel={s.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(s.value)}
            style={{
              flex: 1,
              minHeight: touchTarget - 4,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.sm,
            }}
          >
            <Text
              variant="label"
              numberOfLines={1}
              style={{ color: selected ? colors.onPrimary : colors.textPrimary }}
            >
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
