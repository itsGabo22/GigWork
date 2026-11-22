import { FadeInDown, useReducedMotion } from 'react-native-reanimated';

/** Staggered list entrance; undefined (no animation) when reduced motion is on. */
export function useEnter() {
  const reduce = useReducedMotion();
  return (index: number) =>
    reduce
      ? undefined
      : FadeInDown.delay(60 * index)
          .springify()
          .damping(18);
}
