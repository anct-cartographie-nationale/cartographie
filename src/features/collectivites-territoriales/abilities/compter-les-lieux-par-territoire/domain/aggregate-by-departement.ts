import { getDepartementCodeFromInsee } from '@/libraries/collectivites';

export const aggregateByDepartement = (codeInsees: string[]): ReadonlyMap<string, number> =>
  new Map(
    Array.from(Map.groupBy(codeInsees, getDepartementCodeFromInsee), ([departement, codes]) => [departement, codes.length])
  );
