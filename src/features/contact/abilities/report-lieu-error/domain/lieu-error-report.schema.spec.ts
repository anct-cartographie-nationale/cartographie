import { describe, expect, it } from 'vitest';
import { lieuErrorReportSchema } from './lieu-error-report.schema';

const report = {
  lieuNom: 'Bibliothèque de Vienne',
  lieuUrl: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes/isere/lieux/6403',
  informations: ['Adresse'],
  precision: '',
  email: ''
};

const errorsOf = (input: unknown): string[] =>
  lieuErrorReportSchema.safeParse(input).error?.issues.map(({ message }) => message) ?? [];

describe('lieu error report schema', () => {
  it('should accept a report without precision nor email', () => {
    expect(errorsOf(report)).toEqual([]);
  });

  it('should accept a report with an email', () => {
    expect(errorsOf({ ...report, email: 'jeanne@example.org' })).toEqual([]);
  });

  it('should refuse an invalid email', () => {
    expect(errorsOf({ ...report, email: 'jeanne' })).toEqual(['Adresse e-mail invalide']);
  });

  it('should refuse a report without any wrong information', () => {
    expect(errorsOf({ ...report, informations: [] })).toEqual(['Sélectionnez au moins une information inexacte']);
  });

  it('should refuse an unknown information', () => {
    expect(errorsOf({ ...report, informations: ['Inconnue'] })).toHaveLength(1);
  });

  it('should refuse a too long precision', () => {
    expect(errorsOf({ ...report, precision: 'a'.repeat(5001) })).toEqual([
      'La précision ne doit pas dépasser 5 000 caractères'
    ]);
  });

  it('should refuse a lieu url that is not a web page', () => {
    expect(errorsOf({ ...report, lieuUrl: 'javascript:alert(1)' })).toHaveLength(1);
  });
});
