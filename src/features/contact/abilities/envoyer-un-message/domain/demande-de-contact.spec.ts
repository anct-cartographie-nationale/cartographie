import { describe, expect, it } from 'vitest';
import { STATUTS, TYPES_DE_DEMANDE } from './demande-de-contact';

describe('demande de contact', () => {
  it('should offer the statuts of the people who write to the team', () => {
    expect(STATUTS).toEqual([
      "Structure d'inclusion numérique",
      'Médiateur numérique',
      'Conseiller numérique',
      'Coordinateur Conseiller numérique',
      'Usager',
      'Autre'
    ]);
  });

  it('should offer the types de demande that the team handles', () => {
    expect(TYPES_DE_DEMANDE).toEqual([
      'Demander de mettre à jour une page',
      'Demander de supprimer une information',
      'Renseignements sur un lieu',
      'Bug'
    ]);
  });
});
