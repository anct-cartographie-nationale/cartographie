import type { MessageCapture } from '@arckit/telemetry/error-reporter';

export const rechercheIndisponible = (source: string): MessageCapture => ({
  message: `Recherche indisponible : ${source}`,
  level: 'error',
  attributes: { source },
  fingerprint: ['recherche-indisponible', source]
});
