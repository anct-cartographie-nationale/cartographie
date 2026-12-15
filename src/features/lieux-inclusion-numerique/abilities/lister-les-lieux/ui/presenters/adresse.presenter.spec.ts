import { describe, expect, it } from 'vitest';
import { adresseComplete } from './adresse.presenter';

describe('adresse presenter', () => {
  it('should write the number, the repetition, the street, the postal code and the town', () => {
    expect(
      adresseComplete({
        numero_voie: '12',
        repetition: 'bis',
        nom_voie: 'rue Moyenne',
        code_postal: '18000',
        commune: 'Bourges',
        code_insee: '18033'
      })
    ).toBe('12bis rue Moyenne, 18000 Bourges');
  });
});
