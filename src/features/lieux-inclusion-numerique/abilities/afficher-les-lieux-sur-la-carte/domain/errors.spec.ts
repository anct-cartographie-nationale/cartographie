import { describe, expect, it } from 'vitest';
import { estPassagere, zoneIndisponible } from './errors';

describe('zone indisponible', () => {
  it.each([429, 502, 503, 504])('est passagère quand le serveur répond %i', (statut) => {
    expect(estPassagere(zoneIndisponible(statut))).toBe(true);
  });

  it.each([400, 403, 404, 500])('est durable quand le serveur répond %i', (statut) => {
    expect(estPassagere(zoneIndisponible(statut))).toBe(false);
  });

  it('porte le statut de la réponse', () => {
    expect(zoneIndisponible(503)).toEqual({ _tag: 'ZoneIndisponible', statut: 503 });
  });
});
