import {
  catchError,
  connect,
  defer,
  distinctUntilChanged,
  EMPTY,
  filter,
  from,
  ignoreElements,
  map,
  merge,
  mergeMap,
  type Observable,
  of,
  scan,
  switchMap,
  takeLast,
  tap,
  timer
} from 'rxjs';
import {
  boundingBoxCenter,
  hoveredLieu$,
  MAP_CHUNK_OPTIONS,
  niveauDeDetail,
  type Position2D,
  splitBondingBox,
  type Vue,
  vue$
} from '@/libraries/map';
import { clusterContainingLieu } from '../../domain/cluster-containing-lieu';
import { estPassagere, type ZoneIndisponible, zoneEnPanne } from '../../domain/errors';
import { type Lieu, type LieuxAffiches, toPointFeature } from '../../domain/lieu';
import type { LieuxForChunk, Regroupeur, SignalerZonesIndisponibles } from '../../domain/ports';
import { cacheKeyAt, lieuxCache, storeInCache, touchCache } from './lieux.cache';

const MORCEAUX_CHARGES_EN_PARALLELE = 6;

const PREMIER_DELAI_EN_MS = 1000;

const SECOND_DELAI_EN_MS = 3000;

const DELAIS_AVANT_DE_REDEMANDER_EN_MS: readonly number[] = [PREMIER_DELAI_EN_MS, SECOND_DELAI_EN_MS];

type SourcesDesLieux = {
  cache: Map<string, Lieu[]>;
  vue$: Observable<Vue>;
  hoveredLieu$: Observable<string | undefined>;
  delaisAvantDeRedemander: readonly number[];
};

type ReponseDUneZone = Lieu[] | ZoneIndisponible;

type LieuxDUneZone = (position: Position2D) => Observable<ReponseDUneZone>;

type ZonesRecues = { lieux: Lieu[]; indisponibles: readonly ZoneIndisponible[] };

type PositionsWithCache = { lieux: Lieu[]; positions: Position2D[] };

const EMPTY_POSITIONS_WITH_CACHE: PositionsWithCache = { lieux: [], positions: [] };

const REQUETE_ANNULEE = 'AbortError';

const nomDeLErreur = (erreur: unknown): string =>
  typeof erreur === 'object' && erreur !== null && 'name' in erreur ? String(erreur.name) : '';

const enZoneIndisponible = (erreur: unknown): Observable<ZoneIndisponible> =>
  nomDeLErreur(erreur) === REQUETE_ANNULEE ? EMPTY : of(zoneEnPanne(nomDeLErreur(erreur)));

const redemander = (
  demande: () => Promise<ReponseDUneZone>,
  [delai, ...delaisSuivants]: readonly number[]
): Observable<ReponseDUneZone> =>
  defer(demande).pipe(
    catchError(enZoneIndisponible),
    switchMap((reponse) =>
      Array.isArray(reponse) || delai === undefined || !estPassagere(reponse)
        ? of(reponse)
        : timer(delai).pipe(switchMap(() => redemander(demande, delaisSuivants)))
    )
  );

const lieuxOfChunk =
  (
    { cache, delaisAvantDeRedemander }: SourcesDesLieux,
    lieuxForChunk: LieuxForChunk,
    searchParams: URLSearchParams
  ): LieuxDUneZone =>
  (position) =>
    redemander(() => lieuxForChunk(position, searchParams), delaisAvantDeRedemander).pipe(
      tap((reponse) => {
        if (Array.isArray(reponse)) {
          storeInCache(cache, cacheKeyAt(position, searchParams), reponse);
        }
      })
    );

const avecLaReponse = ({ lieux, indisponibles }: ZonesRecues, reponse: ReponseDUneZone): ZonesRecues =>
  Array.isArray(reponse)
    ? { lieux: [...lieux, ...reponse], indisponibles }
    : { lieux, indisponibles: [...indisponibles, reponse] };

const signalerALaFin =
  (signaler: SignalerZonesIndisponibles) =>
  (zones$: Observable<ZonesRecues>): Observable<never> =>
    zones$.pipe(
      takeLast(1),
      filter(({ indisponibles }) => indisponibles.length > 0),
      tap(({ indisponibles }) => signaler(indisponibles)),
      ignoreElements()
    );

const resolvePositions = (
  { lieux, positions }: PositionsWithCache,
  lieuxDUneZone: LieuxDUneZone,
  signaler: SignalerZonesIndisponibles
): Observable<Lieu[]> =>
  positions.length === 0
    ? of(lieux)
    : merge(
        of(lieux),
        from(positions).pipe(
          mergeMap(lieuxDUneZone, MORCEAUX_CHARGES_EN_PARALLELE),
          scan(avecLaReponse, { lieux, indisponibles: [] }),
          connect((zones$) => merge(zones$.pipe(map((zones) => zones.lieux)), signalerALaFin(signaler)(zones$)))
        )
      ).pipe(distinctUntilChanged());

const toPositionsWithCache =
  (cache: Map<string, Lieu[]>, searchParams: URLSearchParams) =>
  ({ lieux, positions }: PositionsWithCache, position: Position2D): PositionsWithCache => {
    const cached = touchCache(cache, cacheKeyAt(position, searchParams));

    return cached === undefined
      ? { lieux: lieux, positions: [...positions, position] }
      : { lieux: [...lieux, ...cached], positions };
  };

const isSameVue = (previous: Vue, next: Vue): boolean =>
  previous.zoom === next.zoom && previous.boundingBox.every((limite, index) => limite === next.boundingBox[index]);

const lieux$ =
  (sources: SourcesDesLieux, lieuxForChunk: LieuxForChunk, signaler: SignalerZonesIndisponibles) =>
  (supercluster: Regroupeur, searchParams: URLSearchParams): Observable<Pick<LieuxAffiches, 'features'>> =>
    sources.vue$.pipe(
      distinctUntilChanged(isSameVue),
      filter(({ zoom }) => niveauDeDetail(zoom) === 'lieux'),
      switchMap(({ zoom, boundingBox }) => {
        const centers: Position2D[] = splitBondingBox(boundingBox, MAP_CHUNK_OPTIONS).map(boundingBoxCenter);

        return centers.length === 0
          ? of({ features: [] })
          : resolvePositions(
              centers.reduce<PositionsWithCache>(toPositionsWithCache(sources.cache, searchParams), EMPTY_POSITIONS_WITH_CACHE),
              lieuxOfChunk(sources, lieuxForChunk, searchParams),
              signaler
            ).pipe(
              map((lieux: Lieu[]) => ({
                features: supercluster.load(lieux.map(toPointFeature)).getClusters(boundingBox, zoom)
              }))
            );
      })
    );

export const lieuxWithHighlightFrom =
  (sources: SourcesDesLieux) =>
  (lieuxForChunk: LieuxForChunk, signaler: SignalerZonesIndisponibles) =>
  (supercluster: Regroupeur, searchParams: URLSearchParams): Observable<LieuxAffiches> =>
    lieux$(
      sources,
      lieuxForChunk,
      signaler
    )(supercluster, searchParams).pipe(
      switchMap(({ features }) =>
        sources.hoveredLieu$.pipe(
          map((lieuId) => ({
            features,
            highlightedClusterId: lieuId ? clusterContainingLieu(supercluster, features, lieuId) : undefined
          }))
        )
      )
    );

export const lieuxWithHighlight = lieuxWithHighlightFrom({
  cache: lieuxCache,
  vue$,
  hoveredLieu$,
  delaisAvantDeRedemander: DELAIS_AVANT_DE_REDEMANDER_EN_MS
});
