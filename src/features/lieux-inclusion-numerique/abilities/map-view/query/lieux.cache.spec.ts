import { describe, expect, it } from 'vitest';
import type { Lieu } from './lieu';
import { ensureCacheLimit, touchCache } from './lieux.cache';

const mediatheque: Lieu = { id: 'mediatheque', nom: 'Médiathèque de Bourges', latitude: 47.081, longitude: 2.398 };

const zonesEnCache = (nombre: number): Map<string, Lieu[]> =>
  new Map(Array.from({ length: nombre }, (_, index): [string, Lieu[]] => [`zone-${index}`, []]));

describe('lieux cache', () => {
  it('should give the lieux of a zone in cache', () => {
    const cache = new Map([['bourges', [mediatheque]]]);

    expect(touchCache(cache, 'bourges')).toEqual([mediatheque]);
  });

  it('should give nothing for a zone out of cache', () => {
    expect(touchCache(new Map(), 'bourges')).toBeUndefined();
  });

  it('should keep a zone read from the cache as the most recent one', () => {
    const cache = new Map([
      ['bourges', [mediatheque]],
      ['vierzon', []]
    ]);

    touchCache(cache, 'bourges');

    expect([...cache.keys()]).toEqual(['vierzon', 'bourges']);
  });

  it('should forget the oldest zone once the cache is full', () => {
    const cache = zonesEnCache(100);

    ensureCacheLimit(cache);

    expect(cache.has('zone-0')).toBe(false);
    expect(cache.size).toBe(99);
  });

  it('should keep every zone while the cache is not full', () => {
    const cache = zonesEnCache(99);

    ensureCacheLimit(cache);

    expect(cache.size).toBe(99);
  });
});
