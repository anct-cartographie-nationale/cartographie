import type { BBox } from 'geojson';
import type { MapChunkOptions } from './map-chunk-options';
import type { Position2D } from './position-2d';

const DEFAULT_MAP_CHUNK_OPTIONS: MapChunkOptions = { verticalStep: 0.1, horizontalStep: 0.1 };

const round = (value: number, precision = 1): number => Math.round(value * 10 ** precision) / 10 ** precision;

const ceil = (value: number, step: number): number => Math.ceil(value / step) * step;

const floor = (value: number, step: number): number => Math.floor(value / step) * step;

const chunkBounds =
  ({ verticalStep, horizontalStep }: MapChunkOptions) =>
  ([lon, lat]: Position2D): BBox => [
    floor(lon, horizontalStep),
    floor(lat, verticalStep),
    ceil(lon, horizontalStep),
    ceil(lat, verticalStep)
  ];

const maxLatFor =
  ({ verticalStep }: MapChunkOptions) =>
  ([_minLon, minLat, _maxLon, maxLat]: BBox): number =>
    round(maxLat === minLat ? maxLat + verticalStep : maxLat);

const minLonFor = ([minLon]: BBox): number => round(minLon);

const minLatFor = ([_minLon, minLat]: BBox): number => round(minLat);

const maxLonFor =
  ({ horizontalStep }: MapChunkOptions) =>
  ([minLon, _minLat, maxLon]: BBox): number =>
    round(minLon === maxLon ? maxLon + horizontalStep : maxLon);

export const mapChunk = (position: Position2D, mapChunkOptions: Partial<MapChunkOptions> = {}): BBox => {
  const options: MapChunkOptions = { ...DEFAULT_MAP_CHUNK_OPTIONS, ...mapChunkOptions };
  const bounds = chunkBounds(options)(position);

  return [minLonFor(bounds), minLatFor(bounds), maxLonFor(options)(bounds), maxLatFor(options)(bounds)];
};

type Located = { latitude?: number | null | undefined; longitude?: number | null | undefined };

export const isInMapChunk = (position: Position2D, mapChunkOptions: Partial<MapChunkOptions> = {}) => {
  const [minLon, minLat, maxLon, maxLat] = mapChunk(position, mapChunkOptions);

  return ({ latitude, longitude }: Located): boolean =>
    latitude != null &&
    longitude != null &&
    latitude > minLat &&
    latitude <= maxLat &&
    longitude > minLon &&
    longitude <= maxLon;
};

export const boundingBoxCenter = ([minLon, minLat, maxLon, maxLat]: BBox): Position2D => [
  round((minLon + maxLon) / 2, 2),
  round((maxLat + minLat) / 2, 2)
];

const nombreDePas = (debut: number, fin: number, pas: number): number => Math.round((fin - debut) / pas);

export const splitBondingBox = (boundingBox: BBox, mapChunkOptions: Partial<MapChunkOptions> = {}): BBox[] => {
  const { verticalStep, horizontalStep }: MapChunkOptions = { ...DEFAULT_MAP_CHUNK_OPTIONS, ...mapChunkOptions };
  const minLon = floor(boundingBox[0], horizontalStep);
  const minLat = floor(boundingBox[1], verticalStep);
  const maxLon = ceil(boundingBox[2], horizontalStep);
  const maxLat = ceil(boundingBox[3], verticalStep);

  return Array.from({ length: nombreDePas(minLat, maxLat, verticalStep) }, (_, rangee) =>
    Array.from({ length: nombreDePas(minLon, maxLon, horizontalStep) }, (__, colonne): BBox => {
      const nord = maxLat - rangee * verticalStep;
      const ouest = minLon + colonne * horizontalStep;

      return [round(ouest, 2), round(nord - verticalStep, 2), round(ouest + horizontalStep, 2), round(nord, 2)];
    })
  ).flat();
};
