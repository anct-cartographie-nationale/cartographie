import { inject } from '@/libraries/injection';
import type { Position2D } from '@/libraries/map';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { API_BASE_URL, ERROR_REPORTER } from '@/shared/injection';
import { LIEUX_CACHE, type LieuxForChunk } from '../../../injection';
import type { Lieu } from './lieu';
import { ensureCacheLimit } from './lieux.cache';

const cacheKeyAt = (position: Position2D, searchParams: URLSearchParams): string => {
  const [longitude, latitude] = position;
  const filters = new URLSearchParams(searchParams);
  filters.delete('page');
  filters.delete('latitude');
  filters.delete('longitude');
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}|${filters.toString()}`;
};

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
): Promise<Lieu[]> => {
  const [longitude, latitude] = position;

  const searchParams: URLSearchParams = searchParamsWithLocation(position)(urlSearchParams);
  const cacheKey: string = cacheKeyAt(position, urlSearchParams);

  const lieuxCache: Map<string, Lieu[]> = inject(LIEUX_CACHE);

  if (lieuxCache.has(cacheKey)) {
    return lieuxCache.get(cacheKey) ?? [];
  }

  const response: Response = await fetch(hrefWithSearchParams(`${inject(API_BASE_URL)}/lieux/chunk`)(searchParams, ['page']), {
    signal: AbortSignal.timeout(15_000)
  });

  if (!response.ok) {
    inject(ERROR_REPORTER).captureMessage({
      message: `Failed to fetch lieux for chunk [${latitude}, ${longitude}]`,
      level: 'error',
      attributes: { status: response.status, latitude, longitude }
    });
    return [];
  }

  const lieux = await response.json();

  ensureCacheLimit(lieuxCache);
  lieuxCache.set(cacheKey, lieux);

  return lieux;
};
