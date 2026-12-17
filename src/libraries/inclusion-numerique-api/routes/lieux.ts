import type { FilterOptions, OrderOptions, PaginateOptions, SelectOptions } from '@/libraries/api';

export const LIEUX_ROUTE = 'carto' as const;

export type LieuxRouteOptions = PaginateOptions &
  SelectOptions<LieuxRouteResponse[number]> &
  FilterOptions<LieuxRouteResponse[number]> &
  OrderOptions<LieuxRouteResponse[number]>;

export type LieuxRouteResponse = {
  id: string;
  id_cartographie_nationale?: string | null;
  nom: string;
  pivot: string;
  adresse: {
    commune: string;
    nom_voie: string;
    code_insee: string;
    repetition?: string;
    code_postal: string;
    numero_voie?: string;
  };
  complement_adresse?: string;
  latitude?: number;
  longitude?: number;
  telephone?: string;
  courriels?: string;
  site_web?: string;
  horaires?: string;
  date_maj: string;
  source: string;
  presentation_resume?: string;
  presentation_detail?: string;
  services?: string[];
  publics_specifiquement_adresses?: string[];
  prise_en_charge_specifique?: string[];
  frais_a_charge?: string[];
  dispositif_programmes_nationaux?: string[];
  formations_labels?: string[];
  itinerance?: string[];
  typologie?: string[];
  autres_formations_labels?: string[];
  modalites_acces?: string[];
  modalites_accompagnement?: string[];
  fiche_acces_libre?: string;
  prise_rdv?: string;
  mediateurs?: { prenom: string; nom: string; email?: string; telephone?: string; label?: string[] }[];
}[];

export const LIEU_LIST_FIELDS = [
  'id',
  'nom',
  'adresse',
  'latitude',
  'longitude',
  'prise_rdv',
  'horaires',
  'dispositif_programmes_nationaux',
  'modalites_acces',
  'telephone'
] as const satisfies readonly (keyof LieuxRouteResponse[number])[];

export type LieuDeLaListe = Pick<LieuxRouteResponse[number], (typeof LIEU_LIST_FIELDS)[number]>;
