import type Supercluster from 'mutable-supercluster';
import {
  catchError,
  combineLatest,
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
  boundingBox$,
  boundingBoxCenter,
  hoveredLieu$,
  MAP_CHUNK_OPTIONS,
  type Position2D,
  splitBondingBox,
  zoom$
} from '@/libraries/map';
import { LIEUX_CACHE, LIEUX_FOR_CHUNK } from '../../../injection';
import { clusterContainingLieu } from './cluster-containing-lieu';
import type { Lieu } from './lieu';
import { cacheKeyAt, storeInCache, touchCache } from './lieux.cache';
import { searchParams$ } from './search-params.stream';

const MORCEAUX_CHARGES_EN_PARALLELE = 6;

const ZOOM_MINIMAL_DES_LIEUX = 9;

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

const lieux$ = (
  supercluster: Supercluster<Lieu, ClusterProperties>
): Observable<{
  features: (PointFeature<Lieu> | ClusterFeature<ClusterProperties>)[];
}> =>
  combineLatest([zoom$, boundingBox$, searchParams$]).pipe(
    distinctUntilChanged(
      ([prevZoom, prevBbox, prevParams], [nextZoom, nextBbox, nextParams]) =>
        prevZoom === nextZoom &&
        prevBbox[0] === nextBbox[0] &&
        prevBbox[1] === nextBbox[1] &&
        prevBbox[2] === nextBbox[2] &&
        prevBbox[3] === nextBbox[3] &&
        prevParams.toString() === nextParams.toString()
    ),
    filter(([zoom]) => zoom > ZOOM_MINIMAL_DES_LIEUX),
    switchMap(([zoom, boundingBox, searchParams]) => {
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
  supercluster: Supercluster<Lieu, ClusterProperties>
): Observable<{
  features: (PointFeature<Lieu> | ClusterFeature<ClusterProperties>)[];
  highlightedClusterId: number | undefined;
}> =>
  lieux$(supercluster).pipe(
    switchMap(({ features }) =>
      hoveredLieu$.pipe(
        map((lieuId) => ({
          features,
          highlightedClusterId: lieuId ? clusterContainingLieu(supercluster, features, lieuId) : undefined
        }))
      )
    )
  );
