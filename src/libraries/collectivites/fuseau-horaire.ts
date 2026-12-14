import departements from './departements.json';
import { getDepartementCodeFromInsee } from './get-departement-code';

const FUSEAU_HORAIRE_DE_LA_METROPOLE = 'Europe/Paris';

const FUSEAU_HORAIRE_PAR_DEPARTEMENT: ReadonlyMap<string, string> = new Map(
  departements.map(({ code, fuseauHoraire }) => [code, fuseauHoraire])
);

export const fuseauHoraireDuDepartement = (code: string): string =>
  FUSEAU_HORAIRE_PAR_DEPARTEMENT.get(code) ?? FUSEAU_HORAIRE_DE_LA_METROPOLE;

export const fuseauHoraireDuCodeInsee = (codeInsee?: string): string =>
  codeInsee ? fuseauHoraireDuDepartement(getDepartementCodeFromInsee(codeInsee)) : FUSEAU_HORAIRE_DE_LA_METROPOLE;
