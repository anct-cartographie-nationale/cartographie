export type ZoneIndisponible = { readonly _tag: 'ZoneIndisponible'; readonly statut: number };

const TROP_DE_REQUETES = 429;
const PASSERELLE_EN_ERREUR = 502;
const SERVICE_INDISPONIBLE = 503;
const PASSERELLE_SANS_REPONSE = 504;

const STATUTS_PASSAGERS: readonly number[] = [
  TROP_DE_REQUETES,
  PASSERELLE_EN_ERREUR,
  SERVICE_INDISPONIBLE,
  PASSERELLE_SANS_REPONSE
];

export const zoneIndisponible = (statut: number): ZoneIndisponible => ({ _tag: 'ZoneIndisponible', statut });

export const estPassagere = ({ statut }: ZoneIndisponible): boolean => STATUTS_PASSAGERS.includes(statut);
