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
 *
 * Native C++ (CMake/Ninja): Ninja otherwise runs one clang per logical core (16 here → ~18 jobs
 * per module, several GB of RAM). A Ninja job pool caps concurrent compiles per module to
 * GIGWORK_NATIVE_JOBS (default 2). Output is identical; only the build is slower.
 */
const { withGradleProperties, withProjectBuildGradle } = require('expo/config-plugins');

const ALLOWED_ABIS = ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'];

function setProp(props, key, value) {
  const existing = props.find((p) => p.type === 'property' && p.key === key);
  if (existing) existing.value = value;
  else props.push({ type: 'property', key, value });
}

const MARKER = '// gigwork: native job pool';
const nativeJobs = () => {
  const n = parseInt(process.env.GIGWORK_NATIVE_JOBS || '2', 10);
  return Number.isFinite(n) && n > 0 ? n : 2;
};
const jobPoolSnippet = (n) => `
${MARKER}
subprojects { p ->
  def pool = {
    def ext = p.extensions.findByName('android')
    def cmake = ext?.defaultConfig?.externalNativeBuild?.cmake
    if (cmake != null) {
      cmake.arguments('-DCMAKE_JOB_POOLS=compile=${n}', '-DCMAKE_JOB_POOL_COMPILE=compile')
    }
  }
  // :app may already be evaluated (RN root-project plugin) - configure it directly then.
  if (p.state.executed) { pool() } else { p.afterEvaluate { pool() } }
}
`;

function withNativeJobPool(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARKER)) {
      cfg.modResults.contents += jobPoolSnippet(nativeJobs());
    }
    return cfg;
  });
}

module.exports = function withLowMemoryGradle(config) {
  config = withNativeJobPool(config);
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
