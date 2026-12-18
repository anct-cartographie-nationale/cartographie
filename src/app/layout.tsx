import '@/styles/globals.css';
import { Toaster } from '@arckit/daisyui/blocks-client';
import { ThemeProvider } from '@arckit/daisyui/theme';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { AnnonceurNonTraduit } from '@/configuration/nextjs';
import { marianne } from '@/configuration/nextjs/police-du-site';
import { EventTracker } from '@/configuration/telemetry/event-tracker';
import { ConfigProvider } from './config.provider';

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang='fr' className={marianne.variable} suppressHydrationWarning>
    <body>
      <AnnonceurNonTraduit />
      <EventTracker />
      <NuqsAdapter>
        <ConfigProvider>
          <ThemeProvider attribute='data-theme' defaultTheme='system' enableSystem disableTransitionOnChange>
            <Toaster directionY='toast-top' directionX='toast-center' />
            {children}
          </ThemeProvider>
        </ConfigProvider>
      </NuqsAdapter>
    </body>
  </html>
);

export default RootLayout;
