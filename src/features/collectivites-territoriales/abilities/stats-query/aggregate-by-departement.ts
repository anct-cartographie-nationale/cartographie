const PREFIXE_INSEE_OUTRE_MER = '97';

const CHIFFRES_DU_DEPARTEMENT_D_OUTRE_MER = 3;

const CHIFFRES_DU_DEPARTEMENT_DE_METROPOLE = 2;

const toDepartementCode = (codeInsee: string): string =>
  codeInsee.startsWith(PREFIXE_INSEE_OUTRE_MER)
    ? codeInsee.slice(0, CHIFFRES_DU_DEPARTEMENT_D_OUTRE_MER)
    : codeInsee.slice(0, CHIFFRES_DU_DEPARTEMENT_DE_METROPOLE);

const countOccurrences = (counts: Map<string, number>, code: string): Map<string, number> =>
  counts.set(code, (counts.get(code) ?? 0) + 1);

export const aggregateByDepartement = (codeInsees: string[]): Map<string, number> =>
  codeInsees.map(toDepartementCode).reduce(countOccurrences, new Map());
