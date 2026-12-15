import { describe, expect, it } from 'vitest';
import { lieuErrorReportMailtoHref } from './lieu-error-report-mailto.presenter';

describe('lieuErrorReportMailtoHref', () => {
  it('should report an error on the lieu to the cartographie team, with the page of the lieu', () => {
    expect(
      lieuErrorReportMailtoHref({
        lieuNom: 'Médiathèque & ludothèque',
        lieuUrl: 'https://cartographie.example.fr/lieux/mediatheque?source=carte'
      })
    ).toBe(
      'mailto:carto@inclusion-numerique.anct.gouv.fr?subject=Erreur%20signal%C3%A9e%20%E2%80%94%20M%C3%A9diath%C3%A8que%20%26%20ludoth%C3%A8que&body=URL%20de%20la%20page%20concern%C3%A9e%20%3A%20https%3A%2F%2Fcartographie.example.fr%2Flieux%2Fmediatheque%3Fsource%3Dcarte'
    );
  });
});
