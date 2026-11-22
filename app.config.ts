import type { ConfigContext, ExpoConfig } from 'expo/config';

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
  android: {
    package: 'com.gigwork.app',
    predictiveBackGestureEnabled: false,
  },
  plugins: ['expo-router'],
  experiments: {
    typedRoutes: true,
  },
});
