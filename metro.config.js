// Learn more: https://docs.expo.dev/guides/customizing-metro/
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

/**
 * three >= 0.187 ships its CommonJS entry (`three.cjs`) as a deprecation shim that calls the
 * Node-only `process.emitWarning`, which does not exist on Hermes → "undefined is not a function"
 * as soon as `@react-three/fiber/native` (a CJS bundle) does `require('three')`.
 * Resolve the bare `three` specifier to the ES module build for every importer instead. This also
 * guarantees a single THREE instance shared by our code and R3F.
 */
// (three's `exports` hides package.json; `require.resolve('three')` → build/three.cjs.)
const THREE_ESM = path.join(path.dirname(require.resolve('three')), 'three.module.js');

const upstreamResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return { type: 'sourceFile', filePath: THREE_ESM };
  }
  return (upstreamResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
