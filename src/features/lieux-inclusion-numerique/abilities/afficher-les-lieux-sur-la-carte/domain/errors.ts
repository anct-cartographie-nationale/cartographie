type Panne = 'reseau' | 'delai' | 'illisible';

export type ZoneIndisponible = { readonly _tag: 'ZoneIndisponible'; readonly motif: number | Panne };

const TROP_DE_REQUETES = 429;
const PASSERELLE_EN_ERREUR = 502;
const SERVICE_INDISPONIBLE = 503;
const PASSERELLE_SANS_REPONSE = 504;

const MOTIFS_PASSAGERS: readonly ZoneIndisponible['motif'][] = [
  TROP_DE_REQUETES,
  PASSERELLE_EN_ERREUR,
  SERVICE_INDISPONIBLE,
  PASSERELLE_SANS_REPONSE,
  'reseau'
];

const PANNES_PAR_ERREUR: Readonly<Record<string, Panne>> = {
  TimeoutError: 'delai',
  SyntaxError: 'illisible'
};

export const zoneIndisponible = (motif: ZoneIndisponible['motif']): ZoneIndisponible => ({ _tag: 'ZoneIndisponible', motif });

export const zoneEnPanne = (nomDeLErreur: string): ZoneIndisponible =>
  zoneIndisponible(PANNES_PAR_ERREUR[nomDeLErreur] ?? 'reseau');

export const estPassagere = ({ motif }: ZoneIndisponible): boolean => MOTIFS_PASSAGERS.includes(motif);
