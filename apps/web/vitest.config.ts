import react from '@vitejs/plugin-react';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // The app's absolute imports (`i18n/*`, `lib/*`, `views/*`…) come from tsconfig.json `paths`;
  // Vite reads them from there, so the aliases are not written twice.
  resolve: { tsconfigPaths: true },
  test: {
    coverage: {
      // What carries logic: the language rules, the URL builders, the sitemap and robots, the
      // contact action and form. Pages and presentational components are markup, proven by the
      // end-to-end suite in e2e/, not here.
      include: [
        'src/proxy.ts',
        'src/i18n/**/*.ts',
        'src/lib/{contactEmail,navigation,shareCard,siteUrl}.ts',
        'src/app/{robots,sitemap}.ts',
        'src/components/LanguageSwitcher/LanguageSwitcher.tsx',
        'src/views/Contact/{ContactField,ContactForm}.tsx',
        'src/views/Contact/_actions/*.ts'
      ],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/i18n/dictionaries/**'],
      provider: 'istanbul',
      reporter: [['text', { skipFull: false }], 'html', 'json-summary'],
      // Ratchets, set just under what the first suite measured. Raise them with new tests;
      // never lower one to get a change through.
      thresholds: { branches: 96, functions: 99, lines: 99, statements: 99 }
    },
    css: { modules: { classNameStrategy: 'non-scoped' } },
    // Node by default: most of what is tested here runs on the server. A component spec opts
    // into the DOM with a `@vitest-environment jsdom` docblock.
    environment: 'node',
    exclude: ['e2e/**', 'node_modules/**', '.next/**'],
    globals: false,
    setupFiles: ['./test/setup.ts']
  }
});
