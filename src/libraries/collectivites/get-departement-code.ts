const PREFIXE_INSEE_OUTRE_MER = '97';

const CHIFFRES_DU_DEPARTEMENT_D_OUTRE_MER = 3;

const CHIFFRES_DU_DEPARTEMENT_DE_METROPOLE = 2;

export const getDepartementCodeFromInsee = (codeInsee: string): string =>
  codeInsee.startsWith(PREFIXE_INSEE_OUTRE_MER)
    ? codeInsee.slice(0, CHIFFRES_DU_DEPARTEMENT_D_OUTRE_MER)
    : codeInsee.slice(0, CHIFFRES_DU_DEPARTEMENT_DE_METROPOLE);
