export const LONGUEUR_MAXIMALE_DE_LA_RECHERCHE = 100;

export const rechercheParNomBornee = (saisie: string): string => saisie.slice(0, LONGUEUR_MAXIMALE_DE_LA_RECHERCHE);
