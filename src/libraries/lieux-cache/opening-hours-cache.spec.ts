import { describe, expect, it } from 'vitest';
import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { OpeningHoursCache } from './opening-hours-cache';

const lieu = (id: string, horaires?: string): LieuxRouteResponse[number] => ({
  id,
  nom: 'Lieu test',
  pivot: '',
  adresse: { code_insee: '75056', commune: 'Paris', nom_voie: '', code_postal: '75000', numero_voie: '', repetition: '' },
  date_maj: '2024-01-01',
  source: 'test',
  ...(horaires == null ? {} : { horaires })
});

describe('OpeningHoursCache', () => {
  it('should parse the opening hours of a lieu', () => {
    const cache = new OpeningHoursCache([lieu('1', 'Mo-Fr 09:00-18:00')]);

    expect(cache.get('1')?.getState(new Date('2024-01-03T10:00:00'))).toBe(true);
  });

  it('should give the same parsed opening hours on next access', () => {
    const cache = new OpeningHoursCache([lieu('1', 'Mo-Fr 09:00-18:00')]);
    const first = cache.get('1');

    expect(cache.get('1')).toBe(first);
  });

  it('should give no opening hours for a lieu without any', () => {
    expect(new OpeningHoursCache([lieu('1')]).get('1')).toBeUndefined();
  });

  it('should give no opening hours for an unknown lieu', () => {
    expect(new OpeningHoursCache([]).get('1')).toBeUndefined();
  });

  it('should give no opening hours when they are invalid', () => {
    expect(new OpeningHoursCache([lieu('1', 'Mo-AM 09:00-12:00')]).get('1')).toBeUndefined();
  });

  it('should still give no opening hours when invalid ones are accessed again', () => {
    const cache = new OpeningHoursCache([lieu('1', 'Mo-AM 09:00-12:00')]);
    cache.get('1');

    expect(cache.get('1')).toBeUndefined();
  });
});
