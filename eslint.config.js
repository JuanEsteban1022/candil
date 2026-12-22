const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // La función de Supabase corre en Deno (imports con jsr: y extensión .ts): no la revisa este lint.
    ignores: ['dist/*', 'node_modules/*', 'supabase/functions/registrar-uso/index.ts'],
  },
]);
