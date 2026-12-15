import { describe, expect, it } from 'vitest';
import { Courriel } from '../../../../domain/courriel';
import type { Territoire } from '../../domain/territoire';
import { integrationRequest, missingHint } from './integration-generator.presenter';

const lyon: Territoire = {
  type: 'commune',
  code: '69123',
  nom: 'Lyon',
  localisation: { latitude: 45.758, longitude: 4.835 },
  zoom: 13,
  path: '/auvergne-rhone-alpes/rhone',
  filtre: { type: 'communes', codes: ['69123'] }
};

const metropole: Territoire = {
  ...lyon,
  type: 'epci',
  code: '200046977',
  nom: 'Métropole de Lyon',
  filtre: { type: 'communes', codes: ['69123', '69266'] }
};

const lien = 'https://carto.test/auvergne-rhone-alpes/rhone';

describe('missingHint', () => {
  it('should ask for the email and the territory when both are missing', () => {
    expect(missingHint({ hasEmail: false, hasTerritoire: false })).toBe(
      "Renseignez votre adresse e-mail et sélectionnez un territoire pour obtenir votre lien, votre code d'intégration ou votre QR code."
    );
  });

  it('should ask for the email when only the email is missing', () => {
    expect(missingHint({ hasEmail: false, hasTerritoire: true })).toBe(
      "Renseignez votre adresse e-mail pour obtenir votre lien, votre code d'intégration ou votre QR code."
    );
  });

  it('should ask for the territory when only the territory is missing', () => {
    expect(missingHint({ hasEmail: true, hasTerritoire: false })).toBe(
      "Sélectionnez un territoire pour obtenir votre lien, votre code d'intégration ou votre QR code."
    );
  });
});

describe('integrationRequest', () => {
  it('should describe a commune by its code and its name', () => {
    expect(
      integrationRequest({
        email: Courriel('camille@lyon.fr'),
        territoire: lyon,
        vue: 'filtree',
        usage: { sortie: 'lien', lien }
      })
    ).toStrictEqual({
      email: Courriel('camille@lyon.fr'),
      territoire: { type: 'commune', code: '69123', nom: 'Lyon' },
      vue: 'filtree',
      sortie: 'lien',
      lien
    });
  });

  it('should count the communes of an EPCI', () => {
    expect(
      integrationRequest({
        email: Courriel('camille@lyon.fr'),
        territoire: metropole,
        vue: 'centree',
        usage: { sortie: 'iframe', lien, code: '<iframe></iframe>' }
      })
    ).toStrictEqual({
      email: Courriel('camille@lyon.fr'),
      territoire: { type: 'epci', code: '200046977', nom: 'Métropole de Lyon', nombreCommunes: 2 },
      vue: 'centree',
      sortie: 'iframe',
      lien,
      code: '<iframe></iframe>'
    });
  });
});
