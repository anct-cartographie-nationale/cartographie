import assert from 'node:assert';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { filtersSchema, type LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { inMemoryLieuxSource } from '@/libraries/lieux-cache';
import type { TotauxParTerritoire } from './domain/totaux-par-territoire';
import { lieuxParTerritoireAvec } from './implementations/lieux-cache/lieux-par-territoire.query';

const MAINTENANT = new Date('2026-12-14T10:00:00Z');

const etat: { lieux: LieuxRouteResponse; statistiques?: TotauxParTerritoire } = { lieux: [] };

const liste = (valeur: string | undefined): string[] =>
  (valeur ?? '')
    .split(',')
    .map((element) => element.trim())
    .filter((element) => element !== '');

const lieuDuTableau = (ligne: Record<string, string>, index: number): LieuxRouteResponse[number] => ({
  id: `lieu-${index}`,
  nom: ligne['nom'] ?? '',
  pivot: '',
  adresse: {
    commune: '',
    nom_voie: '',
    code_insee: ligne['code INSEE'] ?? '',
    repetition: '',
    code_postal: '',
    numero_voie: ''
  },
  date_maj: '2026-01-01',
  source: 'specification',
  services: liste(ligne['services'])
});

const statistiques = (): TotauxParTerritoire => {
  assert.ok(etat.statistiques, 'Aucune statistique consultée');
  return etat.statistiques;
};

const consulter = async (filtres: Record<string, string>) => {
  etat.statistiques = await lieuxParTerritoireAvec(inMemoryLieuxSource(etat.lieux))(filtersSchema.parse(filtres), MAINTENANT);
};

Given('les lieux recensés :', (lieux: DataTable) => {
  etat.lieux = lieux.hashes().map(lieuDuTableau);
});

When('je consulte les statistiques de la carte', async () => {
  await consulter({});
});

When('je consulte les statistiques de la carte avec les filtres :', async (filtres: DataTable) => {
  await consulter(filtres.rowsHash());
});

Then(/^le département "([^"]+)" compte (\d+) lieux?$/, (code: string, nombre: string) => {
  assert.strictEqual(statistiques().departements.find((departement) => departement.code === code)?.nombreLieux, Number(nombre));
});

Then(/^la région "([^"]+)" compte (\d+) lieux?$/, (code: string, nombre: string) => {
  assert.strictEqual(statistiques().regions.find((region) => region.code === code)?.nombreLieux, Number(nombre));
});

Then('les régions présentées sont {string}', (slugs: string) => {
  assert.deepStrictEqual(
    statistiques().regions.map(({ slug }) => slug),
    liste(slugs)
  );
});

Then('les départements présentés sont {string}', (slugs: string) => {
  assert.deepStrictEqual(
    statistiques().departements.map(({ slug }) => slug),
    liste(slugs)
  );
});
