import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { IntroOverlay, introPlayed } from '@/features/intro/IntroOverlay';
import { hydrateLanguage } from '@/i18n';
import { ThemeProvider, useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });
  const [langReady, setLangReady] = useState(false);
  useEffect(() => {
    hydrateLanguage().finally(() => setLangReady(true));
  }, []);

  // Keep the native splash until fonts (or their failure → system font) and language are ready.
  if ((!fontsLoaded && !fontError) || !langReady) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { theme, ready } = useTheme();
  const navTheme = useMemo(() => {
    const base = theme.name === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.accent,
      },
    };
  }, [theme]);

  // The intro plays once per cold start; it hides the native splash itself on its first frame.
  const [showIntro, setShowIntro] = useState(() => !introPlayed());
  useEffect(() => {
    if (ready && !showIntro) void SplashScreen.hideAsync();
  }, [ready, showIntro]);

  if (!ready) return null;
  return (
    <NavThemeProvider value={navTheme}>
      <StatusBar style={showIntro || theme.name === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade_from_bottom',
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
      {showIntro ? <IntroOverlay onFinish={() => setShowIntro(false)} /> : null}
    </NavThemeProvider>
  );
}
