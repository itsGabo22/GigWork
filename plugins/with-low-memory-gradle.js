/**
 * Config plugin: keeps the local Android build within a small memory budget (the dev PC has
 * 16 GB shared with Android Studio + the emulator). Survives `expo prebuild` (CNG).
 *
 * Always applied (dev and release; only throttles, never changes the output):
 *   org.gradle.jvmargs=-Xmx2g, org.gradle.workers.max=2, org.gradle.parallel=false,
 *   kotlin.compiler.execution.strategy=in-process (no separate ~1 GB Kotlin daemon).
 *
 * Opt-in, dev only — restrict native ABIs via an env var at prebuild/run time:
 *   $env:GIGWORK_ANDROID_ABIS = 'x86_64'   # emulator ABI (adb shell getprop ro.product.cpu.abi)
 * When the variable is unset (release / CI builds), the template default (all four ABIs) is kept.
 */
const { withGradleProperties } = require('expo/config-plugins');

const ALLOWED_ABIS = ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'];

function setProp(props, key, value) {
  const existing = props.find((p) => p.type === 'property' && p.key === key);
  if (existing) existing.value = value;
  else props.push({ type: 'property', key, value });
}

module.exports = function withLowMemoryGradle(config) {
  return withGradleProperties(config, (cfg) => {
    const props = cfg.modResults;
    setProp(props, 'org.gradle.jvmargs', '-Xmx2g -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8');
    setProp(props, 'org.gradle.workers.max', '2');
    setProp(props, 'org.gradle.parallel', 'false');
    setProp(props, 'kotlin.compiler.execution.strategy', 'in-process');

    const abis = (process.env.GIGWORK_ANDROID_ABIS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (abis.length) {
      const bad = abis.filter((a) => !ALLOWED_ABIS.includes(a));
      if (bad.length) throw new Error(`GIGWORK_ANDROID_ABIS: unknown ABI(s) ${bad.join(', ')}`);
      setProp(props, 'reactNativeArchitectures', abis.join(','));
    }
    return cfg;
  });
};
