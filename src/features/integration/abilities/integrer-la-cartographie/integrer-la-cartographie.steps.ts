import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { departements, regions } from '@/libraries/collectivites';
import type { Vue } from '../../domain/integration-request';
import { contrastColor } from './domain/contrast-color';
import { buildIframeHtml } from './domain/iframe-html';
import { buildIntegrationUrl } from './domain/integration-url';
import {
  type Territoire,
  territoireFromCommune,
  territoireFromDepartement,
  territoireFromEpci,
  territoireFromRegion
} from './domain/territoire';
import { buildWebComponentHtml } from './domain/web-component-html';

const SITE = 'https://cartographie.societenumerique.gouv.fr/';

const LYON = { latitude: 45.758, longitude: 4.835 };

const etat: {
  territoires: Record<string, string>[];
  territoire?: Territoire;
  lien?: string;
  attributs?: Record<string, string>;
  versions: string[];
  couleurs: string[];
} = { territoires: [], couleurs: [], versions: [] };

const liste = (valeur: string): string[] =>
  valeur
    .split(',')
    .map((element) => element.trim())
    .filter((element) => element !== '');

const VERSION_PUBLIEE = /@gouvfr-anct\/cartographie-nationale@([^/]+)\//g;

const ATTRIBUT = /([a-z-]+)="([^"]*)"/g;

const attributs = (html: string): Record<string, string> =>
  Object.fromEntries([...html.matchAll(ATTRIBUT)].map(([, nom = '', valeur = '']) => [nom, valeur]));

const balise = (html: string, nom: string): string => html.match(new RegExp(`<${nom}[\\s\\S]*?>`))?.[0] ?? '';

type LigneDeTerritoire = Record<string, string>;

const TERRITOIRES: Record<string, (ligne: LigneDeTerritoire) => Territoire | undefined> = {
  région: ({ code }) => {
    const region = regions.find((candidate) => candidate.code === code);
    return region && territoireFromRegion(region);
  },
  département: ({ code }) => {
    const departement = departements.find((candidate) => candidate.code === code);
    return departement && territoireFromDepartement(departement, regions);
  },
  commune: ({ code = '', nom = '' }) =>
    territoireFromCommune({ code, nom, codeDepartement: code.slice(0, 2), localisation: LYON }, departements, regions),
  intercommunalité: ({ code = '', nom = '', communes = '' }) =>
    territoireFromEpci({ code, nom, communes: liste(communes), localisation: LYON }, departements, regions)
};

const territoireChoisi = (ligne: LigneDeTerritoire): Territoire => {
  const territoire = TERRITOIRES[ligne['type'] ?? '']?.(ligne);
  assert.ok(territoire, `Territoire inconnu : ${ligne['type']} ${ligne['code']}`);
  return territoire;
};

const territoire = (): Territoire => {
  assert.ok(etat.territoire, 'Aucun territoire choisi');
  return etat.territoire;
};

When('je choisis les territoires :', (territoires: DataTable) => {
  etat.territoires = territoires
    .hashes()
    .map(territoireChoisi)
    .map(({ nom, path, filtre, zoom }) => ({
      nom,
      page: path,
      filtre: `${filtre.type} ${filtre.codes.join(',')}`,
      zoom: String(zoom)
    }));
});

Then('les territoires mènent à :', (territoires: DataTable) => {
  assert.deepStrictEqual(etat.territoires, territoires.hashes());
});

Given("la commune de {string} choisie pour l'intégration", (nom: string) => {
  etat.territoire = territoireChoisi({ type: 'commune', code: '69123', nom });
});

When('je génère le lien de la vue {string}', (vue: Vue) => {
  etat.lien = buildIntegrationUrl({ siteUrl: SITE, territoire: territoire(), vue });
});

When("je génère l'iframe de la vue {string}", (vue: Vue) => {
  etat.attributs = attributs(balise(buildIframeHtml({ siteUrl: SITE, territoire: territoire(), vue }), 'iframe'));
});

When(
  'je génère le web component de la vue {string} en version {string} sous le nom {string}',
  (vue: Vue, version: string, appName: string) => {
    const html = buildWebComponentHtml({ siteUrl: SITE, territoire: territoire(), vue, version, appName });
    etat.attributs = attributs(balise(html, 'cartographie-inclusion-numerique'));
    etat.versions = [...html.matchAll(VERSION_PUBLIEE)].map(([, publiee = '']) => publiee);
  }
);

Then('le lien est {string}', (lien: string) => {
  assert.strictEqual(etat.lien, lien);
});

Then("l'iframe porte :", (attendus: DataTable) => {
  assertMatchesDataTable(attendus)(etat.attributs);
});

Then('le web component porte :', (attendus: DataTable) => {
  assert.deepStrictEqual(etat.attributs, attendus.rowsHash());
});

Then('le web component charge la version {string} de la cartographie', (version: string) => {
  assert.deepStrictEqual(etat.versions, [version, version]);
});

When('je choisis les couleurs principales :', (couleurs: DataTable) => {
  etat.couleurs = couleurs.raw().flat().map(contrastColor);
});

Then("le texte s'écrit dans les couleurs :", (couleurs: DataTable) => {
  assert.deepStrictEqual(etat.couleurs, couleurs.raw().flat());
});
