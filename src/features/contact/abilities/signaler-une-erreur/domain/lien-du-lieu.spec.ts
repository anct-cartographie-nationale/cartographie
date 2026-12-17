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

  it('should accept a link of 5 000 characters', () => {
    const lien = 'https://carto.test/'.padEnd(5000, 'a');

    expect(LienDuLieu(lien)).toBe(lien);
  });

  it('should refuse a link of 5 001 characters', () => {
    expect(() => LienDuLieu('https://carto.test/'.padEnd(5001, 'a'))).toThrow();
  });
});
