import { useCallback } from 'react';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { motion } from '@/theme/tokens';

/**
 * Press feedback: springs to `motion.pressScale` and back. With reduced motion enabled the
 * scale stays at 1 (the pressed colour change still gives feedback).
 */
export function usePressScale(scaleTo: number = motion.pressScale) {
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  const onPressIn = useCallback(() => {
    if (!reduce) s.set(withSpring(scaleTo, motion.spring.snappy));
  }, [reduce, s, scaleTo]);
  const onPressOut = useCallback(() => {
    if (!reduce) s.set(withSpring(1, motion.spring.snappy));
  }, [reduce, s]);
  return { style, onPressIn, onPressOut };
}
