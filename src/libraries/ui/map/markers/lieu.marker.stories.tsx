import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CarteSansTuiles } from '../carte-sans-tuiles';
import { LieuMarker } from './lieu.marker';

const meta: Meta<typeof LieuMarker> = {
  title: 'Librairies/UI/Carte/Marqueur d’un lieu',
  component: LieuMarker,
  decorators: [
    (Story) => (
      <CarteSansTuiles>
        <Story />
      </CarteSansTuiles>
    )
  ],
  args: { latitude: 47.081, longitude: 2.398, title: 'Médiathèque de Bourges' }
};

export default meta;

type Story = StoryObj<typeof LieuMarker>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const Surligne: Story = { name: 'Surligné', args: { isHighlighted: true } };
