import assert from 'node:assert';
import { type DataTable, Then, When } from '@cucumber/cucumber';
import { appendCollectivites } from './domain/append-collectivites';

type Rattachement = { 'code INSEE': string; département: string; région: string };

const etat: { rattachements: Rattachement[] } = { rattachements: [] };

const lieuDansLaCommune = (codeInsee: string) => ({ adresse: { code_insee: codeInsee } });

type LieuRattache = { adresse: { code_insee: string }; departement: string; region: string };

const enRattachement = ({ adresse, departement, region }: LieuRattache): Rattachement => ({
  'code INSEE': adresse.code_insee,
  département: departement,
  région: region
});

When('je rattache des lieux situés dans les communes :', (communes: DataTable) => {
  etat.rattachements = communes
    .hashes()
    .map(({ 'code INSEE': codeInsee = '' }) => appendCollectivites(lieuDansLaCommune(codeInsee)))
    .map(enRattachement);
});

Then('les lieux sont rattachés à :', (attendus: DataTable) => {
  assert.deepStrictEqual(etat.rattachements, attendus.hashes());
});
