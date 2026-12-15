import type { Position2D } from '@/libraries/map';
import type { Lieu } from '../../domain/lieu';

const MAX_CACHE_SIZE = 100;

export const lieuxCache = new Map<string, Lieu[]>();

const ensureCacheLimit = (cache: Map<string, Lieu[]>): void => {
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    if (firstKey) {
      cache.delete(firstKey);
    }
  }
};

export const touchCache = (cache: Map<string, Lieu[]>, key: string): Lieu[] | undefined => {
  const value = cache.get(key);
  if (value !== undefined) {
    cache.delete(key);
    cache.set(key, value);
  }
  return value;
};

export const storeInCache = (cache: Map<string, Lieu[]>, key: string, lieux: Lieu[]): void => {
  ensureCacheLimit(cache);
  cache.set(key, lieux);
};

const DECIMALES_DE_LA_CLE = 4;

export const cacheKeyAt = ([longitude, latitude]: Position2D, searchParams: URLSearchParams): string => {
  const filters = new URLSearchParams(searchParams);
  filters.delete('page');
  filters.delete('latitude');
  filters.delete('longitude');
  return `${latitude.toFixed(DECIMALES_DE_LA_CLE)},${longitude.toFixed(DECIMALES_DE_LA_CLE)}|${filters.toString()}`;
};
