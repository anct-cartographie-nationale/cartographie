import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { departements, type Region, regions } from '@/libraries/collectivites';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { provide } from '@/libraries/injection';
import { MAP_CONFIG } from '@/libraries/map';
import { LieuMarker } from '@/libraries/ui/map';
import { STYLE_SANS_TUILES } from '@/libraries/ui/map/style-sans-tuiles';
import { MAP_STYLE } from '../../action/map-style.key';
import { DepartementsPage } from '../pages/DepartementsPage';
import { RegionsPage } from '../pages/RegionsPage';
import { Cartographie } from './Cartographie.slot';

const centreValDeLoire = regions.find(({ slug }) => slug === 'centre-val-de-loire') as Region;

const regionsAvecLieux = regions.map((region) => ({ ...region, nombreLieux: 120 }));

const departementsAvecLieux = departements.map((departement) => ({ ...departement, nombreLieux: 40 }));

const departementsDuCentreValDeLoire = departements.filter(({ code }) => centreValDeLoire.departements.includes(code));

const styleSansTuilesAvecDecoupageAdministratif = {
  ...STYLE_SANS_TUILES,
  sources: {
    'decoupage-administratif': { type: 'geojson' as const, data: { type: 'FeatureCollection' as const, features: [] } }
  }
};

const sansSurcouche = () => undefined;

const configurer = (configuration: { latitude?: number; longitude?: number; zoom?: number }) => {
  provide(MAP_STYLE, {
    style: styleSansTuilesAvecDecoupageAdministratif,
    couches: styleSansTuilesAvecDecoupageAdministratif.layers,
    addOverlays: sansSurcouche
  });
  provide(MAP_CONFIG, configuration);
  provide(API_BASE_URL, '/api');
};

const meta: Meta<typeof Cartographie> = {
  title: 'Cartographie/Carte des lieux',
  component: Cartographie,
  args: { regions: regionsAvecLieux, departements: departementsAvecLieux },
  parameters: { nextjs: { navigation: { pathname: '/' } } }
};

export default meta;

type Story = StoryObj<typeof Cartographie>;

const pageDesRegions =
  (configuration: { latitude?: number; longitude?: number; zoom?: number }): Decorator =>
  (Story) => {
    configurer(configuration);
    return (
      <div className='flex flex-col lg:flex-row'>
        <div className='lg:w-96 shrink-0 p-4'>
          <RegionsPage regions={regions as Region[]} totalLieux={1560} />
        </div>
        <div className='h-[480px] lg:flex-1'>
          <Story />
        </div>
      </div>
    );
  };

const pageDuCentreValDeLoire: Decorator = (Story) => {
  configurer({});
  return (
    <div className='flex flex-col lg:flex-row'>
      <div className='lg:w-96 shrink-0 p-4'>
        <DepartementsPage region={centreValDeLoire} departements={departementsDuCentreValDeLoire} totalLieux={240} />
      </div>
      <div className='h-[480px] lg:flex-1'>
        <Story />
      </div>
    </div>
  );
};

export const LesRegions: Story = {
  name: 'Les régions de France',
  decorators: [pageDesRegions({})]
};

export const LesDepartementsDUneRegion: Story = {
  name: 'Les départements d’une région',
  parameters: { nextjs: { navigation: { pathname: '/centre-val-de-loire' } } },
  decorators: [pageDuCentreValDeLoire]
};

export const UnDepartementChoisi: Story = {
  name: 'Un département choisi',
  parameters: { nextjs: { navigation: { pathname: '/centre-val-de-loire/cher' } } },
  decorators: [pageDuCentreValDeLoire]
};

export const LesLieuxAutourDUnPoint: Story = {
  name: 'Les lieux autour d’un point',
  args: { lieuxSlot: <LieuMarker latitude={47.081} longitude={2.398} title='Médiathèque de Bourges' /> },
  decorators: [pageDesRegions({ latitude: 47.081, longitude: 2.398, zoom: 11 })]
};

export const ZoomerVersLesDepartements: Story = {
  name: 'Zoomer depuis la France fait apparaître les départements',
  tags: ['interaction'],
  decorators: [pageDesRegions({})],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Zoomer' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Zoomer' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Zoomer' }));

    await expect(await canvas.findByRole('link', { name: 'Cher : 40 lieux' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Centre-Val de Loire : 120 lieux' })).not.toBeInTheDocument();
  }
};

export const UneRegionGardeLesFiltres: Story = {
  name: 'Une région de la carte mène à sa page en gardant les filtres',
  tags: ['interaction'],
  parameters: {
    nextjs: { navigation: { pathname: '/', query: { services: 'Aide aux démarches administratives', page: '2' } } }
  },
  decorators: [pageDesRegions({})],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Bretagne : 120 lieux' })).toHaveAttribute(
      'href',
      '/bretagne?services=Aide+aux+d%C3%A9marches+administratives'
    );
  }
};

export const UnDepartementMeneASaPage: Story = {
  name: 'Un département de la carte mène à sa page, la liste à ses lieux',
  tags: ['interaction'],
  parameters: { nextjs: { navigation: { pathname: '/centre-val-de-loire/cher' } } },
  decorators: [pageDuCentreValDeLoire],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'Cher : 40 lieux' })).toHaveAttribute(
      'href',
      '/centre-val-de-loire/cher'
    );
    await expect(canvas.getByRole('link', { name: 'Afficher la liste' })).toHaveAttribute(
      'href',
      '/centre-val-de-loire/cher/lieux'
    );
  }
};

export const ZoomerVersLesLieux: Story = {
  name: 'Zoomer depuis un département fait apparaître les lieux',
  tags: ['interaction'],
  args: { lieuxSlot: <LieuMarker latitude={47.081} longitude={2.398} title='Médiathèque de Bourges' /> },
  decorators: [pageDesRegions({ latitude: 47.081, longitude: 2.398, zoom: 9 })],
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('link', { name: 'Cher : 40 lieux' })).toBeVisible();

    await userEvent.click(await canvas.findByRole('button', { name: 'Zoomer' }));

    await expect(await canvas.findByTitle('Médiathèque de Bourges')).toBeInTheDocument();
    await expect(canvas.queryByRole('link', { name: 'Cher : 40 lieux' })).not.toBeInTheDocument();
  }
};

export const PasserEnPleinEcran: Story = {
  name: 'Passer la carte en plein écran puis en sortir',
  tags: ['interaction'],
  decorators: [pageDesRegions({})],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Plein écran' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'Quitter le plein écran' }));

    await expect(await canvas.findByRole('button', { name: 'Plein écran' })).toBeVisible();
  }
};

export const ParcourirLesRegionsAuClavier: Story = {
  name: 'Au clavier, seules les régions affichées sont atteintes, et celle qui a le focus est entourée',
  tags: ['interaction'],
  decorators: [pageDesRegions({})],
  play: async ({ canvas, userEvent }) => {
    const auvergne = await canvas.findByRole('link', { name: 'Auvergne-Rhône-Alpes : 120 lieux' });
    await waitFor(() => expect(auvergne).toHaveAttribute('tabindex', '0'));
    await expect(canvas.getByRole('link', { name: 'Guadeloupe : 120 lieux' })).toHaveAttribute('tabindex', '-1');

    canvas.getByRole('region', { name: 'Carte' }).focus();
    await userEvent.tab();

    await expect(auvergne).toHaveFocus();
    await expect(auvergne.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    await expect(auvergne.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await expect(auvergne).toHaveStyle({ outlineStyle: 'solid', outlineWidth: '3px' });
  }
};
