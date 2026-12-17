import { describe, expect, it } from 'vitest';
import { cheminsAReferencer, planDuSite } from './plan-du-site';

const accueil = { chemin: '/', titre: 'Carte de France' };
const liste = { chemin: '/lieux', titre: 'Liste des lieux - France' };
const mentions = { chemin: '/mentions-legales', titre: 'Mentions légales' };

const plan = planDuSite({
  pages: [accueil, mentions, liste],
  regions: [
    { nom: 'Bretagne', slug: 'bretagne', departements: ['22', '29'] },
    { nom: 'Corse', slug: 'corse', departements: ['2A'] }
  ],
  departements: [
    { code: '2A', nom: 'Corse-du-Sud', slug: 'corse-du-sud' },
    { code: '22', nom: "Côtes-d'Armor", slug: 'cotes-d-armor' },
    { code: '29', nom: 'Finistère', slug: 'finistere' }
  ]
});

describe('le plan du site', () => {
  it('sépare la recherche de lieux des autres pages, et range chaque département sous sa région', () => {
    expect(plan).toEqual([
      {
        rubrique: 'Recherche',
        pages: [
          { ...accueil, sousPages: [] },
          { ...liste, sousPages: [] }
        ]
      },
      {
        rubrique: 'Territoires',
        pages: [
          {
            chemin: '/bretagne',
            titre: 'Bretagne',
            sousPages: [
              { chemin: '/bretagne/cotes-d-armor', titre: "Côtes-d'Armor", sousPages: [] },
              { chemin: '/bretagne/finistere', titre: 'Finistère', sousPages: [] }
            ]
          },
          {
            chemin: '/corse',
            titre: 'Corse',
            sousPages: [{ chemin: '/corse/corse-du-sud', titre: 'Corse-du-Sud', sousPages: [] }]
          }
        ]
      },
      { rubrique: 'Informations', pages: [{ ...mentions, sousPages: [] }] }
    ]);
  });

  it('référence chaque page du plan, et la liste des lieux de chaque territoire', () => {
    expect(cheminsAReferencer(plan)).toEqual([
      '/',
      '/lieux',
      '/bretagne',
      '/bretagne/lieux',
      '/bretagne/cotes-d-armor',
      '/bretagne/cotes-d-armor/lieux',
      '/bretagne/finistere',
      '/bretagne/finistere/lieux',
      '/corse',
      '/corse/lieux',
      '/corse/corse-du-sud',
      '/corse/corse-du-sud/lieux',
      '/mentions-legales'
    ]);
  });
});
