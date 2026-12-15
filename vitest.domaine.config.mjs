import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.mjs';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 80,
          branches: 74,
          functions: 80,
          statements: 80,
          'src/features/**/domain/**': {
            100: true,
            perFile: true
          },
          'src/features/**/presenter/**': {
            100: true,
            perFile: true
          },
          'src/features/**/ui/presenters/**': {
            100: true,
            perFile: true
          },
          'src/features/**/action/**/*.{validation,transfer}.ts': {
            100: true,
            perFile: true
          }
        }
      }
    }
  })
);
