import { defineConfig } from 'vitest/config';

process.loadEnvFile('.env');

export default defineConfig({
  test: {
    include: ['infrastructure/**/*.spec.ts'],
    testTimeout: 120_000,
    hookTimeout: 120_000
  }
});
