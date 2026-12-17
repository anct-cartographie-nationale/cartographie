import { describe, expect, it } from 'vitest';
import { adresseEMailValidation } from './adresse-e-mail.validation';

describe('adresseEMailValidation', () => {
  it('should accept an address', () => {
    expect(adresseEMailValidation.safeParse('marie@example.fr').success).toBe(true);
  });

  it('should explain an invalid address', () => {
    expect(adresseEMailValidation.safeParse('marie').error?.issues[0]?.message).toBe(
      'Adresse e-mail invalide. Exemple : nom@domaine.fr'
    );
  });
});
