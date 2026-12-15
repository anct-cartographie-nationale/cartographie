const INDICATIF_FRANCAIS = /^\+33\s?/;

const PAIRE_DE_CHIFFRES_SUIVIE_D_UN_CHIFFRE = /(\d{2})(?=\d)/g;

export const formatPhoneNumber = (telephone: string): string =>
  telephone.replace(INDICATIF_FRANCAIS, '0').replace(PAIRE_DE_CHIFFRES_SUIVIE_D_UN_CHIFFRE, '$1 ').trim();
