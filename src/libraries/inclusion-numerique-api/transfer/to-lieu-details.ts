import { fuseauHoraireDuCodeInsee } from '@/libraries/collectivites';
import type { LieuxRouteResponse } from '../routes';
import type { LieuDetails } from '../types';
import { formatPhoneNumber } from './format-phone-number';
import { toSafeHtml } from './to-safe-html';

const COMPETENCES_SERVICES = [
  'Aide aux démarches administratives',
  'Maîtrise des outils numériques du quotidien',
  'Insertion professionnelle via le numérique',
  'Utilisation sécurisée du numérique',
  'Parentalité et éducation avec le numérique'
];

const CULTURE_NUMERIQUE_SERVICES = ['Loisirs et créations numériques', 'Compréhension du monde numérique'];

const MATERIEL_INFORMATIQUE_SERVICES = [
  'Accès internet et matériel informatique',
  'Acquisition de matériel informatique à prix solidaire'
];

const toDescription = (presentation = ''): Pick<LieuDetails, 'description'> => {
  const description = toSafeHtml(presentation);
  return description ? { description } : {};
};

const ifPresent = <K extends string, V>(key: K, value: V | null | undefined): Partial<Record<K, V>> =>
  value ? ({ [key]: value } as Record<K, V>) : {};

export const toLieuDetails = ({
  id,
  nom,
  adresse,
  departement,
  region,
  latitude,
  longitude,
  telephone,
  courriels,
  site_web,
  fiche_acces_libre,
  prise_rdv,
  horaires,
  date_maj,
  source,
  presentation_resume,
  presentation_detail,
  services = [],
  dispositif_programmes_nationaux,
  formations_labels,
  autres_formations_labels,
  modalites_accompagnement,
  publics_specifiquement_adresses,
  frais_a_charge,
  prise_en_charge_specifique,
  modalites_acces,
  mediateurs
}: LieuxRouteResponse[number] & { region: string; departement: string }): LieuDetails => ({
  id,
  nom,
  adresse: [
    [[adresse.numero_voie, adresse.repetition].filter(Boolean).join(''), adresse.nom_voie].filter(Boolean).join(' '),
    [adresse.code_postal, adresse.commune].join(' ')
  ].join(', '),
  departement,
  region,
  fuseauHoraire: fuseauHoraireDuCodeInsee(adresse.code_insee),
  ...ifPresent('latitude', latitude),
  ...ifPresent('longitude', longitude),
  ...ifPresent('osmOpeningHours', horaires),
  isFranceServices: dispositif_programmes_nationaux?.includes('France Services') ?? false,
  isConum: dispositif_programmes_nationaux?.includes('Conseillers numériques') ?? false,
  ...ifPresent('telephone', telephone && formatPhoneNumber(telephone)),
  ...ifPresent('courriel', courriels),
  ...ifPresent('siteInternet', site_web),
  ...ifPresent('accessibilite', fiche_acces_libre),
  ...ifPresent('priseRDV', prise_rdv),
  ...toDescription(presentation_detail || presentation_resume),
  labels: [...(formations_labels ?? []), ...(autres_formations_labels ?? [])],
  services: {
    competences: services.filter((service) => COMPETENCES_SERVICES.includes(service)),
    cultureNumerique: services.filter((service) => CULTURE_NUMERIQUE_SERVICES.includes(service)),
    materielInformatique: services.filter((service) => MATERIEL_INFORMATIQUE_SERVICES.includes(service))
  },
  source,
  dateMaj: date_maj,
  typesAccompagnement: modalites_accompagnement ?? [],
  publicsSpecifiques: publics_specifiquement_adresses ?? [],
  fraisACharge: frais_a_charge ?? [],
  prisesEnChargeSpecifiques: prise_en_charge_specifique ?? [],
  modalitesAcces: modalites_acces ?? [],
  mediateurs:
    mediateurs?.map((mediateur) => ({
      nom: `${mediateur.prenom} ${mediateur.nom}`,
      labels: mediateur?.label ?? [],
      ...ifPresent('email', mediateur.email)
    })) ?? []
});
