import { initMatomoBrowser } from '@arckit/telemetry/event-tracker';
import { clientEnv } from '@/env.client';
import { signalerLAdresseAffichee, suivreLesPagesVues } from './pages-affichees.stream';

export const register = (): void => {
  initMatomoBrowser({
    url: clientEnv.NEXT_PUBLIC_MATOMO_URL,
    siteId: clientEnv.NEXT_PUBLIC_MATOMO_SITE_ID,
    disableCookies: true
  });
  suivreLesPagesVues();
  signalerLAdresseAffichee();
};
