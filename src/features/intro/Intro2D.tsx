import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { brand, motion } from '@/theme/tokens';

import { LogoLayer, PATHS, markHeight } from './LogoLayers';
import { MARK_WIDTH_RATIO, T } from './timeline';

const ms = (s: number) => Math.round(s * 1000);

/**
 * 2D (Reanimated + SVG) version of the 3D sequence: used when GL is unavailable or slow.
 * Same timeline; reversed colours (white G, purple briefcase) for contrast on the dark gradient.
 */
export function Intro2D({ onReady }: { onReady: () => void }) {
  const { width } = useWindowDimensions();
  const W = width * MARK_WIDTH_RATIO;
  const H = markHeight(W);

  const g = useSharedValue(0);
  const b = useSharedValue(0);
  const l0 = useSharedValue(0);
  const l1 = useSharedValue(0);
  const l2 = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    onReady();
    g.set(withDelay(ms(T.gIn.start), withSpring(1, motion.spring.bouncy)));
    b.set(withDelay(ms(T.briefcase.start), withSpring(1, { damping: 8, stiffness: 220 })));
    [l0, l1, l2].forEach((sv, i) =>
      sv.set(
        withDelay(
          ms(T.lines.start + i * T.lines.stagger),
          withTiming(1, { duration: ms(T.lines.duration), easing: Easing.out(Easing.cubic) }),
        ),
      ),
    );
    glow.set(withTiming(1, { duration: 1200 }));
    // Shared values are stable; run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, g.get() * 2),
    transform: [{ scale: 0.15 + 0.85 * g.get() }, { rotate: `${(1 - g.get()) * -40}deg` }],
  }));
  const bStyle = useAnimatedStyle(() => ({
    opacity: b.get() > 0.01 ? 1 : 0,
    transform: [{ scale: b.get() }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={[brand.night, brand.purple]} style={StyleSheet.absoluteFill} />
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.glow,
            { width: W * 1.6, height: W * 1.6, borderRadius: W * 0.8 },
            glowStyle,
          ]}
        />
        <View style={{ width: W, height: H }}>
          <Animated.View style={[StyleSheet.absoluteFill, gStyle]}>
            <LogoLayer d={PATHS.g} color={brand.white} width={W} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, bStyle]}>
            <LogoLayer d={PATHS.briefcase} color={brand.purple} width={W} />
          </Animated.View>
          {[l0, l1, l2].map((sv, i) => (
            <Line key={i} sv={sv} d={PATHS.lines[i] ?? ''} W={W} />
          ))}
        </View>
      </View>
    </View>
  );
}

function Line({ sv, d, W }: { sv: SharedValue<number>; d: string; W: number }) {
  const style = useAnimatedStyle(() => ({
    opacity: sv.get(),
    transform: [{ translateX: -W * 0.7 * (1 - sv.get()) }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <LogoLayer d={d} color={brand.orange} width={W} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Absolute children are still centred by the parent's justify/align (Yoga).
  glow: {
    position: 'absolute',
    backgroundColor: 'rgba(184, 154, 255, 0.10)',
  },
});
