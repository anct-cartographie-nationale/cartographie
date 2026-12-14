import type { SchemaLieuMediationNumerique } from '@gouvfr-anct/lieux-de-mediation-numerique';
import type { LieuxRouteResponse } from '../routes';

const joinList = (values: string[] | null | undefined): string => values?.join('|') ?? '';

const orEmpty = (value: string | null | undefined): string => value ?? '';

export const toSchemaLieuMediationNumerique = (lieu: LieuxRouteResponse[number]): SchemaLieuMediationNumerique => ({
  id: lieu.id,
  adresse: [[lieu.adresse.numero_voie, lieu.adresse.repetition].filter(Boolean).join(''), lieu.adresse.nom_voie].join(' '),
  autres_formations_labels: joinList(lieu.autres_formations_labels),
  code_insee: lieu.adresse.code_insee,
  code_postal: lieu.adresse.code_postal,
  commune: lieu.adresse.commune,
  courriels: orEmpty(lieu.courriels),
  date_maj: lieu.date_maj,
  dispositif_programmes_nationaux: joinList(lieu.dispositif_programmes_nationaux),
  fiche_acces_libre: orEmpty(lieu.fiche_acces_libre),
  formations_labels: joinList(lieu.formations_labels),
  frais_a_charge: joinList(lieu.frais_a_charge),
  horaires: orEmpty(lieu.horaires),
  itinerance: joinList(lieu.itinerance),
  latitude: lieu.latitude ?? 0,
  longitude: lieu.longitude ?? 0,
  modalites_acces: joinList(lieu.modalites_acces),
  modalites_accompagnement: joinList(lieu.modalites_accompagnement),
  nom: lieu.nom,
  pivot: lieu.pivot,
  presentation_detail: orEmpty(lieu.presentation_detail),
  presentation_resume: orEmpty(lieu.presentation_resume),
  prise_en_charge_specifique: joinList(lieu.prise_en_charge_specifique),
  prise_rdv: orEmpty(lieu.prise_rdv),
  publics_specifiquement_adresses: joinList(lieu.publics_specifiquement_adresses),
  services: joinList(lieu.services),
  site_web: orEmpty(lieu.site_web),
  source: lieu.source,
  telephone: orEmpty(lieu.telephone),
  typologie: joinList(lieu.typologie)
});
