import '@/styles/globals.css';
import { ThemeProvider } from '@arckit/daisyui/theme';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { AnnonceurNonTraduit } from '@/configuration/nextjs';
import { EventTracker } from '@/configuration/telemetry/event-tracker';
import { ConfigProvider } from './config.provider';

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang='fr' suppressHydrationWarning>
    <body>
      <AnnonceurNonTraduit />
      <EventTracker />
      <NuqsAdapter>
        <ConfigProvider>
          <ThemeProvider attribute='data-theme' defaultTheme='system' enableSystem disableTransitionOnChange>
            {children}
          </ThemeProvider>
        </ConfigProvider>
      </NuqsAdapter>
    </body>
  </html>
);

export default RootLayout;
