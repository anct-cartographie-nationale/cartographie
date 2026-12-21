import { inject } from '@/libraries/injection';
import { ERROR_REPORTER } from './error-reporter.key';

export const signalerUnChargementImpossible = (error: Error): void => {
  inject(ERROR_REPORTER).captureException({ error, attributes: { event: 'chargement-a-la-demande.impossible' } });
};
