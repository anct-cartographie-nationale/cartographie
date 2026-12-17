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

  it.each([
    { cas: 'sans numéro ni répétition', voie: {}, attendue: 'rue Moyenne, 18000 Bourges' },
    { cas: 'sans répétition', voie: { numero_voie: '12' }, attendue: '12 rue Moyenne, 18000 Bourges' },
    { cas: 'sans nom de voie', voie: { nom_voie: '' }, attendue: '18000 Bourges' }
  ])('should write the address $cas', ({ voie, attendue }) => {
    expect(
      adresseComplete({ nom_voie: 'rue Moyenne', code_postal: '18000', commune: 'Bourges', code_insee: '18033', ...voie })
    ).toBe(attendue);
  });
});
