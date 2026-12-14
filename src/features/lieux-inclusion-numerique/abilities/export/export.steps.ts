import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import { type DataTable, Then, When } from '@cucumber/cucumber';
import { regions } from '@/libraries/collectivites';
import type { Collectivite, LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { filtresDuTableau, lieuxReferences, liste, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { fetchAllLieuxFrom } from './query';

const etat: { exportes: LieuxRouteResponse } = { exportes: [] };

const exporter = async (collectivite?: Collectivite, filtres?: DataTable) => {
  etat.exportes = await fetchAllLieuxFrom(lieuxReferences())(collectivite)(filtresDuTableau(filtres), maintenant());
};

When("j'exporte les lieux", async () => {
  await exporter();
});

When("j'exporte les lieux avec les filtres :", async (filtres: DataTable) => {
  await exporter(undefined, filtres);
});

When("j'exporte les lieux de la région {string}", async (slug: string) => {
  await exporter(regions.find((region) => region.slug === slug));
});

Then('les lieux exportés sont {string}', (noms: string) => {
  assert.deepStrictEqual(
    etat.exportes.map(({ nom }) => nom),
    liste(noms)
  );
});

Then('le lieu exporté {string} porte :', (nom: string, informations: DataTable) => {
  assertMatchesDataTable(informations)(etat.exportes.find((lieu) => lieu.nom === nom));
});
