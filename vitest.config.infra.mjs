import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['infrastructure/**/*.spec.ts'],
    env: loadEnv('', process.cwd(), ''),
    testTimeout: 120_000,
    hookTimeout: 120_000
  }
});
