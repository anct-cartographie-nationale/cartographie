import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  filter,
  from,
  map,
  merge,
  mergeMap,
  type Observable,
  of,
  scan,
  switchMap,
  tap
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
import { type Lieu, type LieuxAffiches, toPointFeature } from '../../domain/lieu';
import type { LieuxForChunk, Regroupeur } from '../../domain/ports';
import { cacheKeyAt, lieuxCache, storeInCache, touchCache } from './lieux.cache';

const MORCEAUX_CHARGES_EN_PARALLELE = 6;

type SourcesDesLieux = {
  cache: Map<string, Lieu[]>;
  vue$: Observable<Vue>;
  hoveredLieu$: Observable<string | undefined>;
};

type LieuxDUneZone = (position: Position2D) => Observable<Lieu[]>;

type PositionsWithCache = { lieux: Lieu[]; positions: Position2D[] };

const EMPTY_POSITIONS_WITH_CACHE: PositionsWithCache = { lieux: [], positions: [] };

const lieuxOfChunk =
  (cache: Map<string, Lieu[]>, lieuxForChunk: LieuxForChunk, searchParams: URLSearchParams): LieuxDUneZone =>
  (position) =>
    from(lieuxForChunk(position, searchParams)).pipe(
      tap((lieux: Lieu[]) => storeInCache(cache, cacheKeyAt(position, searchParams), lieux)),
      catchError(() => EMPTY)
    );

const resolvePositions = ({ lieux, positions }: PositionsWithCache, lieuxDUneZone: LieuxDUneZone): Observable<Lieu[]> =>
  positions.length === 0
    ? of(lieux)
    : merge(
        of(lieux),
        from(positions).pipe(
          mergeMap(lieuxDUneZone, MORCEAUX_CHARGES_EN_PARALLELE),
          scan((accumulated: Lieu[], newLieux: Lieu[]): Lieu[] => [...accumulated, ...newLieux], lieux)
        )
      );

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
  ({ cache, vue$: vues$ }: SourcesDesLieux, lieuxForChunk: LieuxForChunk) =>
  (supercluster: Regroupeur, searchParams: URLSearchParams): Observable<Pick<LieuxAffiches, 'features'>> =>
    vues$.pipe(
      distinctUntilChanged(isSameVue),
      filter(({ zoom }) => niveauDeDetail(zoom) === 'lieux'),
      switchMap(({ zoom, boundingBox }) => {
        const centers: Position2D[] = splitBondingBox(boundingBox, MAP_CHUNK_OPTIONS).map(boundingBoxCenter);

        return centers.length === 0
          ? of({ features: [] })
          : resolvePositions(
              centers.reduce<PositionsWithCache>(toPositionsWithCache(cache, searchParams), EMPTY_POSITIONS_WITH_CACHE),
              lieuxOfChunk(cache, lieuxForChunk, searchParams)
            ).pipe(
              map((lieux: Lieu[]) => ({
                features: supercluster.load(lieux.map(toPointFeature)).getClusters(boundingBox, zoom)
              }))
            );
      })
    );

export const lieuxWithHighlightFrom =
  (sources: SourcesDesLieux) =>
  (lieuxForChunk: LieuxForChunk) =>
  (supercluster: Regroupeur, searchParams: URLSearchParams): Observable<LieuxAffiches> =>
    lieux$(sources, lieuxForChunk)(supercluster, searchParams).pipe(
      switchMap(({ features }) =>
        sources.hoveredLieu$.pipe(
          map((lieuId) => ({
            features,
            highlightedClusterId: lieuId ? clusterContainingLieu(supercluster, features, lieuId) : undefined
          }))
        )
      )
    );

export const lieuxWithHighlight = lieuxWithHighlightFrom({ cache: lieuxCache, vue$, hoveredLieu$ });
