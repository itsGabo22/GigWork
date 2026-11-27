/**
 * Config plugin: R8 keep rules that release builds need but the libraries do not ship.
 * Survives `expo prebuild` (CNG) by appending to android/app/proguard-rules.pro.
 *
 * Release builds run R8 (`android.enableMinifyInReleaseBuilds=true` in the SDK 58 template), and
 * expo-gl ships no consumer rules. Both crashes below happened only in the release APK:
 *
 * 1. Expo creates every native view by reflection through its `(Context, AppContext)` constructor.
 *    expo-modules-core only keeps it for `ExpoView` subclasses; expo-gl's `GLView` extends
 *    `TextureView`, so R8 stripped it:
 *      IllegalStateException: Didn't find a correct constructor for class <obfuscated>
 *      at expo.modules.kotlin.views.SimpleViewManagerWrapper.createViewInstance
 *    → keep that exact constructor signature on any View (also covers future non-ExpoView views).
 *
 * 2. expo-gl's C++ (EXGLJniApi.cpp) looks up `GLView.flush()` by name over JNI; nothing calls it
 *    from Java, so R8 removed it and the JS thread aborted:
 *      JNI DETECTED ERROR IN APPLICATION: mid == null in call to CallVoidMethodV
 *      from void expo.modules.gl.cpp.EXGL.EXGLContextPrepare(long, int, java.lang.Object)
 *    → keep expo-gl's classes and members as-is (small library, tightly coupled to its JNI).
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const MARKER = '# gigwork: r8 keep rules (plugins/with-r8-keep-rules.js)';
const RULES = `
${MARKER}
# Expo views constructed by reflection.
-keepclassmembers class * extends android.view.View {
  public <init>(android.content.Context, expo.modules.kotlin.AppContext);
}
# expo-gl: members called from C++ by name (JNI).
-keep class expo.modules.gl.** { *; }
`;

module.exports = function withR8KeepRules(config) {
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
