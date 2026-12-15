import { describe, expect, it } from 'vitest';
import { sharedAcrossBundles } from '@/libraries/nextjs/shared-across-bundles';
import type { IntegrationRequest } from '../../../../domain/integration-request';
import { prevenirLEquipe } from '../../domain/prevenir-l-equipe';
import { suivisDesDemandes } from './suivis-des-demandes.adapter';

const request: IntegrationRequest = {
  email: 'etat-partage@example.fr',
  territoire: { type: 'departement', code: '29', nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const copieDuServeur = (envoyes: IntegrationRequest[]) =>
  prevenirLEquipe({
    envoyerLaDemande: (demande) => {
      envoyes.push(demande);
      return Promise.resolve();
    },
    programmerUnEnvoi: () => () => undefined,
    lireLHeure: () => 0,
    suivis: suivisDesDemandes()
  });

describe('suivis des demandes', () => {
  it('should be the ones that every bundle of the server shares', () => {
    expect(suivisDesDemandes()).toBe(sharedAcrossBundles('cartographie.integration-request-throttle', () => new Map()));
  });

  it('should limit the requests received by two bundles of the server', async () => {
    const envoyes: IntegrationRequest[] = [];

    await copieDuServeur(envoyes)(request);
    await copieDuServeur(envoyes)({ ...request, sortie: 'qr-code' });

    expect(envoyes).toStrictEqual([request]);
  });
});
