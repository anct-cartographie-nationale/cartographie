import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { mediationNumeriqueToCsvLines } from './to-csv';

type LieuAuFormatDuSchema = Parameters<typeof mediationNumeriqueToCsvLines>[0][number];

const etat: { lieux: LieuAuFormatDuSchema[]; colonnes: string[]; lignes: Record<string, string>[] } = {
  lieux: [],
  colonnes: [],
  lignes: []
};

const lieuAuFormatDuSchema = ({
  id = '',
  nom = '',
  commune = '',
  code_postal = '',
  adresse = '',
  ...autres
}: Record<string, string>): LieuAuFormatDuSchema => ({
  id,
  nom,
  commune,
  code_postal,
  adresse,
  ...Object.fromEntries(Object.entries(autres).filter(([, valeur]) => valeur !== ''))
});

const CELLULE = /(?:^|,)(?:"([^"]*)")?/g;

const cellules = (ligneCsv: string): string[] => [...ligneCsv.trimEnd().matchAll(CELLULE)].map(([, valeur = '']) => valeur);

const enregistrement =
  (colonnes: string[]) =>
  (valeurs: string[]): Record<string, string> =>
    Object.fromEntries(colonnes.map((colonne, index) => [colonne, valeurs[index] ?? '']));

const ligneDuLieu = (id: string): Record<string, string> | undefined => etat.lignes.find((ligne) => ligne['id'] === id);

Given('les lieux au format du schéma :', (lieux: DataTable) => {
  etat.lieux = lieux.hashes().map(lieuAuFormatDuSchema);
});

When('je mets les lieux au format CSV', () => {
  const [entete = [], ...lignes] = [...mediationNumeriqueToCsvLines(etat.lieux)].map(cellules);
  etat.colonnes = entete;
  etat.lignes = lignes.map(enregistrement(entete));
});

Then('les colonnes du fichier sont :', (colonnes: DataTable) => {
  assert.deepStrictEqual(etat.colonnes, colonnes.raw().flat());
});

Then('la dernière colonne du fichier est {string}', (colonne: string) => {
  assert.strictEqual(etat.colonnes.at(-1), colonne);
});

Then('le fichier compte {int} lieux', (nombre: number) => {
  assert.strictEqual(etat.lignes.length, nombre);
});

Then('la ligne du lieu {string} contient :', (id: string, valeurs: DataTable) => {
  assertMatchesDataTable(valeurs)(ligneDuLieu(id));
});
