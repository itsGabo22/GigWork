/**
 * Config plugin: R8 keep rule for Expo native views that are NOT `ExpoView` subclasses.
 * Survives `expo prebuild` (CNG) by appending to android/app/proguard-rules.pro.
 *
 * Why: release builds run R8 (`android.enableMinifyInReleaseBuilds=true` in the SDK 58 template).
 * Expo creates every native view by reflection through its `(Context, AppContext)` constructor.
 * expo-modules-core only keeps that constructor for `ExpoView` subclasses, and expo-gl's `GLView`
 * extends `TextureView`, so R8 strips it and the release app crashes when the 3D intro mounts:
 *   IllegalStateException: Didn't find a correct constructor for class <obfuscated>
 *   at expo.modules.kotlin.views.SimpleViewManagerWrapper.createViewInstance
 * Keeping exactly that constructor signature on any View is narrow and covers future views too.
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const MARKER = '# gigwork: expo views constructed by reflection';
const RULES = `
${MARKER}
-keepclassmembers class * extends android.view.View {
  public <init>(android.content.Context, expo.modules.kotlin.AppContext);
}
`;

module.exports = function withExpoViewProguard(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const file = path.join(cfg.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (!current.includes(MARKER)) fs.writeFileSync(file, current.trimEnd() + '\n' + RULES);
      return cfg;
    },
  ]);
};
