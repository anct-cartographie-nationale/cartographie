import {
  type Departement,
  departementMatchingCode,
  filterDepartementsByTerritoire,
  filterRegionsByTerritoire,
  type Region
} from '@/libraries/collectivites';
import { aggregateByDepartement } from './aggregate-by-departement';

type TerritoireAffiche = Parameters<typeof filterRegionsByTerritoire>[0];

export type RegionWithCount = Region & { nombreLieux: number };

export type DepartementWithCount = Departement & { nombreLieux: number };

export type TotauxParTerritoire = { regions: RegionWithCount[]; departements: DepartementWithCount[] };

const toRegionTotalCount = (departementsAvecTotaux: DepartementWithCount[]) => (total: number, code: string) =>
  total + (departementsAvecTotaux.find(departementMatchingCode(code))?.nombreLieux ?? 0);

export const totauxParTerritoire = (codeInsees: string[], territoire: TerritoireAffiche): TotauxParTerritoire => {
  const countsByDept = aggregateByDepartement(codeInsees);

  const departements = filterDepartementsByTerritoire(territoire).map((dept) => ({
    ...dept,
    nombreLieux: countsByDept.get(dept.code) ?? 0
  }));

  const regions = filterRegionsByTerritoire(territoire).map((region) => ({
    ...region,
    nombreLieux: region.departements.reduce(toRegionTotalCount(departements), 0)
  }));

  return { regions, departements };
};
