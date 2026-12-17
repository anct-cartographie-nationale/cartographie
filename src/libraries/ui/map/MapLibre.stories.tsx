import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NavigationControl } from 'react-map-gl/maplibre';
import { expect } from 'storybook/test';
import { MapLibre } from './MapLibre';
import { STYLE_SANS_TUILES } from './style-sans-tuiles';

const meta: Meta<typeof MapLibre> = {
  title: 'Librairies/UI/Carte/Carte MapLibre',
  component: MapLibre,
  args: {
    initialViewState: { latitude: 47.081, longitude: 2.398, zoom: 12 },
    style: { width: '100%', height: '320px' },
    mapStyle: STYLE_SANS_TUILES,
    children: <NavigationControl position='bottom-right' showCompass={false} />
  }
};

export default meta;

type Story = StoryObj<typeof MapLibre>;

export const CommandesEnFrancais: Story = {
  name: 'Les commandes de la carte sont nommées en français',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'Zoomer' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Dézoomer' })).toBeVisible();
    await expect(canvas.getByRole('region', { name: 'Carte' })).toBeVisible();
    await expect(canvas.getByLabelText('Afficher ou masquer les sources de la carte')).toBeVisible();
  }
};
