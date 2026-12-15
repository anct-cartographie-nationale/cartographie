import { Page, PageSize, type Paginated, paginate } from '@arckit/resultset';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { LieuxPage } from './lieux.page';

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

const plusieursPages = (lieux: LieuListItem[]): Paginated<LieuListItem> => ({
  ...premierePage(lieux),
  totalItems: 72,
  currentPage: Page(2)
});

const meta: Meta<typeof LieuxPage> = {
  title: 'Pages/Lieux/Liste des lieux',
  component: LieuxPage,
  args: {
    breadcrumbsItems: [{ label: 'France', href: '/' }, { label: 'Liste des lieux' }],
    mapHref: '/',
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que',
    searchParams: new URLSearchParams(),
    maintenant
  }
};

export default meta;

type Story = StoryObj<typeof LieuxPage>;

export const QuelquesLieux: Story = {
  name: 'Quelques lieux',
  args: { paginated: premierePage(lieuxExemples) }
};

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { paginated: plusieursPages(lieuxExemples) }
};

export const AucunLieu: Story = {
  name: 'Aucun lieu',
  args: { paginated: premierePage([]) }
};

export const Exporter: Story = {
  name: 'Exporter annonce l’export des lieux de la liste',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }));

    await expect(await canvas.findByText('Export de 3 lieux en cours…')).toBeVisible();
  }
};
