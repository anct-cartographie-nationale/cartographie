import type Supercluster from 'mutable-supercluster';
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
import type { ClusterFeature, ClusterProperties, PointFeature } from 'supercluster';
import { inject } from '@/libraries/injection';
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
import { LIEUX_CACHE, LIEUX_FOR_CHUNK } from '../../../injection';
import { clusterContainingLieu } from './cluster-containing-lieu';
import type { Lieu } from './lieu';
import { cacheKeyAt, storeInCache, touchCache } from './lieux.cache';

const MORCEAUX_CHARGES_EN_PARALLELE = 6;

type PositionsWithCache = { lieux: Lieu[]; positions: Position2D[] };

const EMPTY_POSITIONS_WITH_CACHE: PositionsWithCache = { lieux: [], positions: [] };

const lieuxOfChunk = (position: Position2D, searchParams: URLSearchParams): Observable<Lieu[]> =>
  from(inject(LIEUX_FOR_CHUNK)(position, searchParams)).pipe(
    tap((lieux: Lieu[]) => storeInCache(inject(LIEUX_CACHE), cacheKeyAt(position, searchParams), lieux)),
    catchError(() => EMPTY)
  );

const resolvePositions = ({ lieux, positions }: PositionsWithCache, searchParams: URLSearchParams): Observable<Lieu[]> =>
  positions.length === 0
    ? of(lieux)
    : merge(
        of(lieux),
        from(positions).pipe(
          mergeMap(
            (position: Position2D): Observable<Lieu[]> => lieuxOfChunk(position, searchParams),
            MORCEAUX_CHARGES_EN_PARALLELE
          ),
          scan((accumulated: Lieu[], newLieux: Lieu[]): Lieu[] => [...accumulated, ...newLieux], lieux)
        )
      );

const toPositionsWithCache =
  (searchParams: URLSearchParams) =>
  ({ lieux, positions }: PositionsWithCache, position: Position2D): PositionsWithCache => {
    const cached = touchCache(inject(LIEUX_CACHE), cacheKeyAt(position, searchParams));

    return cached === undefined
      ? { lieux: lieux, positions: [...positions, position] }
      : { lieux: [...lieux, ...cached], positions };
  };

const toPointFeature = <T extends { latitude: number; longitude: number }>(properties: T): PointFeature<T> => ({
  type: 'Feature',
  properties: properties,
  geometry: {
    type: 'Point',
    coordinates: [properties.longitude, properties.latitude]
  }
});

const isSameVue = (previous: Vue, next: Vue): boolean =>
  previous.zoom === next.zoom && previous.boundingBox.every((limite, index) => limite === next.boundingBox[index]);

const lieux$ = (
  supercluster: Supercluster<Lieu, ClusterProperties>,
  searchParams: URLSearchParams
): Observable<{
  features: (PointFeature<Lieu> | ClusterFeature<ClusterProperties>)[];
}> =>
  vue$.pipe(
    distinctUntilChanged(isSameVue),
    filter(({ zoom }) => niveauDeDetail(zoom) === 'lieux'),
    switchMap(({ zoom, boundingBox }) => {
      const centers: Position2D[] = splitBondingBox(boundingBox, MAP_CHUNK_OPTIONS).map(boundingBoxCenter);

      return centers.length === 0
        ? of({ features: [] })
        : resolvePositions(
            centers.reduce<PositionsWithCache>(toPositionsWithCache(searchParams), EMPTY_POSITIONS_WITH_CACHE),
            searchParams
          ).pipe(
            map((lieux: Lieu[]) => ({
              features: supercluster.load(lieux.map(toPointFeature)).getClusters(boundingBox, zoom)
            }))
          );
    })
  );

export const lieuxWithHighlight$ = (
  supercluster: Supercluster<Lieu, ClusterProperties>,
  searchParams: URLSearchParams
): Observable<{
  features: (PointFeature<Lieu> | ClusterFeature<ClusterProperties>)[];
  highlightedClusterId: number | undefined;
}> =>
  lieux$(supercluster, searchParams).pipe(
    switchMap(({ features }) =>
      hoveredLieu$.pipe(
        map((lieuId) => ({
          features,
          highlightedClusterId: lieuId ? clusterContainingLieu(supercluster, features, lieuId) : undefined
        }))
      )
    )
  );
