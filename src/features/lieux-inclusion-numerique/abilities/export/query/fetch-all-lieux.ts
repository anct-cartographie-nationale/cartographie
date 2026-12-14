import type { Collectivite, FiltersSchema, LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';

export const fetchAllLieuxFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  (collectivite?: Collectivite) =>
  async (filters: FiltersSchema, maintenant: Date): Promise<LieuxRouteResponse> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    return filterLieux(allLieux, filters, collectivite, { ohCache, maintenant });
  };

export const fetchAllLieux = fetchAllLieuxFrom(lieuxCacheSource);
