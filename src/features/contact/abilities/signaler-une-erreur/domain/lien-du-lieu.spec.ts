import { describe, expect, it } from 'vitest';
import { LienDuLieu } from './lien-du-lieu';

describe('LienDuLieu', () => {
  it.each<[string]>([['https://carto.test/lieux/6403'], ['http://carto.test/lieux/6403']])('should accept %s', (lien) => {
    expect(LienDuLieu(lien)).toBe(lien);
  });

  it.each<[string]>([['javascript:alert(1)'], ['xhttps://carto.test'], ['httpsx://carto.test'], ['le lieu']])(
    'should refuse %s',
    (lien) => {
      expect(() => LienDuLieu(lien)).toThrow();
    }
  );
});
