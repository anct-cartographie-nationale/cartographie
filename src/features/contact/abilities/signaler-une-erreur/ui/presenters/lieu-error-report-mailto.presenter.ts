import { ADRESSE_DE_L_EQUIPE } from '../../../../domain/adresse-de-l-equipe';

type LieuSignale = {
  lieuNom: string;
  lieuUrl: string;
};

export const lieuErrorReportMailtoHref = ({ lieuNom, lieuUrl }: LieuSignale): string => {
  const subject = encodeURIComponent(`Erreur signalée — ${lieuNom}`);
  const body = encodeURIComponent(`URL de la page concernée : ${lieuUrl}`);
  return `mailto:${ADRESSE_DE_L_EQUIPE}?subject=${subject}&body=${body}`;
};
