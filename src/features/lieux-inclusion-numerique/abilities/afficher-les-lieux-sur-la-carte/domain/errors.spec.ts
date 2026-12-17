import { describe, expect, it } from 'vitest';
import { estPassagere, type ZoneIndisponible, zoneEnPanne, zoneIndisponible } from './errors';

describe('zone indisponible', () => {
  it.each([429, 502, 503, 504])('est passagère quand le serveur répond %i', (statut) => {
    expect(estPassagere(zoneIndisponible(statut))).toBe(true);
  });

  it.each([400, 403, 404, 500])('est durable quand le serveur répond %i', (statut) => {
    expect(estPassagere(zoneIndisponible(statut))).toBe(false);
  });

  it('est passagère quand le réseau est coupé', () => {
    expect(estPassagere(zoneIndisponible('reseau'))).toBe(true);
  });

  it.each<ZoneIndisponible['motif']>(['delai', 'illisible'])('est durable pour le motif %s', (motif) => {
    expect(estPassagere(zoneIndisponible(motif))).toBe(false);
  });

  it('porte le statut de la réponse', () => {
    expect(zoneIndisponible(503)).toEqual({ _tag: 'ZoneIndisponible', motif: 503 });
  });

  it.each([
    ['TimeoutError', 'delai'],
    ['SyntaxError', 'illisible'],
    ['TypeError', 'reseau']
  ])('traduit l’erreur %s en motif %s', (nom, motif) => {
    expect(zoneEnPanne(nom)).toEqual({ _tag: 'ZoneIndisponible', motif });
  });
});
