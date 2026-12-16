import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { Courriel } from '../../../domain/courriel';
import type { IntegrationRequest } from '../../../domain/integration-request';
import { demandeTransmise } from './demande-transmise';

const DEMANDE: IntegrationRequest = {
  email: Courriel('marie@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const MAINTENANT = new Date('2026-06-15T10:00:00.000Z');

describe('demandeTransmise', () => {
  it('should carry the subject, the address to answer and the time of the sending', () => {
    expect(demandeTransmise(DEMANDE, MAINTENANT)).toStrictEqual({
      objet: '[Cartographie] Nouvelle intégration de la cartographie via un copier / coller - Finistère',
      repondreA: 'marie@example.fr',
      demande: DEMANDE,
      envoyeeLe: MAINTENANT
    });
  });
});
