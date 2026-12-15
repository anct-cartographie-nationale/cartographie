import { ADRESSE_DE_L_EQUIPE } from '../../../../domain/adresse-de-l-equipe';

export const contactMailtoHref = (): string =>
  `mailto:${ADRESSE_DE_L_EQUIPE}?subject=${encodeURIComponent('Demande de contact')}`;
