import { describe, expect, it } from 'vitest';
import { titreDuContact, valeursDuChamp } from './contact.presenter';

describe('contact presenter', () => {
  it('should split the values separated by a pipe and trim them', () => {
    expect(valeursDuChamp('https://a.example.fr | https://b.example.fr')).toStrictEqual([
      'https://a.example.fr',
      'https://b.example.fr'
    ]);
  });

  it('should ignore the empty values', () => {
    expect(valeursDuChamp(' | contact@example.fr |')).toStrictEqual(['contact@example.fr']);
  });

  it('should have no value without the field', () => {
    expect(valeursDuChamp(undefined)).toStrictEqual([]);
  });

  it('should invite to contact a France Services adviser', () => {
    expect(titreDuContact(true)).toBe('Contactez un conseiller France Services');
  });

  it('should invite to contact the lieu', () => {
    expect(titreDuContact(false)).toBe('Contactez le lieu');
  });
});
