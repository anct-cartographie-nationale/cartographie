import { type Departement, regionMatchingDepartement, regionMatchingSlug, regions } from '@/libraries/collectivites';

export const departementHorsDeLaRegion = (departement: Departement, regionSlug: string | undefined): boolean => {
  const region = regions.find(regionMatchingSlug(regionSlug));

  return region !== undefined && !regionMatchingDepartement(departement)(region);
};
