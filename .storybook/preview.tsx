import 'maplibre-gl/dist/maplibre-gl.css';
import '@/styles/globals.css';
import { Toaster } from '@arckit/daisyui/blocks-client';
import { ThemeProvider } from '@arckit/daisyui/theme';
import { createNoopReporter } from '@arckit/telemetry/error-reporter';
import type { Preview } from '@storybook/nextjs-vite';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { type ReactNode, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { configure } from 'storybook/test';
import { marianne } from '@/configuration/nextjs/police-du-site';
import { ERROR_REPORTER } from '@/configuration/telemetry/error-reporter/error-reporter.key';
import { TERRITOIRE_FILTER } from '@/libraries/filtre-de-territoire';
import { provide } from '@/libraries/injection';
import { getThemeColors, THEME_COLORS } from '@/libraries/map';
import { temoin } from '@/libraries/temoin';
import { Dernier } from '@/libraries/temoin/components';

configure({ asyncUtilTimeout: 5000 });

provide(ERROR_REPORTER, createNoopReporter());
provide(TERRITOIRE_FILTER, {});
provide(THEME_COLORS, getThemeColors);

const AdressesTemoin = ({ recherche, children }: { recherche: string; children: ReactNode }) => {
  const adresses = useMemo(() => temoin<string>(recherche), [recherche]);

  return (
    <NuqsTestingAdapter hasMemory searchParams={recherche} onUrlUpdate={({ queryString }) => adresses.recevoir(queryString)}>
      {children}
      <Dernier de={adresses} libelle='Adresse de la page' />
    </NuqsTestingAdapter>
  );
};

const preview: Preview = {
  beforeEach: () => {
    toast.remove();
    document.documentElement.classList.add(marianne.variable);
  },
  decorators: [
    (Story, { parameters }) => {
      const page = (
        <ThemeProvider attribute='data-theme' defaultTheme='system' enableSystem disableTransitionOnChange>
          <Toaster directionY='toast-top' directionX='toast-center' />
          <div className='min-h-dvh bg-base-100 text-base-content' data-police-du-site>
            <Story />
          </div>
        </ThemeProvider>
      );

      return parameters['adresses'] === undefined ? (
        <NuqsTestingAdapter hasMemory autoResetQueueOnUpdate={false}>
          {page}
        </NuqsTestingAdapter>
      ) : (
        <AdressesTemoin recherche={parameters['adresses']}>{page}</AdressesTemoin>
      );
    }
  ],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error', config: { rules: [{ id: 'target-size', enabled: true }] } },
    nextjs: { appDirectory: true }
  }
};

export default preview;
