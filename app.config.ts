import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Android versionCode must grow with every build so a newer APK installs over an older one.
 * CI sets GIGWORK_VERSION_CODE to GITHUB_RUN_NUMBER; local builds default to 1.
 */
function androidVersionCode(): number {
  const raw = process.env.GIGWORK_VERSION_CODE;
  if (raw === undefined || raw === '') return 1;
  const n = Number(raw);
  // Play Store limit: 2100000000.
  if (!Number.isInteger(n) || n < 1 || n > 2_100_000_000) {
    throw new Error(`GIGWORK_VERSION_CODE must be an integer in 1..2100000000, got "${raw}"`);
  }
  return n;
}

/**
 * Native app configuration (Expo CNG). `android/` is generated from this file by
 * `npx expo prebuild` / `npx expo run:android` and is NOT committed.
 *
 * NOTE: `android.package` (applicationId) is a placeholder. It can never change once the app is
 * published on the Play Store — confirm it with the owner before Phase 6.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'GigWork',
  slug: 'gigwork',
  scheme: 'gigwork',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  icon: './assets/generated/icon.png',
  backgroundColor: '#100D18',
  android: {
    package: 'com.gigwork.app',
    versionCode: androidVersionCode(),
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      foregroundImage: './assets/generated/adaptive-foreground.png',
      backgroundColor: '#401080',
      monochromeImage: './assets/generated/adaptive-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    // Low-memory Gradle settings; GIGWORK_ANDROID_ABIS=x86_64 limits dev builds to one ABI.
    './plugins/with-low-memory-gradle.js',
    // R8 keep rule so release builds can construct expo-gl's GLView (not an ExpoView).
    './plugins/with-expo-view-proguard.js',
    [
      // Same in light and dark: the intro (first JS frame) starts on this exact frame.
      'expo-splash-screen',
      {
        backgroundColor: '#100D18',
        image: './assets/generated/splash-icon.png',
        imageWidth: 240,
        resizeMode: 'contain',
        dark: { backgroundColor: '#100D18', image: './assets/generated/splash-icon.png' },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
