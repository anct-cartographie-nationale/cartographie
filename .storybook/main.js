import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const dirname = path.dirname(fileURLToPath(import.meta.url));

const dotenvVariables = () => {
  const dotenvFile = path.resolve(dirname, '../.env');
  return existsSync(dotenvFile) ? parseEnv(readFileSync(dotenvFile, 'utf8')) : {};
};

export default {
  stories: ['../src/**/*.stories.tsx'],
  core: { disableTelemetry: true },
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/nextjs-vite',
    options: {
      nextConfigPath: path.resolve(dirname, '../next.config.ts')
    }
  },
  staticDirs: ['../public'],
  viteFinal: (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        '@': path.resolve(dirname, '../src')
      }
    }
  }),
  env: (config) => ({
    ...config,
    NEXT_PUBLIC_APP_NAME: 'Lieux d’inclusion numérique',
    ...dotenvVariables()
  })
};
