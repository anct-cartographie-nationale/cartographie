import { describe, expect, it } from 'vitest';
import { ADRESSE_DE_L_EQUIPE } from './adresse-de-l-equipe';

describe('adresse de l’équipe', () => {
  it('should be the mailbox of the cartographie team', () => {
    expect(ADRESSE_DE_L_EQUIPE).toBe('carto@inclusion-numerique.anct.gouv.fr');
  });
});
