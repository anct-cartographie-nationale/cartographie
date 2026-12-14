import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DispositifsFilters } from './dispositifs-filters';

const meta: Meta<typeof DispositifsFilters> = {
  title: 'Filtres/Dispositifs',
  component: DispositifsFilters,
  parameters: { adresses: '' }
};

export default meta;

type Story = StoryObj<typeof DispositifsFilters>;

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dispositifs' }));
  }
};
