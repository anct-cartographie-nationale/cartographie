import type { NextRequest } from 'next/server';
import { errorReporter } from '@/configuration/telemetry/error-reporter';
import { espacerLesSignalements } from '@/configuration/telemetry/error-reporter/espacer-les-signalements';
import { estUnePanne, statutDUneTuileIndisponible } from '@/features/cartographie/abilities/explorer-la-carte/domain/errors';
import { tuileDeFragilite } from '@/features/cartographie/abilities/explorer-la-carte/domain/tuile-de-fragilite';
import { lireLaTuileDeFragilite } from '@/features/cartographie/abilities/explorer-la-carte/implementations/http/tuile-de-fragilite.query';

const ONE_DAY = 24 * 60 * 60;

const DIX_SECONDES_EN_MS = 10_000;

const DIX_MINUTES_EN_MS = 600_000;

const lireLaTuile = lireLaTuileDeFragilite({
  adresse: 'https://fragilite-numerique.fr/api/tiles',
  delaiEnMs: DIX_SECONDES_EN_MS
});

const signalerLaPanne = espacerLesSignalements(
  (motif) =>
    errorReporter.captureMessage({
      message: 'Tuiles de fragilité numérique indisponibles',
      level: 'error',
      attributes: { motif }
    }),
  { ecartEnMs: DIX_MINUTES_EN_MS, maintenant: () => Date.now() }
);

export const GET = async (_: NextRequest, context: { params: Promise<{ params: string[] }> }) => {
  const demandee = tuileDeFragilite((await context.params).params);

  const tuile = '_tag' in demandee ? demandee : await lireLaTuile(demandee);

  if (tuile instanceof ArrayBuffer) {
    return new Response(tuile, {
      headers: {
        'content-type': 'application/vnd.mapbox-vector-tile',
        'cache-control': `public, max-age=${ONE_DAY}, s-maxage=${ONE_DAY}`
      }
    });
  }

  if (estUnePanne(tuile)) {
    signalerLaPanne(String(tuile.motif));
  }

  return new Response(null, { status: statutDUneTuileIndisponible(tuile), headers: { 'cache-control': 'no-store' } });
};
