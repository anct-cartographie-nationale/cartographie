import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { regions } from '@/libraries/collectivites';
import type { Collectivite, LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { filtresDuTableau, lieuxReferences, liste, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { mediationNumeriqueToCsvLines } from './implementations/csv/mediation-numerique.transfer';
import { fetchAllLieuxFrom } from './implementations/lieux-cache/fetch-all-lieux.query';

type LieuAuFormatDuSchema = Parameters<typeof mediationNumeriqueToCsvLines>[0][number];

const etat: {
  exportes: LieuxRouteResponse;
  auFormatDuSchema: LieuAuFormatDuSchema[];
  colonnes: string[];
  lignes: Record<string, string>[];
} = { exportes: [], auFormatDuSchema: [], colonnes: [], lignes: [] };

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

Given('les lieux au format du schéma :', (lieux: DataTable) => {
  etat.auFormatDuSchema = lieux.hashes().map(lieuAuFormatDuSchema);
});

When('je mets les lieux au format CSV', () => {
  const [entete = [], ...lignes] = [...mediationNumeriqueToCsvLines(etat.auFormatDuSchema)].map(cellules);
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
