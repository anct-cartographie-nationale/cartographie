import { describe, expect, it } from 'vitest';
import { identiteDeLEnTete, retourALAccueil } from './en-tete.presenter';

describe('identiteDeLEnTete', () => {
  it('should carry the name, the logo and the home of the structure', () => {
    expect(
      identiteDeLEnTete({ appName: 'Cartographie du Cher', logoUrl: '/cher.svg', homeUrl: '/centre-val-de-loire/cher' })
    ).toStrictEqual({
      nom: 'Cartographie du Cher',
      logo: '/cher.svg',
      accueil: '/centre-val-de-loire/cher',
      affichee: true
    });
  });

  it('should lead to the map of France without a home', () => {
    expect(identiteDeLEnTete({ appName: 'Cartographie du Cher' }).accueil).toBe('/');
  });

  it('should be shown with a logo only', () => {
    expect(identiteDeLEnTete({ logoUrl: '/cher.svg' }).affichee).toBe(true);
  });

  it('should be hidden without a name nor a logo', () => {
    expect(identiteDeLEnTete({ appName: '', logoUrl: '' }).affichee).toBe(false);
  });
});

describe('retourALAccueil', () => {
  it('should keep the filters and forget the page', () => {
    expect(retourALAccueil('/centre-val-de-loire/cher', new URLSearchParams('services=Aide&page=2'))).toBe(
      '/centre-val-de-loire/cher?services=Aide'
    );
  });
});
