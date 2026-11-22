// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: [
      'dist/**',
      'android/**',
      'ios/**',
      '.expo/**',
      'design-source/**',
      '.verification/**',
    ],
  },
  {
    // react-three-fiber: three.js props are valid JSX props, and per-frame mutation of
    // three objects inside useFrame is the intended (imperative) R3F pattern.
    files: ['src/features/intro/Intro3D.tsx'],
    rules: { 'react/no-unknown-property': 'off', 'react-hooks/immutability': 'off' },
  },
  {
    files: ['scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly' },
    },
  },
]);
