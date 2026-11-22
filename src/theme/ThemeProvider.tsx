import * as SystemUI from 'expo-system-ui';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { readPref, storageKeys, writePref } from '@/lib/storage';

import { motion, themes, type Theme, type ThemeName } from './tokens';

export type ThemeMode = 'system' | 'light' | 'dark';
const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

type ThemeContextValue = {
  theme: Theme;
  colors: Theme['colors'];
  /** User preference. */
  mode: ThemeMode;
  /** Theme actually applied. */
  resolved: ThemeName;
  setMode: (mode: ThemeMode) => void;
  /** True once the persisted preference has been read. */
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let alive = true;
    readPref(storageKeys.themeMode).then((v) => {
      if (!alive) return;
      if (v && (MODES as readonly string[]).includes(v)) setModeState(v as ThemeMode);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const resolved: ThemeName = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const theme = themes[resolved];

  // Cross-fade: when the applied theme flips, cover the screen with the previous background
  // and fade it out, so the change reads as a soft dissolve instead of a hard cut.
  const [veilColor, setVeilColor] = useState(theme.colors.background);
  const veil = useSharedValue(0);
  const prev = useRef(resolved);
  useEffect(() => {
    if (prev.current === resolved) return;
    const from = themes[prev.current].colors.background;
    prev.current = resolved;
    if (!ready || reduceMotion) return;
    setVeilColor(from);
    veil.value = 1;
    veil.value = withTiming(0, {
      duration: motion.duration.slow,
      easing: Easing.out(Easing.cubic),
    });
  }, [resolved, ready, reduceMotion, veil]);
  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => {});
  }, [theme.colors.background]);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    void writePref(storageKeys.themeMode, m);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colors: theme.colors, mode, resolved, setMode, ready }),
    [theme, mode, resolved, setMode, ready],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: veilColor }, veilStyle]}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
