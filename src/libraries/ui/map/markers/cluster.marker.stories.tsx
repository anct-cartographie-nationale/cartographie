import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CarteSansTuiles } from '../carte-sans-tuiles';
import { ClusterMarker } from './cluster.marker';

const meta: Meta<typeof ClusterMarker> = {
  title: 'Librairies/UI/Carte/Marqueur d’un groupe de lieux',
  component: ClusterMarker,
  decorators: [
    (Story) => (
      <CarteSansTuiles>
        <Story />
      </CarteSansTuiles>
    )
  ],
  args: { latitude: 47.081, longitude: 2.398, title: '12 lieux', children: '12' }
};

export default meta;

type Story = StoryObj<typeof ClusterMarker>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Attenue: Story = { name: 'Atténué', args: { isMuted: true } };

export const Surligne: Story = { name: 'Surligné', args: { isHighlighted: true } };
