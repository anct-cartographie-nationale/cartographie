import { Page, PageSize, type Paginated, paginate } from '@arckit/resultset';
import type { Departement, Region } from '@/libraries/collectivites';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';

export const maintenantDesExemples = new Date('2026-06-15T10:00:00.000+02:00');

const adresseABourges = {
  numero_voie: '12',
  repetition: '',
  nom_voie: 'rue Moyenne',
  commune: 'Bourges',
  code_postal: '18000',
  code_insee: '18033'
};

export const lieuxExemples: LieuListItem[] = [
  {
    id: 'mediatheque-de-bourges',
    region: 'centre-val-de-loire',
    departement: 'cher',
    nom: 'Médiathèque de Bourges',
    adresse: adresseABourges,
    telephone: '02 48 00 00 01',
    distance: '350',
    horaires: 'Mo-Fr 09:00-18:00',
    isConum: true
  },
  {
    id: 'france-services-de-vierzon',
    region: 'centre-val-de-loire',
    departement: 'cher',
    nom: 'France services de Vierzon',
    adresse: { ...adresseABourges, numero_voie: '3', nom_voie: 'place de la Mairie', commune: 'Vierzon', code_postal: '18100' },
    distance: '31200',
    isByAppointment: true,
    isFranceServices: true
  },
  {
    id: 'espace-numerique-de-saint-amand',
    region: 'centre-val-de-loire',
    departement: 'cher',
    nom: 'Espace numérique de Saint-Amand-Montrond',
    adresse: {
      ...adresseABourges,
      numero_voie: '8',
      repetition: 'bis',
      nom_voie: 'avenue de la République',
      commune: 'Saint-Amand-Montrond',
      code_postal: '18200'
    },
    telephone: '02 48 00 00 03',
    distance: '43800',
    horaires: 'Sa 09:00-12:00'
  }
];

export const premierePage = (lieux: LieuListItem[]): Paginated<LieuListItem> =>
  paginate(lieux, { page: Page(1), pageSize: PageSize(24) });

export const plusieursPages = (lieux: LieuListItem[]): Paginated<LieuListItem> => ({
  ...premierePage(lieux),
  totalItems: 72,
  currentPage: Page(2)
});

export const centreValDeLoire: Region = {
  code: '24',
  nom: 'Centre-Val de Loire',
  slug: 'centre-val-de-loire',
  departements: ['18', '28', '36', '37', '41', '45'],
  zoom: 8,
  localisation: { longitude: 1.685_278, latitude: 47.480_556 }
};

export const cher: Departement = {
  code: '18',
  fuseauHoraire: 'Europe/Paris',
  nom: 'Cher',
  slug: 'cher',
  zoom: 9.3,
  localisation: { longitude: 2.491_138_526_672_551, latitude: 47.065_856_066_370_31 }
};
