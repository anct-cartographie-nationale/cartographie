import { describe, expect, it } from 'vitest';
import { appendCollectivites } from './append-collectivites';

describe('region', () => {
  it('should append departement and region codes to lieu with code insee', () => {
    const lieu = {
      adresse: {
        code_insee: '75101'
      }
    };

    const withCodes = appendCollectivites(lieu);

    expect(withCodes).toStrictEqual({
      adresse: {
        code_insee: '75101'
      },
      departement: 'paris',
      region: 'ile-de-france'
    });
  });

  it('should append departement and region codes to lieu with code insee in outremer', () => {
    const lieu = {
      adresse: {
        code_insee: '97102'
      }
    };

    const withCodes = appendCollectivites(lieu);

    expect(withCodes).toStrictEqual({
      adresse: {
        code_insee: '97102'
      },
      departement: 'guadeloupe',
      region: 'guadeloupe'
    });
  });
  it('should append empty departement and region to lieu with an unknown code insee', () => {
    expect(appendCollectivites({ adresse: { code_insee: '00000' } })).toStrictEqual({
      adresse: { code_insee: '00000' },
      departement: '',
      region: ''
    });
  });
});
