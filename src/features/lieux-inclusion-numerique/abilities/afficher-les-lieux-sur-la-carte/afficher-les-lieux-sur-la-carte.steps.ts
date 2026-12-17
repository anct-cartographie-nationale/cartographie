import assert from 'node:assert';
import { Before, type DataTable, Given, Then, When } from '@cucumber/cucumber';
import { debounceTime, firstValueFrom, type OperatorFunction, of, take } from 'rxjs';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { filtresDuTableau, lieuxReferences, maintenant } from '../../lieux-inclusion-numerique.cucumber';
import { zoneIndisponible } from './domain/errors';
import { type ElementDeLaCarte, isCluster, isLieu, type Lieu, type LieuxAffiches, type PointDuLieu } from './domain/lieu';
import type { Regroupeur } from './domain/ports';
import { fetchLieuxForChunkServerFrom } from './implementations/lieux-cache/fetch-lieux-for-chunk.query';
import { lieuxWithHighlightFrom } from './implementations/rxjs/lieux.stream';
import { creerSupercluster } from './implementations/supercluster/supercluster.adapter';

const etat: {
  zone: Record<string, string>[];
  presentation?: string;
  miseEnEvidence?: string | undefined;
  survole: string | undefined;
  cache: Map<string, Lieu[]>;
  demandes: number;
  refus: number;
} = { zone: [], survole: undefined, cache: new Map(), demandes: 0, refus: 0 };

const TROP_DE_REQUETES = 429;

const enTexte = (lieu: object): Record<string, string> =>
  Object.fromEntries(Object.entries(lieu).map(([champ, valeur]) => [champ, String(valeur)]));

const nomsTries = (lieux: PointDuLieu[]): string =>
  lieux
    .map(({ properties: { nom } }) => nom)
    .sort()
    .join(', ');

const presentation = (supercluster: Regroupeur, elements: ElementDeLaCarte[]): string =>
  elements.every(isLieu)
    ? nomsTries(elements)
    : elements
        .filter(isCluster)
        .map(({ properties }) => `un regroupement de ${supercluster.getLeaves(properties.cluster_id).length} lieux`)
        .join(', ');

type LieuDeLaZone = Awaited<ReturnType<ReturnType<typeof fetchLieuxForChunkServerFrom>>>[number];

const estPlace = (lieu: LieuDeLaZone): lieu is Lieu => lieu.latitude !== undefined && lieu.longitude !== undefined;

const chargerLaZone = async (latitude: number, longitude: number, filtres?: DataTable) => {
  etat.zone = (
    await fetchLieuxForChunkServerFrom(lieuxReferences())([longitude, latitude], filtresDuTableau(filtres), maintenant())
  ).map(enTexte);
};

Before(() => {
  etat.survole = undefined;
  etat.demandes = 0;
  etat.refus = 0;
});

Given('un serveur surchargé qui refuse la première demande', () => {
  etat.refus = 1;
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
});

const regarderLaCarte = async (
  zoom: number,
  [latitudeSud, longitudeOuest, latitudeNord, longitudeEst]: [number, number, number, number],
  affichage: OperatorFunction<LieuxAffiches, LieuxAffiches>
) => {
  const lieuxDeLaZone = fetchLieuxForChunkServerFrom(lieuxReferences());
  const supercluster = creerSupercluster();
  const { features, highlightedClusterId } = await firstValueFrom(
    lieuxWithHighlightFrom({
      cache: etat.cache,
      vue$: of({ zoom, boundingBox: [longitudeOuest, latitudeSud, longitudeEst, latitudeNord] }),
      hoveredLieu$: of(etat.survole),
      delaisAvantDeRedemander: [0]
    })(
      async (position, filtres) => {
        etat.demandes += 1;
        return etat.demandes <= etat.refus
          ? zoneIndisponible(TROP_DE_REQUETES)
          : (await lieuxDeLaZone(position, filtersSchema.parse(Object.fromEntries(filtres)), maintenant())).filter(estPlace);
      },
      () => undefined
    )(supercluster, new URLSearchParams()).pipe(affichage)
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
    etat.cache = new Map();
    await regarderLaCarte(zoom, [latitudeSud, longitudeOuest, latitudeNord, longitudeEst], debounceTime(10));
  }
);

When(
  'je reviens sur la carte au zoom {int} entre les positions {float}, {float} et {float}, {float}',
  async (zoom: number, latitudeSud: number, longitudeOuest: number, latitudeNord: number, longitudeEst: number) => {
    await regarderLaCarte(zoom, [latitudeSud, longitudeOuest, latitudeNord, longitudeEst], take(1));
  }
);

Then('la zone reçoit les lieux :', (lieux: DataTable) => {
  assert.deepStrictEqual(etat.zone, lieux.hashes());
});

Then('la carte présente {string}', (attendu: string) => {
  assert.strictEqual(etat.presentation, attendu);
});

Then('le regroupement mis en évidence contient {string}', (noms: string) => {
  assert.strictEqual(etat.miseEnEvidence, noms);
});
