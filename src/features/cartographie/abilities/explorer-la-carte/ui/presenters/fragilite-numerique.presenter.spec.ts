import { describe, expect, it } from 'vitest';
import { tuilesDeFragilite } from './fragilite-numerique.presenter';

describe('tuilesDeFragilite', () => {
  it('should show nothing until it is asked for', () => {
    expect(tuilesDeFragilite(false, 6)).toBeUndefined();
  });

  it.each([
    { zoom: 6, expected: { couche: 'department', minzoom: 0, maxzoom: 9 } },
    { zoom: 10, expected: { couche: 'epci', minzoom: 9, maxzoom: 12 } },
    { zoom: 13, expected: { couche: 'city', minzoom: 12, maxzoom: 14 } }
  ])('should follow the zoom $zoom', ({ zoom, expected }) => {
    expect(tuilesDeFragilite(true, zoom)).toStrictEqual(expected);
  });
});
