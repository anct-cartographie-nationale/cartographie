import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.mjs';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 65,
          branches: 71,
          functions: 67,
          statements: 66,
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
