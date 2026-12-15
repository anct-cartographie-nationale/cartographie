import assert from 'node:assert';
import { After, type DataTable, Then, When } from '@cucumber/cucumber';
import Supercluster from 'mutable-supercluster';
import { debounceTime, firstValueFrom, type OperatorFunction, take } from 'rxjs';
import type { ClusterFeature, ClusterProperties, PointFeature } from 'supercluster';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { provide } from '@/libraries/injection';
import { setVue } from '@/libraries/map';
import { hoverLieu, leaveLieu } from '@/libraries/map/streams/hovered-lieu.stream';
import { LIEUX_CACHE, LIEUX_FOR_CHUNK } from '../../injection';
import { filtresDuTableau, lieuxReferences, liste, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { fetchLieuxForChunkServerFrom } from './query/fetch-lieux-for-chunk.server';
import type { Lieu } from './query/lieu';
import { lieuxWithHighlight$ } from './query/lieux.stream';
import { searchLieuxByNameFrom } from './query/search-lieux-by-name.server';

type Element = PointFeature<Lieu> | ClusterFeature<ClusterProperties>;

type LieuxEnEvidence = { features: Element[]; highlightedClusterId: number | undefined };

const etat: {
  zone: Record<string, string>[];
  presentation?: string;
  miseEnEvidence?: string | undefined;
  survole?: string;
  proposes: string[];
} = { zone: [], proposes: [] };

const enTexte = (lieu: object): Record<string, string> =>
  Object.fromEntries(Object.entries(lieu).map(([champ, valeur]) => [champ, String(valeur)]));

const nomsTries = (lieux: { properties: Lieu }[]): string =>
  lieux
    .map(({ properties: { nom } }) => nom)
    .sort()
    .join(', ');

const presentation = (supercluster: Supercluster<Lieu, ClusterProperties>, elements: Element[]): string =>
  elements.every((element) => !('cluster_id' in element.properties))
    ? nomsTries(elements as PointFeature<Lieu>[])
    : elements
        .filter((element): element is ClusterFeature<ClusterProperties> => 'cluster_id' in element.properties)
        .map(({ properties }) => `un regroupement de ${supercluster.getLeaves(properties.cluster_id).length} lieux`)
        .join(', ');

const chargerLaZone = async (latitude: number, longitude: number, filtres?: DataTable) => {
  etat.zone = (
    await fetchLieuxForChunkServerFrom(lieuxReferences())([longitude, latitude], filtresDuTableau(filtres), maintenant())
  ).map(enTexte);
};

After(() => {
  if (etat.survole) {
    leaveLieu(etat.survole);
  }
});

When('je charge la zone de carte qui contient la position {float}, {float}', async (latitude: number, longitude: number) => {
  await chargerLaZone(latitude, longitude);
});

When(
  'je charge la zone de carte qui contient la position {float}, {float} avec les filtres :',
  async (latitude: number, longitude: number, filtres: DataTable) => {
    await chargerLaZone(latitude, longitude, filtres);
  }
);

When('je survole le lieu {string} dans la liste', (id: string) => {
  etat.survole = id;
  hoverLieu(id);
});

const regarderLaCarte = async (
  zoom: number,
  [latitudeSud, longitudeOuest, latitudeNord, longitudeEst]: [number, number, number, number],
  affichage: OperatorFunction<LieuxEnEvidence, LieuxEnEvidence>
) => {
  setVue({ zoom, boundingBox: [longitudeOuest, latitudeSud, longitudeEst, latitudeNord] });
  const supercluster = new Supercluster<Lieu, ClusterProperties>({ radius: 50, maxZoom: 16, getId: (lieu: Lieu) => lieu.id });
  const { features, highlightedClusterId } = await firstValueFrom(
    lieuxWithHighlight$(supercluster, new URLSearchParams()).pipe(affichage)
  );
  etat.presentation = presentation(supercluster, features);
  etat.miseEnEvidence =
    highlightedClusterId == null
      ? undefined
      : nomsTries(supercluster.getLeaves(highlightedClusterId, Number.POSITIVE_INFINITY));
};

When(
  'je regarde la carte au zoom {int} entre les positions {float}, {float} et {float}, {float}',
  async (zoom: number, latitudeSud: number, longitudeOuest: number, latitudeNord: number, longitudeEst: number) => {
    const lieux = lieuxReferences();
    provide(LIEUX_CACHE, new Map());
    provide(LIEUX_FOR_CHUNK, (position, filtres) =>
      fetchLieuxForChunkServerFrom(lieux)(position, filtersSchema.parse(Object.fromEntries(filtres)), maintenant())
    );
    await regarderLaCarte(zoom, [latitudeSud, longitudeOuest, latitudeNord, longitudeEst], debounceTime(10));
  }
);

When(
  'je reviens sur la carte au zoom {int} entre les positions {float}, {float} et {float}, {float}',
  async (zoom: number, latitudeSud: number, longitudeOuest: number, latitudeNord: number, longitudeEst: number) => {
    await regarderLaCarte(zoom, [latitudeSud, longitudeOuest, latitudeNord, longitudeEst], take(1));
  }
);

When('je recherche les lieux dont le nom contient {string}', async (recherche: string) => {
  etat.proposes = (await searchLieuxByNameFrom(lieuxReferences())(recherche)).map(({ nom }) => nom);
});

Then('la zone reçoit les lieux :', (lieux: DataTable) => {
  assert.deepStrictEqual(etat.zone, lieux.hashes());
});

Then('la carte présente {string}', (attendu: string) => {
  assert.strictEqual(etat.presentation, attendu);
});

Then('le regroupement mis en évidence contient {string}', (noms: string) => {
  assert.strictEqual(etat.miseEnEvidence, noms);
});

Then('la recherche propose {string}', (noms: string) => {
  assert.deepStrictEqual(etat.proposes, liste(noms));
});
