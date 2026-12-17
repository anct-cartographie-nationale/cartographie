import { describe, expect, it } from 'vitest';
import { configurationDepuisAttributs } from './configuration';

describe('configuration du web component depuis les attributs de sa balise', () => {
  it("appelle l'API de la page hôte quand la balise ne donne pas son adresse", () => {
    expect(configurationDepuisAttributs({}).apiUrl).toBe('');
  });

  it("appelle l'API à l'adresse donnée par la balise", () => {
    expect(configurationDepuisAttributs({ apiUrl: 'https://carto.example.fr/api' }).apiUrl).toBe(
      'https://carto.example.fr/api'
    );
  });

  it('démarre sur la carte de France sans route initiale', () => {
    expect(configurationDepuisAttributs({}).routeInitiale).toBe('/');
  });

  it('démarre sur la route initiale donnée par la balise', () => {
    expect(configurationDepuisAttributs({ routeInitiale: '/lieux' }).routeInitiale).toBe('/lieux');
  });

  it('ramène le logo vers la route initiale', () => {
    expect(configurationDepuisAttributs({ routeInitiale: '/bretagne' }).navbar.homeUrl).toBe('/bretagne');
  });

  it('affiche le nom, le logo et l’aide donnés par la balise', () => {
    expect(
      configurationDepuisAttributs({
        appName: 'Carto du Cher',
        logoUrl: 'https://cher.example.fr/logo.svg',
        helpUrl: 'https://cher.example.fr/aide',
        helpLabel: 'Aide'
      }).navbar
    ).toEqual({
      appName: 'Carto du Cher',
      logoUrl: 'https://cher.example.fr/logo.svg',
      helpUrl: 'https://cher.example.fr/aide',
      helpLabel: 'Aide',
      homeUrl: undefined,
      integrationUrl: 'https://cartographie.societenumerique.gouv.fr/integrer',
      enTeteDeLaPage: false
    });
  });

  it("propose d'intégrer la cartographie depuis le site donné par la balise", () => {
    expect(configurationDepuisAttributs({ siteUrl: 'https://carto.example.fr' }).navbar.integrationUrl).toBe(
      'https://carto.example.fr/integrer'
    );
  });

  it('donne le site de la balise aux liens de partage', () => {
    expect(configurationDepuisAttributs({ siteUrl: 'https://carto.example.fr' }).siteUrl).toBe('https://carto.example.fr');
  });

  it('centre la carte sur la position donnée par la balise', () => {
    expect(configurationDepuisAttributs({ latitude: 47.08, longitude: 2.39, zoom: 9 }).carte).toEqual({
      latitude: 47.08,
      longitude: 2.39,
      zoom: 9
    });
  });

  it('ne restreint aucun territoire quand la balise ne le demande pas', () => {
    expect(configurationDepuisAttributs({}).territoires).toEqual({ type: undefined, codes: undefined });
  });

  it('ignore un type de territoire inconnu', () => {
    expect(configurationDepuisAttributs({ territoireType: 'planetes' }).territoires.type).toBeUndefined();
  });

  it('restreint aux territoires listés par la balise, sans espaces ni code vide', () => {
    expect(configurationDepuisAttributs({ territoireType: 'departements', territoires: ' 18, 36,,41 ' }).territoires).toEqual({
      type: 'departements',
      codes: ['18', '36', '41']
    });
  });

  it("mesure l'audience avec le Matomo donné par la balise", () => {
    expect(configurationDepuisAttributs({ matomoUrl: 'https://matomo.example.fr', matomoSiteId: '12' }).suiviDAudience).toEqual(
      { url: 'https://matomo.example.fr', siteId: '12' }
    );
  });
});
