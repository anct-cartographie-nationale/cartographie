import assert from 'node:assert';
import { Then, When } from '@cucumber/cucumber';
import { lieuxReferences, liste } from '../../lieux-inclusion-numerique.cucumber';
import { searchLieuxByNameFrom } from './implementations/lieux-cache/search-lieux-by-name.query';

const etat: { proposes: string[] } = { proposes: [] };

When('je recherche les lieux dont le nom contient {string}', async (recherche: string) => {
  etat.proposes = (await searchLieuxByNameFrom(lieuxReferences())(recherche)).map(({ nom }) => nom);
});

Then('la recherche propose {string}', (noms: string) => {
  assert.deepStrictEqual(etat.proposes, liste(noms));
});
