import { describe, expect, it } from 'vitest';
import { Courriel } from '../../../domain/courriel';
import type { DemandeDeContact } from './demande-de-contact';
import { envoyerUnMessage } from './envoyer-un-message';

const DEMANDE: DemandeDeContact = {
  prenom: 'Jeanne',
  nom: 'Martin',
  email: Courriel('jeanne@example.org'),
  statut: 'Usager',
  pageUrl: '',
  typeDemande: 'Bug',
  description: 'La carte ne s’affiche pas.'
};

const MAINTENANT = new Date('2026-06-15T10:00:00.000Z');

describe('envoyerUnMessage', () => {
  it('should give the message sent to the team', async () => {
    const envoyer = envoyerUnMessage({ envoyerLeMessage: () => Promise.resolve() });

    await expect(envoyer({ demande: DEMANDE, maintenant: MAINTENANT })).resolves.toStrictEqual({
      success: true,
      data: {
        objet: '[Cartographie] Bug — Jeanne Martin',
        repondreA: 'jeanne@example.org',
        demande: DEMANDE,
        envoyeLe: MAINTENANT
      }
    });
  });

  it('should let a failure of the sending go up to the entry point', async () => {
    const envoyer = envoyerUnMessage({ envoyerLeMessage: () => Promise.reject(new Error('SMTP indisponible')) });

    await expect(envoyer({ demande: DEMANDE, maintenant: MAINTENANT })).rejects.toThrow('SMTP indisponible');
  });
});
