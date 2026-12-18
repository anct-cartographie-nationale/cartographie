import { describe, expect, it } from 'vitest';
import { isGeocodableQuery } from './geocodable-query';

describe('isGeocodableQuery', () => {
  it.each([['Lyo'], ['69001'], ['Évry'], ['  Lyon  '], ['Saint-'], ['a'.repeat(200)]])('should accept %s', (input) => {
    expect(isGeocodableQuery(input)).toBe(true);
  });

  it.each([['Ly'], ['69'], ['St '], ['   '], ["'Lyon"], ['-Lyon'], ['«Lyon'], ['a'.repeat(201)]])(
    'should refuse %s, which the Géoplateforme answers with a 400 or a 500',
    (input) => {
      expect(isGeocodableQuery(input)).toBe(false);
    }
  );
});
