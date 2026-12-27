// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  { ignores: ['dist/*', 'dist-web/*', 'desktop/**', 'worker/**', 'scripts/make-icons.mjs', '.expo/**'] },
  expoConfig,
  {
    // Regras feitas para o React Compiler, que este app não usa: reclamam de `ref.current` e `Date.now()` no render.
    // Ligar de novo se o compilador entrar.
    rules: {
      'react-hooks/refs': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/use-memo': 'off',
    },
  },
]);
