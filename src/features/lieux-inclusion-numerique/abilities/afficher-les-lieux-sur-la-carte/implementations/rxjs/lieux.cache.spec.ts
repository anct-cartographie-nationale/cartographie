import { describe, expect, it } from 'vitest';
import type { Lieu } from '../../domain/lieu';
import { cacheKeyAt, storeInCache, touchCache } from './lieux.cache';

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

  it('should forget the oldest zone when storing a zone in a full cache', () => {
    const cache = zonesEnCache(100);

    storeInCache(cache, 'bourges', [mediatheque]);

    expect(cache.has('zone-0')).toBe(false);
  });

  it('should keep every zone when storing a zone in a cache that is not full', () => {
    const cache = zonesEnCache(98);

    storeInCache(cache, 'bourges', [mediatheque]);

    expect(cache.size).toBe(99);
  });

  it('should key a zone by its center and its filters', () => {
    expect(cacheKeyAt([2.398_123_45, 47.081_234_5], new URLSearchParams('services=Aide'))).toBe('47.0812,2.3981|services=Aide');
  });

  it('should ignore the page and the position of the search in the key of a zone', () => {
    expect(cacheKeyAt([2.398, 47.081], new URLSearchParams('page=2&latitude=45&longitude=4&services=Aide'))).toBe(
      '47.0810,2.3980|services=Aide'
    );
  });
});
