import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.mjs';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 62,
          branches: 69,
          functions: 66,
          statements: 63,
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
