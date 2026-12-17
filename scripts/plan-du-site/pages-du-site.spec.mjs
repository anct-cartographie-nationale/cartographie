import { describe, expect, it } from 'vitest';
import { pagesDuSite } from './pages-du-site.mjs';

describe('les pages du site', () => {
  it('lit l’adresse et le titre d’une page, sans le nom du site', () => {
    expect(
      pagesDuSite([
        {
          fichier: '(legal)/accessibilite/page.tsx',
          source: `export const metadata = { title: "Déclaration d'accessibilité | Cartographie Nationale" };`
        }
      ])
    ).toEqual([{ chemin: '/accessibilite', titre: "Déclaration d'accessibilité" }]);
  });

  it('lit un titre composé de plusieurs textes', () => {
    expect(
      pagesDuSite([
        {
          fichier: '(main)/(full-page)/(regions)/lieux/(liste)/page.tsx',
          source: "title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)(\n  'Liste des lieux',\n  'France'\n),"
        }
      ])
    ).toEqual([{ chemin: '/lieux', titre: 'Liste des lieux - France' }]);
  });

  it('nomme la carte de France sur l’accueil', () => {
    expect(
      pagesDuSite([{ fichier: '(main)/page.tsx', source: "title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('France')" }])
    ).toEqual([{ chemin: '/', titre: 'Carte de France' }]);
  });

  it('écarte les pages dont l’adresse dépend d’un paramètre ou d’une recherche', () => {
    expect(
      pagesDuSite([
        { fichier: '(main)/[region]/page.tsx', source: "title: 'Région'" },
        { fichier: '(main)/autour/page.tsx', source: "title: 'Autour'" }
      ])
    ).toEqual([]);
  });

  it('range les pages par adresse', () => {
    expect(
      pagesDuSite([
        { fichier: 'b/page.tsx', source: "title: 'B'" },
        { fichier: 'a/page.tsx', source: "title: 'A'" }
      ]).map(({ chemin }) => chemin)
    ).toEqual(['/a', '/b']);
  });

  it('refuse une page dont il ne trouve pas le titre', () => {
    expect(() => pagesDuSite([{ fichier: 'aide/page.tsx', source: 'title: titreDeLaPage' }])).toThrow('/aide');
  });
});
