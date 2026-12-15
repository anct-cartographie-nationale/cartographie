const SEPARATEUR = '|';

export const valeursDuChamp = (champ: string | undefined): string[] =>
  (champ ?? '')
    .split(SEPARATEUR)
    .map((valeur) => valeur.trim())
    .filter((valeur) => valeur !== '');

export const titreDuContact = (isFranceServices: boolean): string =>
  isFranceServices ? 'Contactez un conseiller France Services' : 'Contactez le lieu';
