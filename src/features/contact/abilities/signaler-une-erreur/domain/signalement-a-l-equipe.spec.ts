import { describe, expect, it } from 'vitest';
import { Courriel } from '../../../domain/courriel';
import { LienDuLieu } from './lien-du-lieu';
import type { Signalement } from './signalement';
import { signalementALEquipe } from './signalement-a-l-equipe';

const SIGNALEMENT: Signalement = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: LienDuLieu('https://carto.test/lieux/6403'),
  informations: ['Adresse'],
  precision: '',
  email: ''
};

describe('signalementALEquipe', () => {
  it('should name the lieu in the subject, without any address to answer', () => {
    expect(signalementALEquipe(SIGNALEMENT)).toStrictEqual({
      objet: '[Cartographie] Erreur signalée — Bibliothèque de Vienne',
      signalement: SIGNALEMENT
    });
  });

  it('should let the team answer the person who gave an e-mail', () => {
    expect(signalementALEquipe({ ...SIGNALEMENT, email: Courriel('jeanne@example.org') }).repondreA).toBe('jeanne@example.org');
  });
});
