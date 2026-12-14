export { collectivitesFromInsee } from './collectivites-from-insee';
export { type Departement, departementMatchingCode, departementMatchingSlug } from './departement';
export { filterDepartementsByTerritoire, filterRegionsByTerritoire } from './filter-by-territoire';
export { getDepartementCodeFromInsee } from './get-departement-code';
export { matchingDepartementsFrom, type Region, regionMatchingDepartement, regionMatchingSlug } from './region';

import departements from './departements.json';
import france from './france.json';
import regions from './regions.json';

export { departements, france, regions };
