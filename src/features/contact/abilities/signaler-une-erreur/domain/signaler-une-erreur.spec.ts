import { describe, expect, it } from 'vitest';
import { LienDuLieu } from './lien-du-lieu';
import type { Signalement } from './signalement';
import { signalerUneErreur } from './signaler-une-erreur';

const SIGNALEMENT: Signalement = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: LienDuLieu('https://carto.test/lieux/6403'),
  informations: ['Adresse'],
  precision: '',
  email: ''
};

describe('signalerUneErreur', () => {
  it('should give the signalement sent to the team', async () => {
    const signaler = signalerUneErreur({ envoyerLeSignalement: () => Promise.resolve() });

    await expect(signaler({ signalement: SIGNALEMENT })).resolves.toStrictEqual({
      success: true,
      data: { objet: '[Cartographie] Erreur signalée — Bibliothèque de Vienne', signalement: SIGNALEMENT }
    });
  });

  it('should let a failure of the sending go up to the entry point', async () => {
    const signaler = signalerUneErreur({ envoyerLeSignalement: () => Promise.reject(new Error('SMTP indisponible')) });

    await expect(signaler({ signalement: SIGNALEMENT })).rejects.toThrow('SMTP indisponible');
  });
});
