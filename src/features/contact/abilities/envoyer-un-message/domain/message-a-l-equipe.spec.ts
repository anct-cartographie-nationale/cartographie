import { describe, expect, it } from 'vitest';
import { Courriel } from '../../../domain/courriel';
import type { DemandeDeContact } from './demande-de-contact';
import { messageALEquipe } from './message-a-l-equipe';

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

describe('messageALEquipe', () => {
  it('should name the type of demande and the person in the subject', () => {
    expect(messageALEquipe(DEMANDE, MAINTENANT).objet).toBe('[Cartographie] Bug — Jeanne Martin');
  });

  it('should let the team answer the person', () => {
    expect(messageALEquipe(DEMANDE, MAINTENANT).repondreA).toBe('jeanne@example.org');
  });
});
