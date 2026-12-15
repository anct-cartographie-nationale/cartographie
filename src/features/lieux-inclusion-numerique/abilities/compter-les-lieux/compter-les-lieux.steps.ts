import assert from 'node:assert';
import { type DataTable, Then, When } from '@cucumber/cucumber';
import { departements, regions } from '@/libraries/collectivites';
import type { Collectivite } from '@/libraries/inclusion-numerique-api';
import { filtresDuTableau, lieuxReferences, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { countLieuxFrom } from './implementations/lieux-cache/count-lieux.query';

const etat: { nombre?: number } = {};

const compter = async (collectivite?: Collectivite, filtres?: DataTable) => {
  etat.nombre = await countLieuxFrom(lieuxReferences())(collectivite)(filtresDuTableau(filtres), maintenant());
};

When('je compte les lieux', async () => {
  await compter();
});

When('je compte les lieux avec les filtres :', async (filtres: DataTable) => {
  await compter(undefined, filtres);
});

When('je compte les lieux de la région {string}', async (slug: string) => {
  await compter(regions.find((region) => region.slug === slug));
});

When('je compte les lieux du département {string}', async (slug: string) => {
  await compter(departements.find((departement) => departement.slug === slug));
});

Then(/^(\d+) lieux? (?:sont|est) comptés?$/, (nombre: string) => {
  assert.strictEqual(etat.nombre, Number(nombre));
});
