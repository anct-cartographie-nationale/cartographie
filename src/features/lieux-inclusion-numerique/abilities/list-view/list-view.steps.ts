import assert from 'node:assert';
import { assertMatchesDataTable } from '@arckit/cucumber';
import type { Paginated } from '@arckit/resultset';
import { type DataTable, Then, When } from '@cucumber/cucumber';
import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { autourSchema } from '@/libraries/inclusion-numerique-api/filters/autour';
import { filtresDuTableau, lieuxReferences, liste, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { autourBreadcrumbs, autourStatus, autourTitle } from './presenter/autour.presenter';
import { distanceLabel } from './presenter/distance.presenter';
import { fetchLieuByIdFrom } from './query/fetch-lieu-by-id';
import { fetchLieuxAutourFrom, fetchLieuxFrom } from './query/fetch-lieux';

type Lieu = LieuxRouteResponse[number];

const etat: {
  liste?: Paginated<Lieu>;
  annonce?: string;
  filAriane: { libellé: string; lien: string }[];
  trouve?: Lieu | undefined;
  libelles: string[];
} = { filAriane: [], libelles: [] };

const LIEU_DE_RECHERCHE = autourSchema.pick({ adresse: true, geolocalise: true });

const listeConsultee = (): Paginated<Lieu> => {
  assert.ok(etat.liste, 'Aucune liste consultée');
  return etat.liste;
};

const lieuListe = (nom: string): Lieu | undefined => listeConsultee().items.find((lieu) => lieu.nom === nom);

const PREMIERE_PAGE = { page: 1, limit: 10 };

const listerAutour = async (latitude: number, longitude: number) => {
  etat.liste = await fetchLieuxAutourFrom(lieuxReferences())({ latitude, longitude })(
    filtresDuTableau(),
    PREMIERE_PAGE,
    maintenant()
  );
};

const premierLieu = () => listeConsultee().items[0];

When('je liste les lieux, page {int} par pages de {int}', async (page: number, limit: number) => {
  etat.liste = await fetchLieuxFrom(lieuxReferences())()(filtresDuTableau(), { page, limit }, maintenant());
});

When('je liste les lieux autour de la position {float}, {float}', async (latitude: number, longitude: number) => {
  await listerAutour(latitude, longitude);
});

When('je liste les lieux autour du centre de la carte en {float}, {float}', async (latitude: number, longitude: number) => {
  await listerAutour(latitude, longitude);
  etat.annonce = autourStatus({}, premierLieu());
});

When(
  "je liste les lieux autour de l'adresse {string} en {float}, {float}",
  async (adresse: string, latitude: number, longitude: number) => {
    await listerAutour(latitude, longitude);
    etat.annonce = autourStatus({ adresse }, premierLieu());
  }
);

When('je consulte les lieux proches de la commune {string} avec les filtres {string}', (commune: string, filtres: string) => {
  etat.filAriane = autourBreadcrumbs(
    autourSchema.parse({ lat: '45.7578', lng: '4.832', commune }),
    new URLSearchParams(filtres)
  ).map(({ label, href }) => ({ libellé: label, lien: href ?? '' }));
});

When('je cherche le lieu {string}', async (id: string) => {
  etat.trouve = await fetchLieuByIdFrom(lieuxReferences())(encodeURIComponent(id));
});

Then('les lieux listés sont {string}', (noms: string) => {
  assert.deepStrictEqual(
    listeConsultee().items.map(({ nom }) => nom),
    liste(noms)
  );
});

Then('la liste compte {int} lieux au total', (total: number) => {
  assert.strictEqual(listeConsultee().totalItems, total);
});

Then('le lieu listé {string} porte :', (nom: string, informations: DataTable) => {
  assertMatchesDataTable(informations)(lieuListe(nom));
});

Then('le lieu listé {string} ne porte pas de services', (nom: string) => {
  assert.strictEqual(lieuListe(nom)?.services, undefined);
});

When('je titre des listes de lieux proches :', (listes: DataTable) => {
  etat.libelles = listes
    .hashes()
    .map(({ lieux, adresse, géolocalisé }) =>
      autourTitle(Number(lieux), LIEU_DE_RECHERCHE.parse({ adresse, geolocalise: géolocalisé }))
    );
});

Then('les titres sont :', (titres: DataTable) => {
  assert.deepStrictEqual(etat.libelles, titres.raw().flat());
});

Then('la liste annonce {string}', (annonce: string) => {
  assert.strictEqual(etat.annonce, annonce);
});

Then("la liste n'annonce rien", () => {
  assert.strictEqual(etat.annonce, '');
});

When("j'affiche les distances en kilomètres :", (distances: DataTable) => {
  etat.libelles = distances.raw().flat().map(distanceLabel);
});

Then("les distances s'écrivent :", (libelles: DataTable) => {
  assert.deepStrictEqual(etat.libelles, libelles.raw().flat());
});

Then("le fil d'Ariane est :", (filAriane: DataTable) => {
  assert.deepStrictEqual(etat.filAriane, filAriane.hashes());
});

Then('le lieu trouvé est {string}', (nom: string) => {
  assert.strictEqual(etat.trouve?.nom, nom);
});

Then("aucun lieu n'est trouvé", () => {
  assert.strictEqual(etat.trouve, undefined);
});
