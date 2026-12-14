import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { bilanDesStories } from './.storybook/bilan-des-stories.reporter';

const depuisIci = (chemin: string) => fileURLToPath(new URL(chemin, import.meta.url));

export default defineConfig(({ mode }) => {
  const captures = mode === 'captures';
  const interactions = mode === 'interactions';

  return {
    define: { 'process.env.NEXT_PUBLIC_APP_NAME': JSON.stringify('Lieux d’inclusion numérique') },
    plugins: [
      storybookTest({
        configDir: depuisIci('./.storybook'),
        ...(interactions ? { tags: { include: ['interaction'] } } : {}),
        ...(captures ? { tags: { exclude: ['interaction'] } } : {})
      })
    ],
    server: { fs: { allow: [depuisIci('.')] } },
    optimizeDeps: {
      entries: ['src/**/*.stories.tsx', '.storybook/*.{ts,tsx}'],
      include: [
        '@arckit/daisyui/blocks',
        '@arckit/daisyui/blocks-client',
        '@arckit/daisyui/primitives',
        '@arckit/daisyui/primitives-client',
        '@arckit/form',
        '@arckit/nextjs/client',
        '@arckit/resultset',
        '@radix-ui/react-popover',
        '@radix-ui/react-tooltip',
        'carte-facile',
        'downshift',
        'effect',
        'effect/Effect',
        'framer-motion',
        'html-react-parser',
        'maplibre-gl',
        'mutable-supercluster',
        'next-themes',
        'opening_hours',
        'react-hot-toast',
        'react-map-gl/maplibre',
        'rxjs',
        'zod'
      ]
    },
    test: {
      name: captures || interactions ? mode : 'stories',
      maxWorkers: '100%',
      isolate: !interactions,
      setupFiles: [
        depuisIci('./.storybook/horloge.setup.ts'),
        ...(captures ? [depuisIci('./.storybook/captures.setup.ts')] : [])
      ],
      ...(captures ? { api: { allowWrite: true } } : {}),
      browser: {
        enabled: true,
        headless: true,
        provider: playwright({
          contextOptions: {
            colorScheme: 'light',
            permissions: ['clipboard-read', 'clipboard-write'],
            locale: 'fr-FR',
            reducedMotion: 'reduce',
            timezoneId: 'Europe/Paris'
          }
        }),
        instances: [{ browser: 'chromium' }],
        screenshotFailures: false,
        expect: {
          toMatchScreenshot: {
            comparatorName: 'pixelmatch',
            comparatorOptions: { allowedMismatchedPixels: 25 },
            resolveScreenshotPath: ({ arg, ext, root, testFileDirectory, testFileName }) =>
              resolve(root, 'captures', testFileDirectory, testFileName, `${arg}${ext}`)
          }
        }
      },
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.stories.tsx', 'src/**/*.spec.ts', 'src/**/*.d.ts', 'src/libraries/temoin/**', '.storybook/**'],
        excludeAfterRemap: true,
        reporter: ['lcov', 'json', 'text-summary'],
        reportsDirectory: depuisIci('./coverage-interactions')
      },
      reporters: interactions
        ? ['default']
        : [
            'default',
            ['html', { outputDir: depuisIci('./rapport-stories'), singleFile: true }],
            bilanDesStories(depuisIci('./bilan-stories'))
          ]
    }
  };
});
