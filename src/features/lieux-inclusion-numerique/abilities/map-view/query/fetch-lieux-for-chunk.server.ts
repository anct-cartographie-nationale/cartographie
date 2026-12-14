import type { BBox } from 'geojson';
import type { FiltersSchema } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';
import { MAP_CHUNK_OPTIONS, mapChunk, type Position2D } from '@/libraries/map';

export const fetchLieuxForChunkServerFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  async (position: Position2D, filters: FiltersSchema, maintenant: Date) => {
    const [minLon, minLat, maxLon, maxLat]: BBox = mapChunk(position, MAP_CHUNK_OPTIONS);
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);

    const chunkLieux = allLieux.filter(
      (lieu) =>
        lieu.latitude != null &&
        lieu.longitude != null &&
        lieu.latitude > minLat &&
        lieu.latitude <= maxLat &&
        lieu.longitude > minLon &&
        lieu.longitude <= maxLon
    );

    return filterLieux(chunkLieux, filters, undefined, { ohCache, maintenant }).map(({ id, nom, latitude, longitude }) => ({
      id,
      nom,
      latitude,
      longitude
    }));
  };

export const fetchLieuxForChunkServer = fetchLieuxForChunkServerFrom(lieuxCacheSource);
