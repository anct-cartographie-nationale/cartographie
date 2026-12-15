import type { FiltersSchema } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxSource } from '@/libraries/lieux-cache';
import {
  type DepartementWithCount,
  type RegionWithCount,
  type TotauxParTerritoire,
  totauxParTerritoire
} from '../../domain/totaux-par-territoire';

export const fetchAllStatsFrom =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  async (filters: FiltersSchema, maintenant: Date): Promise<TotauxParTerritoire> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    const filtered = filterLieux(allLieux, filters, undefined, { ohCache, maintenant });
    const codeInsees = filtered.map((lieu) => lieu.adresse.code_insee).filter(Boolean);

    return totauxParTerritoire(codeInsees, filters);
  };

export const fetchAllStats = fetchAllStatsFrom(lieuxSource);

export const fetchDepartementsStats = async (filters: FiltersSchema, maintenant: Date): Promise<DepartementWithCount[]> =>
  (await fetchAllStats(filters, maintenant)).departements;

export const fetchRegionsStats = async (filters: FiltersSchema, maintenant: Date): Promise<RegionWithCount[]> =>
  (await fetchAllStats(filters, maintenant)).regions;
