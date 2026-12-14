import type { Collectivite, FiltersSchema } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxCacheSource } from '@/libraries/lieux-cache';

export const countLieuxFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  (collectivite?: Collectivite) =>
  async (filters: FiltersSchema, maintenant: Date): Promise<number> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    return filterLieux(allLieux, filters, collectivite, { ohCache, maintenant }).length;
  };

export const countLieux = countLieuxFrom(lieuxCacheSource);
