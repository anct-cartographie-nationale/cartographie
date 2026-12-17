import { describe, expect, it } from 'vitest';
import { estUnePanne, statutDUneTuileIndisponible, type TuileIndisponible, tuileInconnue, tuileIndisponible } from './errors';

describe('tuile indisponible', () => {
  it('désigne une tuile inconnue', () => {
    expect(tuileInconnue()).toEqual({ _tag: 'TuileIndisponible', motif: 404 });
  });

  it.each<[TuileIndisponible['motif'], number]>([
    [404, 404],
    [500, 502],
    ['reseau', 502],
    ['delai', 504]
  ])('répond au motif %s par le statut %i', (motif, statut) => {
    expect(statutDUneTuileIndisponible(tuileIndisponible(motif))).toBe(statut);
  });

  it('n’est pas une panne quand la tuile n’existe pas', () => {
    expect(estUnePanne(tuileIndisponible(404))).toBe(false);
  });

  it.each<TuileIndisponible['motif']>([500, 'reseau', 'delai'])('est une panne pour le motif %s', (motif) => {
    expect(estUnePanne(tuileIndisponible(motif))).toBe(true);
  });
});
