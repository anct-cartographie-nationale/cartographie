import { Page, PageSize, type Paginated, paginate } from '@arckit/resultset';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { LieuxAutourPage } from './lieux-autour.page';

const maintenant = new Date('2026-06-15T10:00:00.000+02:00');

const adresseABourges = {
  numero_voie: '12',
  repetition: '',
  nom_voie: 'rue Moyenne',
  commune: 'Bourges',
  code_postal: '18000',
  code_insee: '18033'
};

const lieuxExemples: LieuListItem[] = [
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

const premierePage = (lieux: LieuListItem[]): Paginated<LieuListItem> =>
  paginate(lieux, { page: Page(1), pageSize: PageSize(24) });

const meta: Meta<typeof LieuxAutourPage> = {
  title: 'Pages/Lieux/Lieux autour d’une adresse',
  component: LieuxAutourPage,
  args: { paginated: premierePage(lieuxExemples), maintenant }
};

export default meta;

type Story = StoryObj<typeof LieuxAutourPage>;

export const AutourDUneAdresse: Story = {
  name: 'Autour d’une adresse',
  args: { autour: { lat: 47.081, lng: 2.398, adresse: '12 rue Moyenne 18000 Bourges', commune: '18033' } }
};

export const AutourDeLaPosition: Story = {
  name: 'Autour de la position de la personne',
  args: { autour: { lat: 47.081, lng: 2.398, geolocalise: '1' } }
};

export const AutourDuCentreDeLaCarte: Story = {
  name: 'Autour du centre de la carte, sans lieu',
  args: { autour: { lat: 47.081, lng: 2.398 }, paginated: premierePage([]) }
};
