import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { BRAND_WORDMARK } from '@/config/brand';
import { brand, fonts } from '@/theme/tokens';

import { Intro2D } from './Intro2D';
import { Intro3D } from './Intro3D';
import { LogoLayer, PATHS, markHeight } from './LogoLayers';
import { MARK_WIDTH_RATIO, T } from './timeline';

type Mode = '3d' | '2d' | 'reduced';

/** Same image and size as the native splash (app.config.ts → expo-splash-screen). */
const SPLASH_IMAGE = require('../../../assets/generated/splash-icon.png');
export const SPLASH_IMAGE_DP = 240;

/** Dev/testing override: EXPO_PUBLIC_INTRO_MODE=2d|3d|reduced. */
const FORCED = (__DEV__ ? process.env.EXPO_PUBLIC_INTRO_MODE : undefined) as Mode | undefined;

let playedThisColdStart = false;
/** The intro plays once per cold start (module state resets only when the JS runtime restarts). */
export const introPlayed = () => playedThisColdStart;

const ms = (s: number) => Math.round(s * 1000);

export function IntroOverlay({ onFinish }: { onFinish: () => void }) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const W = width * MARK_WIDTH_RATIO;
  const [mode, setMode] = useState<Mode>(FORCED ?? (reduceMotion ? 'reduced' : '3d'));

  const splash = useSharedValue(1);
  const scene = useSharedValue(0);
  const bg = useSharedValue(0);
  const finale = useSharedValue(0);
  const hint = useSharedValue(0);
  const overlay = useSharedValue(1);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const started = useRef(false);
  const finished = useRef(false);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const after = (s: number, fn: () => void) => timers.current.push(setTimeout(fn, ms(s)));

  const done = useCallback(() => {
    playedThisColdStart = true;
    onFinish();
  }, [onFinish]);

  const finish = useCallback(
    (duration: number) => {
      if (finished.current) return;
      finished.current = true;
      clearTimers();
      overlay.set(
        withTiming(0, { duration, easing: Easing.out(Easing.quad) }, (ok) => {
          if (ok) runOnJS(done)();
        }),
      );
    },
    [done, overlay],
  );

  const startTimeline = useCallback(() => {
    if (started.current || finished.current) return;
    started.current = true;
    const fade = { duration: ms(T.handoff), easing: Easing.out(Easing.cubic) };
    splash.set(withTiming(0, fade));
    scene.set(withTiming(1, fade));
    bg.set(withTiming(1, fade));
    hint.set(withDelay(900, withTiming(1, { duration: 400 })));
    after(T.finale.start, () => {
      finale.set(
        withTiming(1, { duration: ms(T.finale.duration), easing: Easing.out(Easing.cubic) }),
      );
      scene.set(withTiming(0, { duration: ms(T.finale.duration) + 150 }));
    });
    after(T.exit.start, () => finish(ms(T.exit.duration)));
    // Timeline callbacks only touch stable shared values and refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finish]);

  // Reduced motion: static crossfade only.
  useEffect(() => {
    if (mode !== 'reduced') return;
    const fade = { duration: ms(T.reduced.fade) };
    after(T.reduced.finale, () => {
      splash.set(withTiming(0, fade));
      finale.set(withTiming(1, fade));
    });
    after(T.reduced.exit, () => finish(ms(T.reduced.fade)));
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // GL watchdog: no first frame in time → 2D.
  useEffect(() => {
    if (mode !== '3d') return;
    const id = setTimeout(() => {
      if (!started.current) setMode('2d');
    }, ms(T.glTimeout));
    return () => clearTimeout(id);
  }, [mode]);

  const onFail = useCallback(
    (reason: string) => {
      if (__DEV__) console.warn(`[intro] 3D disabled → 2D fallback (${reason})`);
      // Restart the timeline on the 2D scene's clock.
      clearTimers();
      started.current = false;
      scene.set(0);
      setMode('2d');
    },
    [scene],
  );

  useEffect(() => clearTimers, []);

  const splashStyle = useAnimatedStyle(() => ({
    opacity: splash.get(),
    transform: [{ scale: 0.7 + 0.3 * splash.get() }],
  }));
  const sceneStyle = useAnimatedStyle(() => ({ opacity: scene.get() }));
  const bgStyle = useAnimatedStyle(() => ({ opacity: bg.get() }));
  const finaleStyle = useAnimatedStyle(() => ({ opacity: finale.get() }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: finale.get(),
    transform: [{ translateY: 16 * (1 - finale.get()) }],
  }));
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.get() * 0.75 }));
  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlay.get() }));

  const H = markHeight(W);

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, overlayStyle]}
      onLayout={() => void SplashScreen.hideAsync()}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => finish(220)}
        accessibilityRole="button"
        accessibilityLabel={t('intro.a11yLabel')}
      >
        <Animated.View style={[StyleSheet.absoluteFill, bgStyle]} pointerEvents="none">
          <LinearGradient colors={[brand.night, brand.purple]} style={StyleSheet.absoluteFill} />
        </Animated.View>
        {mode !== 'reduced' ? (
          <Animated.View style={[StyleSheet.absoluteFill, sceneStyle]} pointerEvents="none">
            {mode === '3d' ? (
              <Intro3D onReady={startTimeline} onFail={onFail} />
            ) : (
              <Intro2D onReady={startTimeline} />
            )}
          </Animated.View>
        ) : null}

        {/* First frame = native splash (same image, size and position). */}
        <Animated.View style={[styles.center, splashStyle]} pointerEvents="none">
          <Image
            source={SPLASH_IMAGE}
            style={{ width: SPLASH_IMAGE_DP, height: SPLASH_IMAGE_DP }}
            fadeDuration={0}
          />
        </Animated.View>

        {/* Finale: flat logo + wordmark + tagline. */}
        <Animated.View style={[styles.center, finaleStyle]} pointerEvents="none">
          <View style={{ width: W, height: H }}>
            <LogoLayer d={PATHS.g} color={brand.white} width={W} />
            <LogoLayer d={PATHS.briefcase} color={brand.purple} width={W} />
            {PATHS.lines.map((d, i) => (
              <LogoLayer key={i} d={d} color={brand.orange} width={W} />
            ))}
          </View>
          <Animated.View style={[styles.words, { top: height / 2 + H / 2 + 20 }, wordStyle]}>
            <Text style={styles.wordmark} accessibilityRole="header">
              <Text style={[styles.wordmark, { color: brand.white }]}>{BRAND_WORDMARK.first}</Text>
              <Text style={[styles.wordmark, { color: brand.orange }]}>
                {BRAND_WORDMARK.second}
              </Text>
            </Text>
            <Text variant="body" align="center" style={styles.tagline}>
              {t('intro.tagline')}
            </Text>
          </Animated.View>
        </Animated.View>

        <Animated.View style={[styles.hint, hintStyle]} pointerEvents="none">
          <Text variant="caption" style={styles.hintText}>
            {t('intro.skipHint')}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: brand.night, zIndex: 100, elevation: 100 },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { position: 'absolute', alignSelf: 'center', alignItems: 'center', gap: 8 },
  wordmark: { fontFamily: fonts.extrabold, fontSize: 42, lineHeight: 50, letterSpacing: -0.8 },
  tagline: { color: '#F5F2FA', opacity: 0.88, maxWidth: 300 },
  hint: { position: 'absolute', bottom: 56, alignSelf: 'center' },
  hintText: { color: '#F5F2FA' },
});
