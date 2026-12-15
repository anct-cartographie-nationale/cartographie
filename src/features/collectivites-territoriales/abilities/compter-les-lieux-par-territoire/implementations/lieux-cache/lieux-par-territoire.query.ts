import type { FiltersSchema } from '@/libraries/inclusion-numerique-api';
import { filterLieux, type LieuxSource, lieuxSource } from '@/libraries/lieux-cache';
import {
  type DepartementWithCount,
  type RegionWithCount,
  type TotauxParTerritoire,
  totauxParTerritoire
} from '../../domain/totaux-par-territoire';

export const lieuxParTerritoireAvec =
  ({ getAllLieux, getOpeningHoursCache }: LieuxSource) =>
  async (filters: FiltersSchema, maintenant: Date): Promise<TotauxParTerritoire> => {
    const [allLieux, ohCache] = await Promise.all([getAllLieux(), getOpeningHoursCache()]);
    const filtered = filterLieux(allLieux, filters, undefined, { ohCache, maintenant });
    const codeInsees = filtered.map((lieu) => lieu.adresse.code_insee).filter(Boolean);

    return totauxParTerritoire(codeInsees, filters);
  };

export const lieuxParTerritoire = lieuxParTerritoireAvec(lieuxSource);

export const lieuxParDepartement = async (filters: FiltersSchema, maintenant: Date): Promise<DepartementWithCount[]> =>
  (await lieuxParTerritoire(filters, maintenant)).departements;

export const lieuxParRegion = async (filters: FiltersSchema, maintenant: Date): Promise<RegionWithCount[]> =>
  (await lieuxParTerritoire(filters, maintenant)).regions;
