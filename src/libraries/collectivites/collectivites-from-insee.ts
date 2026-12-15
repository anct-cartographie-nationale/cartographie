import { type Departement, departementMatchingCode } from './departement';
import { getDepartementCodeFromInsee } from './get-departement-code';
import { departements, regions } from './referentiel';
import { type Region, regionMatchingDepartement } from './region';

export const collectivitesFromInsee = (codeInsee: string): { region: Region; departement: Departement } | undefined => {
  const departement = departements.find(departementMatchingCode(getDepartementCodeFromInsee(codeInsee)));
  const region = departement && regions.find(regionMatchingDepartement(departement));

  return departement && region ? { region, departement } : undefined;
};
