import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import { fileReplacement } from '../vite-plugin-file-replacement';

const sources = fileURLToPath(new URL('../src', import.meta.url));

const config: StorybookConfig = {
  stories: ['../src/web-components/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: '@storybook/react-vite',
  staticDirs: ['../public'],
  viteFinal: (configuration) => ({
    ...configuration,
    plugins: [fileReplacement('.wc', sources), ...(configuration.plugins ?? [])],
    resolve: {
      ...configuration.resolve,
      alias: { ...configuration.resolve?.alias, '@': path.resolve(sources) }
    }
  })
};

export default config;
