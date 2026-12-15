import { Page, PageSize, type Paginated, paginate } from '@arckit/resultset';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import type { Departement, Region } from '@/libraries/collectivites';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { provide } from '@/libraries/injection';
import { hoveredLieu$ } from '@/libraries/map';
import { hoverLieu } from '@/libraries/map/streams/hovered-lieu.stream';
import { Subscribe } from '@/libraries/reactivity';
import { MAP_CONFIG } from '@/shared/injection';
import { DepartementLieuxPage } from './departement-lieux.page';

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

const centreValDeLoire: Region = {
  code: '24',
  nom: 'Centre-Val de Loire',
  slug: 'centre-val-de-loire',
  departements: ['18', '28', '36', '37', '41', '45'],
  zoom: 8,
  localisation: { longitude: 1.685_278, latitude: 47.480_556 }
};

const cher: Departement = {
  code: '18',
  fuseauHoraire: 'Europe/Paris',
  nom: 'Cher',
  slug: 'cher',
  zoom: 9.3,
  localisation: { longitude: 2.491_138_526_672_551, latitude: 47.065_856_066_370_31 }
};

const meta: Meta<typeof DepartementLieuxPage> = {
  title: 'Pages/Lieux/Lieux d’un département',
  component: DepartementLieuxPage,
  decorators: [
    (Story) => {
      provide(MAP_CONFIG, {});
      return <Story />;
    }
  ],
  args: {
    region: centreValDeLoire,
    departement: cher,
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que',
    maintenant
  }
};

export default meta;

type Story = StoryObj<typeof DepartementLieuxPage>;

export const QuelquesLieux: Story = {
  name: 'Quelques lieux',
  args: { paginated: premierePage(lieuxExemples) }
};

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { paginated: plusieursPages(lieuxExemples) }
};

export const SurvolerUnLieu: Story = {
  name: 'Survoler un lieu de la liste le désigne à la carte',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Subscribe to$={hoveredLieu$}>{(lieuId) => <output aria-label='Lieu désigné à la carte'>{lieuId}</output>}</Subscribe>
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('heading', { name: 'France services de Vierzon' }));

    await expect(await canvas.findByLabelText('Lieu désigné à la carte')).toHaveTextContent('france-services-de-vierzon');
  }
};

export const LieuDesigneParLaCarte: Story = {
  name: 'Un lieu survolé sur la carte est mis en avant dans la liste',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  decorators: [
    (Story) => (
      <>
        <button type='button' className='btn' onClick={() => hoverLieu('france-services-de-vierzon')}>
          Survoler Vierzon sur la carte
        </button>
        <Story />
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Survoler Vierzon sur la carte' }));

    await expect(canvas.getByRole('heading', { name: 'France services de Vierzon' }).closest('.card')).toHaveClass(
      'ring-primary'
    );
  }
};
