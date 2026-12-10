const COOP_URL = 'https://coop-numerique.anct.gouv.fr/coop/lieux-activite/registre';
const MON_INCLUSION_NUMERIQUE_URL = 'https://mon.inclusion-numerique.anct.gouv.fr/lieu';

export const coopLieuUrl = (lieuId: string): string => `${COOP_URL}/${encodeURIComponent(lieuId)}`;

export const monInclusionNumeriqueLieuUrl = (lieuId: string): string =>
  `${MON_INCLUSION_NUMERIQUE_URL}/${encodeURIComponent(lieuId)}`;
