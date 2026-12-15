import { describe, expect, it } from 'vitest';
import { envoyerUnMessageValidation } from './envoyer-un-message.validation';

const message = {
  prenom: 'Jeanne',
  nom: 'Martin',
  email: 'jeanne@example.org',
  statut: 'Médiateur numérique',
  pageUrl: '',
  typeDemande: 'Bug',
  description: ''
};

const issuesOf = (input: unknown) => envoyerUnMessageValidation.safeParse(input).error?.issues;

describe('contact form schema', () => {
  it('should accept a message without page url nor description', () => {
    expect(issuesOf(message)).toBeUndefined();
  });

  it('should accept a message with a page url', () => {
    expect(issuesOf({ ...message, pageUrl: 'https://cartographie.societenumerique.gouv.fr/lieux' })).toBeUndefined();
  });

  it('should refuse a message without prenom', () => {
    expect(issuesOf({ ...message, prenom: '' })).toMatchObject([{ message: 'Le champ prénom est obligatoire' }]);
  });

  it('should refuse a message without nom', () => {
    expect(issuesOf({ ...message, nom: '' })).toMatchObject([{ message: 'Le champ nom est obligatoire' }]);
  });

  it('should refuse an invalid email', () => {
    expect(issuesOf({ ...message, email: 'jeanne' })).toMatchObject([{ message: 'Adresse e-mail invalide' }]);
  });

  it('should refuse a message without statut', () => {
    expect(issuesOf({ ...message, statut: '' })).toMatchObject([{ message: 'Le champ statut est obligatoire' }]);
  });

  it('should refuse a statut outside the list', () => {
    expect(issuesOf({ ...message, statut: 'Médiatrice numérique' })).toMatchObject([
      { message: 'Le champ statut est obligatoire' }
    ]);
  });

  it('should refuse an invalid page url', () => {
    expect(issuesOf({ ...message, pageUrl: 'cartographie' })).toMatchObject([{ message: 'URL invalide' }]);
  });

  it('should refuse a message without type de demande', () => {
    expect(issuesOf({ ...message, typeDemande: '' })).toMatchObject([{ message: 'Le champ type de demande est obligatoire' }]);
  });

  it('should refuse a type de demande outside the list', () => {
    expect(issuesOf({ ...message, typeDemande: 'Question' })).toMatchObject([
      { message: 'Le champ type de demande est obligatoire' }
    ]);
  });
});
