import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { hoveredLieu$, isInMapChunk, MAP_CHUNK_OPTIONS, type Position2D } from '@/libraries/map';
import { hoverLieu } from '@/libraries/map/streams/hovered-lieu.stream';
import { Subscribe } from '@/libraries/reactivity';
import { Dernier, temoin } from '@/libraries/temoin';
import { CarteSansTuiles } from '@/libraries/ui/map/carte-sans-tuiles';
import { LIEUX_CACHE, LIEUX_FOR_CHUNK } from '../../../injection';
import type { Lieu } from '../query/lieu';
import { LieuxOnMap } from './lieux-on-map';

const lieuxDeBourges: Lieu[] = [
  { id: 'mediatheque-de-bourges', nom: 'Médiathèque de Bourges', latitude: 47.0812, longitude: 2.3978 },
  { id: 'maison-de-la-culture', nom: 'Maison de la culture', latitude: 47.0818, longitude: 2.3986 },
  { id: 'espace-numerique-du-centre', nom: 'Espace numérique du centre', latitude: 47.0806, longitude: 2.3992 },
  { id: 'france-services-du-val-d-auron', nom: 'France services du Val d’Auron', latitude: 47.0712, longitude: 2.3781 },
  { id: 'tiers-lieu-des-gibjoncs', nom: 'Tiers-lieu des Gibjoncs', latitude: 47.0915, longitude: 2.4183 },
  { id: 'point-numerique-de-la-gare', nom: 'Point numérique de la gare', latitude: 47.088, longitude: 2.387 },
  { id: 'cyber-base-de-la-gare', nom: 'Cyber-base de la gare', latitude: 47.088, longitude: 2.387 }
];

const lieuxDeLaZone = (position: Position2D) =>
  Promise.resolve(lieuxDeBourges.filter(isInMapChunk(position, MAP_CHUNK_OPTIONS)));

const filtresRecus = temoin<string>();

const lieuxDeLaZoneSelonLesFiltres = (position: Position2D, filtres: URLSearchParams) => {
  filtresRecus.recevoir(filtres.toString());
  return lieuxDeLaZone(position);
};

const meta: Meta<typeof LieuxOnMap> = {
  title: 'Lieux/Lieux sur la carte',
  component: LieuxOnMap,
  decorators: [
    (Story) => {
      provide(LIEUX_CACHE, new Map());
      provide(LIEUX_FOR_CHUNK, lieuxDeLaZone);
      return <Story />;
    }
  ],
  render: () => (
    <CarteSansTuiles>
      <LieuxOnMap />
    </CarteSansTuiles>
  )
};

export default meta;

type Story = StoryObj<typeof LieuxOnMap>;

export const LieuxEtGroupe: Story = { name: 'Des lieux isolés et un groupe de lieux proches' };

export const OuvrirUnGroupe: Story = {
  name: 'Cliquer un groupe zoome jusqu’à séparer ses lieux',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Zoomer sur ce groupe de 3 lieux' }));

    await expect(await canvas.findByRole('link', { name: 'Maison de la culture' })).toHaveAttribute(
      'href',
      '/lieux/maison-de-la-culture'
    );
    await expect(canvas.getByRole('link', { name: 'Médiathèque de Bourges' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Espace numérique du centre' })).toBeInTheDocument();
  }
};

export const SurvolerUnLieu: Story = {
  name: 'Survoler un lieu de la carte affiche son nom et le désigne à la liste',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <>
        <Story />
        <Subscribe to$={hoveredLieu$}>{(lieuId) => <output aria-label='Lieu désigné à la liste'>{lieuId}</output>}</Subscribe>
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(await canvas.findByRole('link', { name: 'Tiers-lieu des Gibjoncs' }));

    await expect(await canvas.findByRole('heading', { name: 'Tiers-lieu des Gibjoncs' })).toBeVisible();
    await expect(canvas.getByLabelText('Lieu désigné à la liste')).toHaveTextContent('tiers-lieu-des-gibjoncs');

    await userEvent.unhover(canvas.getByRole('link', { name: 'Tiers-lieu des Gibjoncs' }));

    await expect(canvas.queryByRole('heading', { name: 'Tiers-lieu des Gibjoncs' })).not.toBeInTheDocument();
  }
};

export const LieuDesigneParLaListe: Story = {
  name: 'Un lieu survolé dans la liste est mis en avant sur la carte',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <>
        <button type='button' className='btn' onClick={() => hoverLieu('france-services-du-val-d-auron')}>
          Survoler le Val d’Auron dans la liste
        </button>
        <Story />
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Survoler le Val d’Auron dans la liste' }));

    const marqueur = await canvas.findByTitle('France services du Val d’Auron');

    await waitFor(() => expect(marqueur.closest('svg')).toHaveClass('marker-highlighted'));
  }
};

export const GroupeDesigneParLaListe: Story = {
  name: 'Un lieu survolé dans la liste met en avant le groupe qui le contient',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <>
        <button type='button' className='btn' onClick={() => hoverLieu('maison-de-la-culture')}>
          Survoler la Maison de la culture dans la liste
        </button>
        <Story />
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Survoler la Maison de la culture dans la liste' }));

    const groupe = await canvas.findByText('3');

    await waitFor(() => expect(groupe.closest('svg')).toHaveClass('marker-highlighted'));
  }
};

export const OuvrirUnGroupeALaMemeAdresse: Story = {
  name: 'Ouvrir un groupe de lieux à la même adresse les écarte',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Zoomer sur ce groupe de 2 lieux' }));

    await expect(await canvas.findByRole('link', { name: 'Point numérique de la gare' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Cyber-base de la gare' })).toBeInTheDocument();
  }
};

export const FiltresDeLaPage: Story = {
  name: 'Les filtres de la page, sans la recherche autour, s’appliquent aux lieux de la carte',
  tags: ['interaction'],
  parameters: {
    nextjs: {
      navigation: { query: { services: 'Aide aux démarches administratives', lat: '47.081', lng: '2.398' } }
    }
  },
  decorators: [
    (Story) => {
      provide(LIEUX_FOR_CHUNK, lieuxDeLaZoneSelonLesFiltres);
      return (
        <>
          <Story />
          <Dernier de={filtresRecus} libelle='Filtres reçus par la carte' />
        </>
      );
    }
  ],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Tiers-lieu des Gibjoncs' })).toHaveAttribute(
      'href',
      '/lieux/tiers-lieu-des-gibjoncs?services=Aide+aux+d%C3%A9marches+administratives'
    );
    await waitFor(() =>
      expect(canvas.getByLabelText('Filtres reçus par la carte')).toHaveTextContent(
        /^services=Aide\+aux\+d%C3%A9marches\+administratives$/
      )
    );
  }
};
