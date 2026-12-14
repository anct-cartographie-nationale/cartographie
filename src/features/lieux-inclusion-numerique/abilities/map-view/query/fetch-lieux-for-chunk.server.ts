import type { FiltersSchema } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';
import { isInMapChunk, MAP_CHUNK_OPTIONS, type Position2D } from '@/libraries/map';

export const fetchLieuxForChunkServerFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  async (position: Position2D, filters: FiltersSchema, maintenant: Date) => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);

    const chunkLieux = allLieux.filter(isInMapChunk(position, MAP_CHUNK_OPTIONS));

    return filterLieux(chunkLieux, filters, undefined, { ohCache, maintenant }).map(({ id, nom, latitude, longitude }) => ({
      id,
      nom,
      latitude,
      longitude
    }));
  };

export const fetchLieuxForChunkServer = fetchLieuxForChunkServerFrom(lieuxCacheSource);
