import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PublicCibleFilters } from './public-cible-filters';

const meta: Meta<typeof PublicCibleFilters> = {
  title: 'Filtres/Public cible',
  component: PublicCibleFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof PublicCibleFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Public cible' }));
  }
};
