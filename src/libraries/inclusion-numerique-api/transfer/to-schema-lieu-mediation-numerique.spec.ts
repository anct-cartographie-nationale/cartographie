import { describe, expect, it } from 'vitest';
import type { LieuxRouteResponse } from '../routes';
import { toSchemaLieuMediationNumerique } from './to-schema-lieu-mediation-numerique';

const lieu: LieuxRouteResponse[number] = {
  id: '1',
  nom: 'Lieu 1',
  date_maj: '2025-09-15T08:23:00Z',
  pivot: '43497452600012',
  source: 'Coop',
  adresse: {
    numero_voie: '123',
    repetition: '',
    nom_voie: 'Rue Principale',
    commune: 'Paris',
    code_postal: '75001',
    code_insee: '75056'
  }
};

describe('to schema lieu mediation numerique', () => {
  it('should join services with a pipe', () => {
    const { services } = toSchemaLieuMediationNumerique({
      ...lieu,
      services: ['Aide aux démarches administratives', 'Utilisation sécurisée du numérique']
    });

    expect(services).toBe('Aide aux démarches administratives|Utilisation sécurisée du numérique');
  });

  it('should have empty services when the lieu has none', () => {
    expect(toSchemaLieuMediationNumerique(lieu).services).toBe('');
  });
});
