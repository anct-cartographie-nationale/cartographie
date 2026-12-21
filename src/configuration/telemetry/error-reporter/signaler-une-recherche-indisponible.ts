import { inject } from '@/libraries/injection';
import { ERROR_REPORTER } from './error-reporter.key';
import { espacerLesSignalements } from './espacer-les-signalements';
import { rechercheIndisponible } from './recherche-indisponible';

const DIX_MINUTES_EN_MS = 600_000;

export const signalerUneRechercheIndisponible = espacerLesSignalements(
  (source) => inject(ERROR_REPORTER).captureMessage(rechercheIndisponible(source)),
  { ecartEnMs: DIX_MINUTES_EN_MS, maintenant: () => Date.now() }
);
