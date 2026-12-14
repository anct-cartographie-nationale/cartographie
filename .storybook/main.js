import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const dirname = path.dirname(fileURLToPath(import.meta.url));

const NOM_DE_L_APPLICATION = 'Lieux d’inclusion numérique';

const dotenvVariables = () => {
  const dotenvFile = path.resolve(dirname, '../.env');
  return existsSync(dotenvFile) ? parseEnv(readFileSync(dotenvFile, 'utf8')) : {};
};

export default {
  stories: ['../src/!(web-components)/**/*.stories.tsx'],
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
    define: { ...config.define, 'process.env.NEXT_PUBLIC_APP_NAME': JSON.stringify(NOM_DE_L_APPLICATION) },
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
    NEXT_PUBLIC_APP_NAME: NOM_DE_L_APPLICATION,
    ...dotenvVariables()
  })
};
