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
    env: { TZ: 'UTC' },
    exclude: ['node_modules', '.next', '.stryker-tmp', 'e2e', 'infrastructure'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcovonly', 'json-summary', 'json'],
      include: ['src/libraries/**/*.ts', 'src/features/**/*.ts'],
      exclude: ['**/*.spec.ts', '**/*.steps.ts', '**/*.cucumber.ts', '**/*.exemples.ts', '**/*.d.ts', '**/index.ts']
    }
  }
});
