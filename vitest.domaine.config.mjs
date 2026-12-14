import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.mjs';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 63,
          branches: 69,
          functions: 68,
          statements: 64,
          'src/features/**/domain/**': {
            100: true,
            perFile: true
          },
          'src/features/**/presenter/**': {
            100: true,
            perFile: true
          }
        }
      }
    }
  })
);
