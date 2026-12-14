import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },
  server: {
    fs: {
      strict: false
    }
  },
  optimizeDeps: {
    preserveSymlinks: true
  },
  test: {
    environment: 'jsdom',
    env: {
      INCLUSION_NUMERIQUE_API_TOKEN: 'specifications',
      CACHE_RESET_TOKEN: 'specifications',
      NEXT_PUBLIC_APP_NAME: 'Cartographie nationale'
    },
    server: { deps: { inline: ['@arckit/nextjs'] } },
    setupFiles: ['./vitest.setup.mjs'],
    exclude: ['node_modules', '.next', '.stryker-tmp', 'e2e', 'infrastructure'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcovonly', 'json-summary', 'json'],
      include: [
        'src/libraries/**/*.ts',
        'src/features/**/*.ts',
        'src/web-components/**/*.ts',
        'src/app/**/route.ts',
        'src/app/**/page.tsx'
      ],
      exclude: [
        '**/*.spec.ts',
        '**/*.spec.tsx',
        '**/*.e2e.ts',
        '**/fixtures/**',
        '**/*.steps.ts',
        '**/*.cucumber.ts',
        '**/*.exemples.ts',
        '**/*.d.ts',
        '**/index.ts',
        'src/web-components/demo/**'
      ]
    }
  }
});
