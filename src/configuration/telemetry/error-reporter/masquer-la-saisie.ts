const TEXTE_CHERCHE = /([?&]q=)[^&#\s]*/g;

export const masquerLaSaisie = (adresse: string): string => adresse.replace(TEXTE_CHERCHE, '$1[saisie]');
