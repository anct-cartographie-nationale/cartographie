import { ERROR_REPORTER } from '@/configuration/telemetry/error-reporter/error-reporter.key';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { inject } from '@/libraries/injection';
import type { Position2D } from '@/libraries/map';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { type ZoneIndisponible, zoneIndisponible } from '../../domain/errors';
import type { Lieu } from '../../domain/lieu';
import type { LieuxForChunk, SignalerZonesIndisponibles } from '../../domain/ports';

const DELAI_D_UN_MORCEAU_EN_MS = 15_000;

const searchParamsWithLocation =
  (position: Position2D) =>
  (urlSearchParams: URLSearchParams): URLSearchParams => {
    const [longitude, latitude] = position;

    const searchParams = new URLSearchParams(urlSearchParams);

    searchParams.set('latitude', latitude.toString());
    searchParams.set('longitude', longitude.toString());

    return searchParams;
  };

export const fetchLieuxForChunk: LieuxForChunk = async (
  position: Position2D,
  urlSearchParams: URLSearchParams
): Promise<Lieu[] | ZoneIndisponible> => {
  const searchParams: URLSearchParams = searchParamsWithLocation(position)(urlSearchParams);

  const response: Response = await fetch(hrefWithSearchParams(`${inject(API_BASE_URL)}/lieux/chunk`)(searchParams, ['page']), {
    signal: AbortSignal.timeout(DELAI_D_UN_MORCEAU_EN_MS)
  });

  return response.ok ? response.json() : zoneIndisponible(response.status);
};

export const signalerZonesIndisponibles: SignalerZonesIndisponibles = (zones) => {
  inject(ERROR_REPORTER).captureMessage({
    message: 'Lieux non chargés sur la carte',
    level: 'error',
    attributes: { zones: zones.length, statuts: [...new Set(zones.map(({ statut }) => statut))].join(',') }
  });
};
