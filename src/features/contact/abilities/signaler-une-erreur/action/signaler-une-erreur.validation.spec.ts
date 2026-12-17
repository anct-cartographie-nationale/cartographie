import { describe, expect, it } from 'vitest';
import { INFORMATIONS_INEXACTES } from '../domain/signalement';
import { signalerUneErreurValidation } from './signaler-une-erreur.validation';

const report = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/isere/lieux/6403',
  informations: ['Adresse'],
  precision: '',
  email: ''
};

const issuesOf = (input: unknown) => signalerUneErreurValidation.safeParse(input).error?.issues;

describe('lieu error report schema', () => {
  it('should accept a report without precision nor email', () => {
    expect(issuesOf(report)).toBeUndefined();
  });

  it('should accept a report with an email', () => {
    expect(issuesOf({ ...report, email: 'jeanne@example.org' })).toBeUndefined();
  });

  it('should refuse an invalid email', () => {
    expect(issuesOf({ ...report, email: 'jeanne' })).toMatchObject([
      { message: 'Adresse e-mail invalide. Exemple : nom@domaine.fr' }
    ]);
  });

  it('should say that an email is too long', () => {
    expect(issuesOf({ ...report, email: `${'a'.repeat(243)}@example.org` })).toMatchObject([
      { message: 'L’adresse e-mail ne doit pas dépasser 254 caractères' }
    ]);
  });

  it('should refuse a report without any wrong information', () => {
    expect(issuesOf({ ...report, informations: [] })).toMatchObject([
      { message: 'Sélectionnez au moins une information inexacte' }
    ]);
  });

  it('should accept every wrong information at once', () => {
    expect(issuesOf({ ...report, informations: INFORMATIONS_INEXACTES })).toBeUndefined();
  });

  it('should refuse more informations than the list contains', () => {
    expect(issuesOf({ ...report, informations: [...INFORMATIONS_INEXACTES, 'Adresse'] })).toHaveLength(1);
  });

  it('should refuse an unknown information', () => {
    expect(issuesOf({ ...report, informations: ['Inconnue'] })).toHaveLength(1);
  });

  it('should refuse a too long precision', () => {
    expect(issuesOf({ ...report, precision: 'a'.repeat(5001) })).toMatchObject([
      { message: 'La précision ne doit pas dépasser 5 000 caractères' }
    ]);
  });

  it('should refuse a lieu url that is not a web page', () => {
    expect(issuesOf({ ...report, lieuUrl: 'javascript:alert(1)' })).toHaveLength(1);
  });

  it('should accept a lieu url over http', () => {
    expect(issuesOf({ ...report, lieuUrl: 'http://cartographie.societenumerique.gouv.fr/lieux/6403' })).toBeUndefined();
  });

  it('should refuse a lieu url whose protocol only ends like http', () => {
    expect(issuesOf({ ...report, lieuUrl: 'xhttps://cartographie.societenumerique.gouv.fr/lieux/6403' })).toHaveLength(1);
  });

  it('should refuse a lieu url whose protocol only starts like http', () => {
    expect(issuesOf({ ...report, lieuUrl: 'httpsx://cartographie.societenumerique.gouv.fr/lieux/6403' })).toHaveLength(1);
  });
});
