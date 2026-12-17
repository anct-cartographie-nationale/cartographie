import { inject } from '@/libraries/injection';
import { ERROR_REPORTER } from './error-reporter.key';
import { espacerLesSignalements } from './espacer-les-signalements';

const DIX_MINUTES_EN_MS = 600_000;

export const signalerUneRechercheIndisponible = espacerLesSignalements(
  (source) =>
    inject(ERROR_REPORTER).captureMessage({
      message: `Recherche indisponible : ${source}`,
      level: 'error',
      attributes: { source }
    }),
  { ecartEnMs: DIX_MINUTES_EN_MS, maintenant: () => Date.now() }
);
