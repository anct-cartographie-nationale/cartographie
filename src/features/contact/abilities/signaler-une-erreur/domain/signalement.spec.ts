import { describe, expect, it } from 'vitest';
import { INFORMATIONS_INEXACTES } from './signalement';

describe('signalement', () => {
  it('should offer the informations that can be reported as wrong', () => {
    expect(INFORMATIONS_INEXACTES).toEqual([
      'Horaires d’ouverture',
      'Adresse',
      'Coordonnées (téléphone, e-mail, site internet)',
      'Services et types d’accompagnement proposés',
      'Le lieu est définitivement fermé',
      'Autre information'
    ]);
  });
});
