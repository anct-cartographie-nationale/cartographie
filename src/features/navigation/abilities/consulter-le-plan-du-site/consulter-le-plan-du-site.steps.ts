import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { cheminsAReferencer, type PageDuSite, planDuSite, type RubriqueDuPlan } from './domain/plan-du-site';

const etat: { pages: readonly PageDuSite[]; plan: readonly RubriqueDuPlan[]; adresses: readonly string[] } = {
  pages: [],
  plan: [],
  adresses: []
};

const enSlug = (nom: string): string =>
  nom
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

Given('un site qui contient les pages :', (pages: DataTable) => {
  etat.pages = pages.hashes().map(({ adresse = '', titre = '' }) => ({ chemin: adresse, titre }));
});

Given('la région {string} qui contient le département {string}', (region: string, departement: string) => {
  etat.plan = planDuSite({
    pages: etat.pages,
    regions: [{ nom: region, slug: enSlug(region), departements: ['01'] }],
    departements: [{ code: '01', nom: departement, slug: enSlug(departement) }]
  });
});

const pagesDeLaRubrique = (nom: string) => etat.plan.find(({ rubrique }) => rubrique === nom)?.pages ?? [];

When('je consulte le plan du site', () => {
  etat.adresses = [];
});

When('un moteur de recherche lit les adresses du site', () => {
  etat.adresses = cheminsAReferencer(etat.plan);
});

Then('la rubrique {string} contient {string}', (rubrique: string, adresse: string) => {
  assert.ok(pagesDeLaRubrique(rubrique).some(({ chemin }) => chemin === adresse));
});

Then('la région {string} contient le département {string}', (region: string, departement: string) => {
  const entree = pagesDeLaRubrique('Territoires').find(({ chemin }) => chemin === region);
  assert.ok(entree?.sousPages.some(({ chemin }) => chemin === departement));
});

Then('il trouve {string}', (adresse: string) => {
  assert.ok(etat.adresses.includes(adresse));
});
