import { describe, expect, it } from 'vitest';
import { sharedAcrossBundles } from '@/libraries/nextjs/shared-across-bundles';
import { CodeDeTerritoire } from '../../../../domain/code-de-territoire';
import { Courriel } from '../../../../domain/courriel';
import type { IntegrationRequest } from '../../../../domain/integration-request';
import { prevenirLEquipe } from '../../domain/prevenir-l-equipe';
import { enregistrerLeSuivi, lireLeSuivi } from './suivis-des-demandes.adapter';

const request: IntegrationRequest = {
  email: Courriel('etat-partage@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const MAINTENANT = new Date('2026-06-15T10:00:00.000Z');

const copieDuServeur = (envoyes: IntegrationRequest[]) =>
  prevenirLEquipe({
    envoyerLaDemande: ({ demande }) => {
      envoyes.push(demande);
      return Promise.resolve();
    },
    programmerUnEnvoi: () => () => undefined,
    lireLeSuivi,
    enregistrerLeSuivi
  });

describe('suivis des demandes', () => {
  it('should be the ones that every bundle of the server shares', () => {
    const suivi = { entry: { sentAt: MAINTENANT, sentFingerprint: 'partagé' } };
    enregistrerLeSuivi('partagé', suivi);

    expect(sharedAcrossBundles('cartographie.integration-request-throttle', () => new Map()).get('partagé')).toBe(suivi);
  });

  it('should limit the requests received by two bundles of the server', async () => {
    const envoyes: IntegrationRequest[] = [];

    await copieDuServeur(envoyes)({ demande: request, maintenant: MAINTENANT });
    await copieDuServeur(envoyes)({ demande: { ...request, sortie: 'qr-code' }, maintenant: MAINTENANT });

    expect(envoyes).toStrictEqual([request]);
  });
});
